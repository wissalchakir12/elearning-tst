import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { R2StorageService } from '../storage/r2-storage.service';
import { randomUUID } from 'node:crypto';

export type CourseModuleProgressSummary = {
  moduleId: string;
  title: string;
  order: number;
  totalLessons: number;
  completedLessons: number;
  /** 0–100, two decimals max */
  percentComplete: number;
};

export type CourseProgressSummary = {
  courseId: string;
  totalLessons: number;
  completedLessons: number;
  percentComplete: number;
  modules: CourseModuleProgressSummary[];
  /** From CourseCompletion when the learner has marked / completed the full course (separate from lesson counts). */
  courseCompleted: boolean;
};

@Injectable()
export class CourseService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly r2: R2StorageService,
  ) {}

  getAllCourses(input?: {
    q?: string;
    subject?: string;
    newOnly?: string;
    sort?: string;
  }) {
    const q = input?.q?.trim();
    const subject = input?.subject?.trim();
    const newOnly = (input?.newOnly ?? '').toLowerCase() === 'true';
    const sort = (input?.sort ?? '').toLowerCase();

    const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

    const where: any = {
      ...(newOnly ? { createdAt: { gte: since } } : {}),
      ...(subject ? { tags: { has: `sujet:${subject}` } } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { description: { contains: q, mode: 'insensitive' } },
              // Postgres array search: contains exact element; for MVP we also accept matching full tag/objective values.
              { tags: { has: q } },
              { objectives: { has: q } },
            ],
          }
        : {}),
    };

    const orderBy =
      sort === 'az'
        ? [{ title: 'asc' }]
        : sort === 'level'
          ? [
              // BEGINNER < INTERMEDIATE < ADVANCED by enum order
              { level: 'asc' },
              { createdAt: 'desc' },
            ]
          : [{ createdAt: 'desc' }];

    return this.prisma.course.findMany({
      where,
      orderBy: orderBy as any,
      select: {
        id: true,
        title: true,
        description: true,
        createdAt: true,
        level: true,
        objectives: true,
        tags: true,
        estimatedDurationMinutes: true,
        order: true,
      },
    });
  }

  getCourseById(id: string) {
    return this.prisma.course.findUnique({
      where: { id: id as any },
    });
  }

  createCourse(input: {
    title: string;
    description?: string | null;
    level?: any;
    objectives?: string[];
    tags?: string[];
    estimatedDurationMinutes?: number | null;
    order?: number | null;
  }) {
    return this.prisma.course.create({
      data: {
        title: input.title,
        description: input.description ?? null,
        ...(input.level !== undefined ? { level: input.level } : {}),
        objectives: (input.objectives ?? [])
          .map((s) => s?.trim?.() ?? '')
          .filter((s) => s !== ''),
        tags: (input.tags ?? [])
          .map((s) => s?.trim?.() ?? '')
          .filter((s) => s !== ''),
        ...(input.estimatedDurationMinutes !== undefined
          ? { estimatedDurationMinutes: input.estimatedDurationMinutes }
          : {}),
        ...(input.order !== undefined && input.order !== null
          ? { order: input.order }
          : {}),
      },
    });
  }

  async updateCourse(
    id: string,
    data: {
      title?: string;
      description?: string | null;
      level?: any;
      objectives?: string[];
      tags?: string[];
      estimatedDurationMinutes?: number | null;
      order?: number | null;
    },
  ) {
    const existing = await this.prisma.course.findUnique({
      where: { id: id as any },
    });
    if (!existing) throw new NotFoundException('Course not found');

    return this.prisma.course.update({
      where: { id: id as any },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.level !== undefined ? { level: data.level } : {}),
        ...(data.objectives !== undefined
          ? {
              objectives: (data.objectives ?? [])
                .map((s) => s?.trim?.() ?? '')
                .filter((s) => s !== ''),
            }
          : {}),
        ...(data.tags !== undefined
          ? { tags: (data.tags ?? []).map((s) => s?.trim?.() ?? '').filter((s) => s !== '') }
          : {}),
        ...(data.estimatedDurationMinutes !== undefined
          ? { estimatedDurationMinutes: data.estimatedDurationMinutes }
          : {}),
        ...(data.order !== undefined && data.order !== null
          ? { order: data.order }
          : {}),
      },
    });
  }

  async deleteCourse(id: string) {
    const existing = await this.prisma.course.findUnique({
      where: { id: id as any },
    });
    if (!existing) throw new NotFoundException('Course not found');

    return this.prisma.course.delete({
      where: { id: id as any },
    });
  }

  async bookmarkCourseForUser(userId: string, courseId: string) {
    // Idempotent: create if missing, otherwise return existing.
    return this.prisma.courseBookmark.upsert({
      where: { userId_courseId: { userId, courseId } },
      update: {},
      create: { userId, courseId },
      select: { id: true, createdAt: true },
    });
  }

  async unbookmarkCourseForUser(userId: string, courseId: string) {
    // Idempotent: delete if exists; ignore if missing.
    try {
      await this.prisma.courseBookmark.delete({
        where: { userId_courseId: { userId, courseId } },
      });
    } catch (e: unknown) {
      const err = e as { code?: string };
      if (err?.code === 'P2025') return; // record not found
      throw e;
    }
  }

  /**
   * Aggregates fully completed lessons (`Progress.isCompleted`) per module and course.
   * A lesson counts only when video (if any), quiz (if any), and all PDFs (if any) are satisfied
   * — same rule as {@link ProgressService.isLessonFullyComplete}.
   */
  async getCourseProgressForUser(
    courseId: string,
    userId: string,
  ): Promise<CourseProgressSummary> {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true },
    });
    if (!course) throw new NotFoundException('Course not found');

    const modules = await this.prisma.module.findMany({
      where: { courseId },
      select: {
        id: true,
        title: true,
        order: true,
        lessons: {
          orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
          select: { id: true },
        },
      },
      orderBy: { order: 'asc' },
    });

    const allLessonIds = modules.flatMap((m) => m.lessons.map((l) => l.id));

    if (allLessonIds.length === 0) {
      const cc = await this.prisma.courseCompletion.findUnique({
        where: { userId_courseId: { userId, courseId } },
        select: { id: true },
      });
      return {
        courseId,
        totalLessons: 0,
        completedLessons: 0,
        percentComplete: 0,
        modules: modules.map((m) => ({
          moduleId: m.id,
          title: m.title,
          order: m.order,
          totalLessons: 0,
          completedLessons: 0,
          percentComplete: 0,
        })),
        courseCompleted: !!cc,
      };
    }

    const completedRows = await this.prisma.progress.findMany({
      where: {
        userId,
        lessonId: { in: allLessonIds },
        isCompleted: true,
      },
      select: { lessonId: true },
    });
    const completedSet = new Set(completedRows.map((r) => r.lessonId));

    const moduleSummaries: CourseModuleProgressSummary[] = modules.map((m) => {
      const lessonIds = m.lessons.map((l) => l.id);
      const total = lessonIds.length;
      const completed = lessonIds.filter((id) => completedSet.has(id)).length;
      const percentComplete =
        total === 0 ? 0 : Math.round((completed / total) * 10000) / 100;
      return {
        moduleId: m.id,
        title: m.title,
        order: m.order,
        totalLessons: total,
        completedLessons: completed,
        percentComplete,
      };
    });

    const totalLessons = allLessonIds.length;
    const completedLessons = moduleSummaries.reduce(
      (s, m) => s + m.completedLessons,
      0,
    );
    const percentComplete =
      totalLessons === 0
        ? 0
        : Math.round((completedLessons / totalLessons) * 10000) / 100;

    const courseCompletion = await this.prisma.courseCompletion.findUnique({
      where: { userId_courseId: { userId, courseId } },
      select: { id: true },
    });

    return {
      courseId,
      totalLessons,
      completedLessons,
      percentComplete,
      modules: moduleSummaries,
      courseCompleted: !!courseCompletion,
    };
  }

  /**
   * Returns the first incomplete lesson in course order for this user.
   * Incomplete means: no Progress row yet, or Progress.isCompleted=false.
   */
  async getContinueLessonForUser(
    courseId: string,
    userId: string,
  ): Promise<{ lessonId: string | null }> {
    const modules = await this.prisma.module.findMany({
      where: { courseId },
      select: {
        order: true,
        lessons: {
          orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
          select: { id: true },
        },
      },
      orderBy: { order: 'asc' },
    });

    const lessonIds = modules.flatMap((m) => m.lessons.map((l) => l.id));
    if (lessonIds.length === 0) return { lessonId: null };

    const progressRows = await this.prisma.progress.findMany({
      where: { userId, lessonId: { in: lessonIds } },
      select: { lessonId: true, isCompleted: true },
    });
    const byLesson = new Map(progressRows.map((p) => [p.lessonId, p]));

    const firstIncomplete =
      lessonIds.find((id) => {
        const p = byLesson.get(id);
        return !p || !p.isCompleted;
      }) ?? null;

    return { lessonId: firstIncomplete ?? lessonIds[0]! };
  }

  async setCourseImage(
    courseId: string,
    input: { buffer: Buffer; mimeType: string; sizeBytes: number },
  ) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId as any },
      select: { id: true, imageStorageKey: true },
    });
    if (!course) throw new NotFoundException('Course not found');

    const pendingToken = randomUUID();
    const pendingKey = R2StorageService.courseImagePendingKey(courseId, pendingToken);
    const finalKey = R2StorageService.courseImageKey(courseId);

    // Upload first to pending key.
    await this.r2.putObject(pendingKey, input.buffer, input.mimeType, input.sizeBytes);
    // Sanity: ensure it exists.
    await this.r2.headObject(pendingKey);

    // Commit DB + move to final key (copy not available; we re-upload by writing to final and deleting pending).
    // R2 has no server-side rename; simplest safe approach: put to final from the same buffer.
    await this.r2.putObject(finalKey, input.buffer, input.mimeType, input.sizeBytes);

    await this.prisma.course.update({
      where: { id: courseId as any },
      data: {
        imageStorageKey: finalKey,
        imageMimeType: input.mimeType,
        imageSizeBytes: input.sizeBytes,
        imageUpdatedAt: new Date(),
      },
    });

    // Best effort cleanup: remove pending + old.
    try {
      await this.r2.deleteObject(pendingKey);
    } catch {
      // ignore
    }
    const oldKey = course.imageStorageKey;
    if (oldKey && oldKey !== finalKey) {
      try {
        await this.r2.deleteObject(oldKey);
      } catch {
        // ignore
      }
    }

    return { ok: true as const };
  }

  async getCourseImagePresignedUrl(courseId: string): Promise<{ url: string | null }> {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId as any },
      select: { imageStorageKey: true },
    });
    const key = course?.imageStorageKey ?? null;
    if (!key) return { url: null };
    // If object is missing, return null rather than erroring the whole UI.
    try {
      await this.r2.headObject(key);
    } catch {
      return { url: null };
    }
    const url = await this.r2.getPresignedGetUrl(key);
    return { url };
  }
}
