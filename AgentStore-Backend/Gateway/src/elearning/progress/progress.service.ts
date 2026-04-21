import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { QUIZ_PASS_SCORE_THRESHOLD } from './completion.constants';

export { QUIZ_PASS_SCORE_THRESHOLD } from './completion.constants';
export {
  LESSON_COMPLETION_PROGRESS_THRESHOLD,
  VIDEO_COMPLETION_TIMESTAMP_MARGIN_SEC,
} from './completion.constants';

import {
  areLessonActivitiesFullyComplete,
  videoActivitySatisfies,
} from './lesson-completion.logic';

function clampProgressPercent(raw: number): number {
  if (!Number.isFinite(raw)) return 0;
  return Math.min(1, Math.max(0, raw));
}

@Injectable()
export class ProgressService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Single source of truth: lesson complete iff video (if any), quiz (if any),
   * PDFs (if any), and external links (if any) are satisfied.
   */
  async isLessonFullyComplete(
    userId: string,
    lessonId: string,
    videoProgressPercent: number,
    videoLastPositionSeconds: number,
  ): Promise<boolean> {
    const snap = await this.loadLessonActivitySnapshot(lessonId);
    const quizPassedSticky = await this.loadQuizPassedSticky(userId, lessonId);
    const pdfReadCount = await this.countPdfReadsForLesson(userId, lessonId);
    const externalLinkClickCount = await this.countExternalLinkClicksForLesson(
      userId,
      lessonId,
    );

    const videoOk = videoActivitySatisfies({
      hasVideo: snap.hasVideo,
      progressPercent: videoProgressPercent,
      videoCompletionAtSeconds: snap.videoCompletionAtSeconds,
      lastPositionSeconds: videoLastPositionSeconds,
    });

    return areLessonActivitiesFullyComplete({
      hasVideo: snap.hasVideo,
      hasQuiz: snap.hasQuiz,
      pdfTotal: snap.pdfTotal,
      externalLinkTotal: snap.externalLinkTotal,
      videoOk,
      quizPassedSticky,
      pdfReadCount,
      externalLinkClickCount,
    });
  }

  /** Recompute `Progress.isCompleted` from all activities (after PDF read, quiz, etc.). */
  async refreshLessonCompletion(userId: string, lessonId: string) {
    const existing = await this.prisma.progress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
      select: {
        completedAt: true,
        progressPercent: true,
        lastPosition: true,
      },
    });

    const pct = existing?.progressPercent ?? 0;
    const last = existing?.lastPosition ?? 0;
    const isCompleted = await this.isLessonFullyComplete(
      userId,
      lessonId,
      pct,
      last,
    );

    let completedAt: Date | null;
    if (!isCompleted) {
      completedAt = null;
    } else if (existing?.completedAt) {
      completedAt = existing.completedAt;
    } else {
      completedAt = new Date();
    }

    try {
      const row = await this.prisma.progress.upsert({
        where: { userId_lessonId: { userId, lessonId } },
        update: {
          isCompleted,
          completedAt,
        },
        create: {
          userId,
          lessonId,
          progressPercent: 0,
          lastPosition: 0,
          isCompleted,
          completedAt,
        },
      });
      await this.refreshCourseCompletionIfAllLessonsDone(userId, lessonId);
      return row;
    } catch (e: unknown) {
      const err = e as { code?: string };
      if (err?.code === 'P2003') {
        throw new BadRequestException('Invalid lessonId (lesson not found)');
      }
      throw e;
    }
  }

  private async loadLessonActivitySnapshot(lessonId: string): Promise<{
    hasVideo: boolean;
    hasQuiz: boolean;
    pdfTotal: number;
    externalLinkTotal: number;
    videoCompletionAtSeconds: number | null;
  }> {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      select: {
        youtubeVideoId: true,
        videoCompletionAtSeconds: true,
        quiz: {
          select: { _count: { select: { questions: true } } },
        },
        pdfDocuments: { select: { id: true } },
        resources: {
          where: { type: 'EXTERNAL_LINK' },
          select: { id: true },
        },
      },
    });

    const hasVideo = !!(
      lesson?.youtubeVideoId && lesson.youtubeVideoId.trim() !== ''
    );
    const hasQuiz = (lesson?.quiz?._count.questions ?? 0) > 0;
    const pdfTotal = lesson?.pdfDocuments.length ?? 0;
    const externalLinkTotal = lesson?.resources.length ?? 0;

    return {
      hasVideo,
      hasQuiz,
      pdfTotal,
      externalLinkTotal,
      videoCompletionAtSeconds: lesson?.videoCompletionAtSeconds ?? null,
    };
  }

  private async loadQuizPassedSticky(userId: string, lessonId: string): Promise<boolean> {
    const row = await this.prisma.lessonQuizProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
      select: { passed: true },
    });
    return row?.passed ?? false;
  }

  private async countPdfReadsForLesson(
    userId: string,
    lessonId: string,
  ): Promise<number> {
    const docs = await this.prisma.lessonPdfDocument.findMany({
      where: { lessonId },
      select: { id: true },
    });
    if (docs.length === 0) return 0;
    const ids = docs.map((d) => d.id);
    return this.prisma.lessonPdfRead.count({
      where: { userId, documentId: { in: ids } },
    });
  }

  private async countExternalLinkClicksForLesson(
    userId: string,
    lessonId: string,
  ): Promise<number> {
    const resources = await this.prisma.lessonResource.findMany({
      where: { lessonId, type: 'EXTERNAL_LINK' },
      select: { id: true },
    });
    if (resources.length === 0) return 0;
    const ids = resources.map((r) => r.id);
    return this.prisma.lessonResourceClick.count({
      where: { userId, resourceId: { in: ids } },
    });
  }

  /**
   * Merges incoming video progress with stored high-water marks so seeking backward does not
   * drop the watched-time contribution to completion.
   */
  private async persistProgressCompletion(
    userId: string,
    lessonId: string,
    progressPercent: number,
    lastPosition: number,
  ) {
    const existing = await this.prisma.progress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
      select: {
        completedAt: true,
        lastPosition: true,
        progressPercent: true,
      },
    });

    const mergedLast = Math.max(Number(existing?.lastPosition ?? 0), lastPosition);
    const mergedPct = Math.max(
      Number(existing?.progressPercent ?? 0),
      clampProgressPercent(progressPercent),
    );

    const isCompleted = await this.isLessonFullyComplete(
      userId,
      lessonId,
      mergedPct,
      mergedLast,
    );

    let completedAt: Date | null;
    if (!isCompleted) {
      completedAt = null;
    } else if (existing?.completedAt) {
      completedAt = existing.completedAt;
    } else {
      completedAt = new Date();
    }

    try {
      const row = await this.prisma.progress.upsert({
        where: { userId_lessonId: { userId, lessonId } },
        update: {
          progressPercent: mergedPct,
          lastPosition: mergedLast,
          isCompleted,
          completedAt,
        },
        create: {
          userId,
          lessonId,
          progressPercent: mergedPct,
          lastPosition: mergedLast,
          isCompleted,
          completedAt,
        },
      });
      await this.refreshCourseCompletionIfAllLessonsDone(userId, lessonId);
      return row;
    } catch (e: unknown) {
      const err = e as { code?: string };
      if (err?.code === 'P2003') {
        throw new BadRequestException('Invalid lessonId (lesson not found)');
      }
      throw e;
    }
  }

  async saveProgress(
    userId: string,
    lessonId: string,
    progressPercent: number,
    lastPosition: number,
  ) {
    return this.persistProgressCompletion(userId, lessonId, progressPercent, lastPosition);
  }

  /** After quiz submit (or sticky pass change), re-derive isCompleted using stored video progress. */
  async recomputeCompletionFromStoredProgress(userId: string, lessonId: string) {
    const row = await this.prisma.progress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
      select: { progressPercent: true, lastPosition: true },
    });
    const pct = row?.progressPercent ?? 0;
    const last = row?.lastPosition ?? 0;
    return this.persistProgressCompletion(userId, lessonId, pct, last);
  }

  getProgress(userId: string, lessonId: string) {
    return this.prisma.progress.findUnique({
      where: {
        userId_lessonId: {
          userId,
          lessonId,
        },
      },
    });
  }

  /**
   * When every lesson in the course has Progress.isCompleted=true for this user,
   * create CourseCompletion if missing (idempotent). Never removes completion.
   */
  private async refreshCourseCompletionIfAllLessonsDone(
    userId: string,
    lessonId: string,
  ): Promise<void> {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      select: {
        module: { select: { courseId: true } },
      },
    });
    const courseId = lesson?.module?.courseId;
    if (!courseId) return;

    const modules = await this.prisma.module.findMany({
      where: { courseId },
      select: { lessons: { select: { id: true } } },
    });
    const allLessonIds = modules.flatMap((m) => m.lessons.map((l) => l.id));
    if (allLessonIds.length === 0) return;

    const completedCount = await this.prisma.progress.count({
      where: {
        userId,
        lessonId: { in: allLessonIds },
        isCompleted: true,
      },
    });
    if (completedCount < allLessonIds.length) return;

    await this.prisma.courseCompletion.upsert({
      where: { userId_courseId: { userId, courseId } },
      update: {},
      create: { userId, courseId },
    });
  }
}
