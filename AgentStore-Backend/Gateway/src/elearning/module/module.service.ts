import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { youtubeWatchUrl } from '../youtube/youtube.util';

export type LessonProgressPayload = {
  progressPercent: number;
  isCompleted: boolean;
  completedAt: Date | null;
  lastPosition: number;
};

export const EMPTY_LESSON_PROGRESS: LessonProgressPayload = {
  progressPercent: 0,
  isCompleted: false,
  completedAt: null,
  lastPosition: 0,
};

export type LessonWithProgress = {
  id: string;
  title: string;
  moduleId: string;
  order: number;
  youtubeVideoId: string | null;
  videoCompletionAtSeconds: number | null;
  youtubeWatchUrl: string | null;
  createdAt: Date;
  progress: LessonProgressPayload | null;
};

@Injectable()
export class ModuleService {
  constructor(private readonly prisma: PrismaService) {}

  async getModulesByCourse(courseId: string, userId: string | null) {
    const modules = await this.prisma.module.findMany({
      where: { courseId },
      include: {
        lessons: {
          orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
        },
      },
      orderBy: { order: 'asc' },
    });

    const lessonIds = modules.flatMap((m) => m.lessons.map((l) => l.id));

    const byLessonId = new Map<string, LessonProgressPayload>();
    if (userId && lessonIds.length > 0) {
      const rows = await this.prisma.progress.findMany({
        where: { userId, lessonId: { in: lessonIds } },
        select: {
          lessonId: true,
          progressPercent: true,
          isCompleted: true,
          completedAt: true,
          lastPosition: true,
        },
      });
      for (const p of rows) {
        byLessonId.set(p.lessonId, {
          progressPercent: p.progressPercent,
          isCompleted: p.isCompleted,
          completedAt: p.completedAt,
          lastPosition: p.lastPosition,
        });
      }
    }

    return modules.map((mod) => ({
      id: mod.id,
      title: mod.title,
      courseId: mod.courseId,
      order: mod.order,
      createdAt: mod.createdAt,
      lessons: mod.lessons.map(
        (l): LessonWithProgress => ({
          id: l.id,
          title: l.title,
          moduleId: l.moduleId,
          order: l.order,
          youtubeVideoId: l.youtubeVideoId,
          videoCompletionAtSeconds: l.videoCompletionAtSeconds,
          youtubeWatchUrl: youtubeWatchUrl(l.youtubeVideoId),
          createdAt: l.createdAt,
          progress: userId ? (byLessonId.get(l.id) ?? EMPTY_LESSON_PROGRESS) : null,
        }),
      ),
    }));
  }

  async createModule(courseId: string, title: string, order: number) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId as any },
    });
    if (!course) {
      throw new NotFoundException('Course not found');
    }
    return (this.prisma as any).module.create({
      data: {
        courseId,
        title,
        order,
      },
    });
  }

  async updateModule(
    moduleId: string,
    data: { title?: string; order?: number },
  ) {
    const existing = await (this.prisma as any).module.findUnique({
      where: { id: moduleId },
    });
    if (!existing) throw new NotFoundException('Module not found');

    return (this.prisma as any).module.update({
      where: { id: moduleId },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.order !== undefined ? { order: data.order } : {}),
      },
    });
  }

  async deleteModule(moduleId: string) {
    const existing = await (this.prisma as any).module.findUnique({
      where: { id: moduleId },
    });
    if (!existing) throw new NotFoundException('Module not found');

    return (this.prisma as any).module.delete({
      where: { id: moduleId },
    });
  }
}
