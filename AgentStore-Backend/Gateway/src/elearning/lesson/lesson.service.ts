import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { youtubeWatchUrl } from '../youtube/youtube.util';

@Injectable()
export class LessonService {
  constructor(private readonly prisma: PrismaService) {}

  /** Adds `youtubeWatchUrl` derived from `youtubeVideoId`. */
  attachYoutubeWatchUrl<T extends { youtubeVideoId: string | null }>(lesson: T) {
    return {
      ...lesson,
      youtubeWatchUrl: youtubeWatchUrl(lesson.youtubeVideoId),
    };
  }

  getLessonById(id: string) {
    return this.prisma.lesson
      .findUnique({
        where: { id },
        include: {
          module: true,
          quiz: {
            select: {
              id: true,
              _count: { select: { questions: true } },
            },
          },
          pdfDocuments: {
            orderBy: { sortOrder: 'asc' },
            select: {
              id: true,
              title: true,
              sortOrder: true,
              sizeBytes: true,
            },
          },
          resources: {
            orderBy: { sortOrder: 'asc' },
            select: {
              id: true,
              type: true,
              title: true,
              url: true,
              openMode: true,
              sortOrder: true,
            },
          },
        },
      })
      .then((row) => {
        if (!row) return null;
        const { quiz, ...rest } = row;
        const mapped = {
          ...rest,
          quiz: quiz
            ? { id: quiz.id, questionCount: quiz._count.questions }
            : null,
        };
        return this.attachYoutubeWatchUrl(mapped);
      });
  }

  async createLesson(
    moduleId: string,
    title: string,
    video?: {
      youtubeVideoId: string;
      youtubeUrl: string;
      videoCompletionAtSeconds: number;
    },
  ) {
    const mod = await this.prisma.module.findUnique({
      where: { id: moduleId },
    });
    if (!mod) {
      throw new NotFoundException('Module not found');
    }
    const created = await this.prisma.lesson.create({
      data: {
        moduleId,
        title,
        ...(video
          ? {
              youtubeVideoId: video.youtubeVideoId,
              youtubeUrl: video.youtubeUrl,
              videoCompletionAtSeconds: video.videoCompletionAtSeconds,
            }
          : {}),
      },
      include: {
        module: true,
        quiz: true,
      },
    });
    return this.attachYoutubeWatchUrl(created);
  }

  async updateLesson(
    lessonId: string,
    data: {
      title?: string;
      moduleId?: string;
      youtubeVideoId?: string | null;
      youtubeUrl?: string | null;
      videoCompletionAtSeconds?: number | null;
    },
  ) {
    const existing = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
    });
    if (!existing) throw new NotFoundException('Lesson not found');

    if (data.moduleId !== undefined) {
      const mod = await this.prisma.module.findUnique({
        where: { id: data.moduleId },
      });
      if (!mod) throw new NotFoundException('Module not found');
    }

    const nextVideoId =
      data.youtubeVideoId !== undefined
        ? data.youtubeVideoId
        : existing.youtubeVideoId;
    const nextSeconds =
      data.videoCompletionAtSeconds !== undefined
        ? data.videoCompletionAtSeconds
        : existing.videoCompletionAtSeconds;
    if (nextVideoId?.trim() && nextSeconds == null) {
      throw new BadRequestException(
        'videoCompletionAtSeconds is required when the lesson has a YouTube video',
      );
    }

    const updated = await this.prisma.lesson.update({
      where: { id: lessonId },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.moduleId !== undefined ? { moduleId: data.moduleId } : {}),
        ...(data.youtubeVideoId !== undefined
          ? { youtubeVideoId: data.youtubeVideoId }
          : {}),
        ...(data.youtubeUrl !== undefined ? { youtubeUrl: data.youtubeUrl } : {}),
        ...(data.videoCompletionAtSeconds !== undefined
          ? { videoCompletionAtSeconds: data.videoCompletionAtSeconds }
          : {}),
      },
      include: {
        module: true,
        quiz: true,
      },
    });
    return this.attachYoutubeWatchUrl(updated);
  }

  async deleteLesson(lessonId: string) {
    const existing = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
    });
    if (!existing) throw new NotFoundException('Lesson not found');

    return this.prisma.lesson.delete({
      where: { id: lessonId },
    });
  }
}
