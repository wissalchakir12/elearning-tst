import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { R2StorageService } from '../storage/r2-storage.service';
import { randomUUID } from 'node:crypto';
import { compare, hash } from 'bcryptjs';

export type DashboardCourseCard = {
  courseId: string;
  title: string;
  imageUrl: string | null;
  percentComplete: number;
};

export type MeDashboardResponse = {
  inProgressCourses: DashboardCourseCard[];
  completedCourses: DashboardCourseCard[];
  savedCourses: DashboardCourseCard[];
};

export type RecommendedCourseCard = {
  courseId: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  reason: string;
};

export type MeRecommendationsResponse = {
  recommendedCourses: RecommendedCourseCard[];
};

export type MeCourseBookmarksResponse = {
  courseIds: string[];
};

type CourseAgg = {
  totalLessons: number;
  completedLessons: number;
  percentComplete: number;
};

@Injectable()
export class MeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly r2: R2StorageService,
  ) {}

  private computeAgg(totalLessons: number, completedLessons: number): CourseAgg {
    const pct =
      totalLessons <= 0
        ? 0
        : Math.round((completedLessons / totalLessons) * 10000) / 100;
    return { totalLessons, completedLessons, percentComplete: pct };
  }

  /**
   * Dashboard data for learner: En cours / Terminé / Sauvegardé.
   *
   * Definitions:
   * - inProgress: has any Progress rows in the course, and not 100% complete.
   * - completed: 100% lessons completed OR has CourseCompletion row.
   * - saved: course bookmarked (CourseBookmark).
   */
  async getDashboardForUser(userId: string): Promise<MeDashboardResponse> {
    // Started lessons (any progress) + completed lessons (isCompleted) for this user.
    const [progressRows, completedLessonRows, completions, courseBookmarks] =
      await Promise.all([
        this.prisma.progress.findMany({
          where: { userId },
          select: { lessonId: true },
        }),
        this.prisma.progress.findMany({
          where: { userId, isCompleted: true },
          select: { lessonId: true },
        }),
        this.prisma.courseCompletion.findMany({
          where: { userId },
          select: { courseId: true },
        }),
        this.prisma.courseBookmark.findMany({
          where: { userId },
          select: {
            courseId: true,
            createdAt: true,
          },
        }),
      ]);

    const startedLessonIds = [...new Set(progressRows.map((r) => r.lessonId))];
    const completedLessonIds = new Set(completedLessonRows.map((r) => r.lessonId));
    const courseCompletedSet = new Set(completions.map((c) => c.courseId));

    const savedCourseIds = new Set(courseBookmarks.map((b) => b.courseId));
    const savedCourseIdOrder = new Map(
      courseBookmarks
        .slice()
        .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
        .map((b, idx) => [b.courseId, idx] as const),
    );

    if (startedLessonIds.length === 0 && savedCourseIds.size === 0 && courseCompletedSet.size === 0) {
      return { inProgressCourses: [], completedCourses: [], savedCourses: [] };
    }

    // Map each started/completed lesson to its course.
    const lessonCourseRows = await this.prisma.lesson.findMany({
      where: { id: { in: startedLessonIds } },
      select: { id: true, module: { select: { courseId: true } } },
    });
    const lessonToCourse = new Map(
      lessonCourseRows.map((r) => [r.id, r.module.courseId]),
    );

    const startedCourseIds = new Set<string>();
    for (const lessonId of startedLessonIds) {
      const courseId = lessonToCourse.get(lessonId);
      if (courseId) startedCourseIds.add(courseId);
    }

    // Courses we must report in dashboard.
    const candidateCourseIds = new Set<string>([
      ...startedCourseIds,
      ...savedCourseIds,
      ...courseCompletedSet,
    ]);

    // Load modules+lessons only for candidate courses to compute totals.
    const modules = await this.prisma.module.findMany({
      where: { courseId: { in: [...candidateCourseIds] } },
      select: { courseId: true, lessons: { select: { id: true } } },
    });
    const courseToLessonIds = new Map<string, string[]>();
    for (const m of modules) {
      const arr = courseToLessonIds.get(m.courseId) ?? [];
      arr.push(...m.lessons.map((l) => l.id));
      courseToLessonIds.set(m.courseId, arr);
    }

    const courseAgg = new Map<string, CourseAgg>();
    for (const courseId of candidateCourseIds) {
      const lessonIds = courseToLessonIds.get(courseId) ?? [];
      const totalLessons = lessonIds.length;
      const completedLessons = lessonIds.filter((id) => completedLessonIds.has(id)).length;
      courseAgg.set(courseId, this.computeAgg(totalLessons, completedLessons));
    }

    const courseRows = await this.prisma.course.findMany({
      where: { id: { in: [...candidateCourseIds] } },
      select: { id: true, title: true, imageUrl: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });

    const toCard = (c: { id: string; title: string; imageUrl: string | null }): DashboardCourseCard => {
      const agg = courseAgg.get(c.id) ?? this.computeAgg(0, 0);
      return {
        courseId: c.id,
        title: c.title,
        imageUrl: c.imageUrl,
        percentComplete: agg.percentComplete,
      };
    };

    const completedCourses: DashboardCourseCard[] = [];
    const inProgressCourses: DashboardCourseCard[] = [];
    for (const c of courseRows) {
      const agg = courseAgg.get(c.id) ?? this.computeAgg(0, 0);
      const isCompleted = courseCompletedSet.has(c.id) || (agg.totalLessons > 0 && agg.completedLessons >= agg.totalLessons);
      if (isCompleted) completedCourses.push(toCard(c));
      else if (startedCourseIds.has(c.id)) inProgressCourses.push(toCard(c));
    }

    const savedCourses: DashboardCourseCard[] = courseRows
      .filter((c) => savedCourseIds.has(c.id))
      .sort((a, b) => (savedCourseIdOrder.get(a.id) ?? 999999) - (savedCourseIdOrder.get(b.id) ?? 999999))
      .map(toCard);

    return { inProgressCourses, completedCourses, savedCourses };
  }

  private normalizeLevel(raw: string | null | undefined):
    | 'beginner'
    | 'intermediate'
    | 'advanced'
    | 'unknown' {
    const s = (raw ?? '').trim().toLowerCase();
    if (!s) return 'unknown';
    if (['beginner', 'debutant', 'débutant', 'intro', 'introduction', 'junior'].includes(s)) {
      return 'beginner';
    }
    if (['intermediate', 'intermédiaire', 'intermediaire', 'medium'].includes(s)) {
      return 'intermediate';
    }
    if (['advanced', 'avance', 'avancé', 'expert', 'senior'].includes(s)) {
      return 'advanced';
    }
    return 'unknown';
  }

  private nextLevel(
    level: 'beginner' | 'intermediate' | 'advanced' | 'unknown',
  ): 'beginner' | 'intermediate' | 'advanced' {
    if (level === 'beginner') return 'intermediate';
    if (level === 'intermediate') return 'advanced';
    return 'advanced';
  }

  private reasonForTarget(target: 'beginner' | 'intermediate' | 'advanced'): string {
    if (target === 'beginner') return 'Pour commencer';
    if (target === 'intermediate') return 'Niveau suivant : Intermédiaire';
    return 'Niveau suivant : Avancé';
  }

  /**
   * Personalized recommendations:
   * - based on highest completed course level
   * - exclude any course already started (any Progress row in that course)
   * - return 3 courses, prioritizing target level, then fallback.
   */
  async getRecommendationsForUser(userId: string): Promise<MeRecommendationsResponse> {
    const [completions, startedLessonRows] = await Promise.all([
      this.prisma.courseCompletion.findMany({
        where: { userId },
        select: { courseId: true },
      }),
      this.prisma.progress.findMany({
        where: { userId },
        select: { lessonId: true },
      }),
    ]);

    const completedCourseIds = new Set(completions.map((c) => c.courseId));
    const startedLessonIds = [...new Set(startedLessonRows.map((r) => r.lessonId))];

    // Map started lessons to courses (for excluding in-progress).
    const startedLessonCourseRows =
      startedLessonIds.length === 0
        ? []
        : await this.prisma.lesson.findMany({
            where: { id: { in: startedLessonIds } },
            select: { module: { select: { courseId: true } } },
          });
    const startedCourseIds = new Set(
      startedLessonCourseRows
        .map((r) => r.module?.courseId ?? null)
        .filter((x): x is string => !!x),
    );

    const courses = await this.prisma.course.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        imageUrl: true,
        level: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Determine target level from completed courses.
    let bestCompleted: 'beginner' | 'intermediate' | 'advanced' | 'unknown' = 'unknown';
    if (completedCourseIds.size > 0) {
      const completedLevels = courses
        .filter((c) => completedCourseIds.has(c.id))
        .map((c) => this.normalizeLevel(c.level));
      const rank = (l: typeof bestCompleted) =>
        l === 'beginner' ? 1 : l === 'intermediate' ? 2 : l === 'advanced' ? 3 : 0;
      for (const l of completedLevels) {
        if (rank(l) > rank(bestCompleted)) bestCompleted = l;
      }
    }

    const targetLevel: 'beginner' | 'intermediate' | 'advanced' =
      completedCourseIds.size === 0 ? 'beginner' : this.nextLevel(bestCompleted);

    const exclude = (courseId: string) =>
      startedCourseIds.has(courseId) || completedCourseIds.has(courseId);

    const targetReason = this.reasonForTarget(targetLevel);

    const candidates = courses
      .filter((c) => !exclude(c.id))
      .map((c) => ({
        courseId: c.id,
        title: c.title,
        description: c.description,
        imageUrl: c.imageUrl,
        levelNorm: this.normalizeLevel(c.level),
        createdAt: c.createdAt,
      }));

    const pick = (level: 'beginner' | 'intermediate' | 'advanced', reason: string) =>
      candidates
        .filter((c) => c.levelNorm === level)
        .slice(0, 3)
        .map<RecommendedCourseCard>((c) => ({
          courseId: c.courseId,
          title: c.title,
          description: c.description,
          imageUrl: c.imageUrl,
          reason,
        }));

    const out: RecommendedCourseCard[] = [];
    out.push(...pick(targetLevel, targetReason));

    // Fallbacks if not enough.
    if (out.length < 3) {
      const fallbackLevels: Array<'beginner' | 'intermediate' | 'advanced'> =
        targetLevel === 'advanced'
          ? ['intermediate', 'beginner']
          : targetLevel === 'intermediate'
            ? ['advanced', 'beginner']
            : ['intermediate', 'advanced'];
      for (const lvl of fallbackLevels) {
        const reason = lvl === 'beginner' ? 'Pour commencer' : lvl === 'intermediate' ? 'Niveau : Intermédiaire' : 'Niveau : Avancé';
        const more = pick(lvl, reason).filter((c) => !out.some((x) => x.courseId === c.courseId));
        for (const c of more) {
          out.push(c);
          if (out.length >= 3) break;
        }
        if (out.length >= 3) break;
      }
    }

    if (out.length < 3) {
      // Last resort: any remaining, by recency.
      for (const c of candidates) {
        if (out.some((x) => x.courseId === c.courseId)) continue;
        out.push({
          courseId: c.courseId,
          title: c.title,
          description: c.description,
          imageUrl: c.imageUrl,
          reason: 'Recommandé',
        });
        if (out.length >= 3) break;
      }
    }

    return { recommendedCourses: out.slice(0, 3) };
  }

  async getCourseBookmarksForUser(userId: string): Promise<MeCourseBookmarksResponse> {
    const rows = await this.prisma.courseBookmark.findMany({
      where: { userId },
      select: { courseId: true },
      orderBy: { createdAt: 'desc' },
    });
    return { courseIds: rows.map((r) => r.courseId) };
  }

  async getProfileForUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true,
        fullName: true,
        avatarStorageKey: true,
        avatarUpdatedAt: true,
      },
    });
    if (!user) throw new NotFoundException('User not found');

    let avatarUrl: string | null = null;
    if (user.avatarStorageKey) {
      try {
        await this.r2.headObject(user.avatarStorageKey);
        avatarUrl = await this.r2.getPresignedGetUrl(user.avatarStorageKey);
      } catch {
        avatarUrl = null;
      }
    }

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
      avatarUrl,
      avatarUpdatedAt: user.avatarUpdatedAt,
    };
  }

  async updateProfileForUser(userId: string, input: { fullName?: string | null }) {
    const hasName = input.fullName !== undefined;
    const fullName = (input.fullName ?? '').trim();
    if (hasName && input.fullName !== null && fullName.length < 2) {
      throw new BadRequestException('fullName is too short');
    }
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(hasName ? { fullName: input.fullName === null ? null : fullName } : {}),
      },
      select: { id: true, email: true, role: true, fullName: true },
    });
  }

  async setAvatarForUser(userId: string, input: { buffer: Buffer; mimeType: string; sizeBytes: number }) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, avatarStorageKey: true },
    });
    if (!user) throw new NotFoundException('User not found');

    const pendingToken = randomUUID();
    const pendingKey = R2StorageService.userAvatarPendingKey(userId, pendingToken);
    const finalKey = R2StorageService.userAvatarKey(userId);

    await this.r2.putObject(pendingKey, input.buffer, input.mimeType, input.sizeBytes);
    await this.r2.headObject(pendingKey);
    await this.r2.putObject(finalKey, input.buffer, input.mimeType, input.sizeBytes);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        avatarStorageKey: finalKey,
        avatarMimeType: input.mimeType,
        avatarSizeBytes: input.sizeBytes,
        avatarUpdatedAt: new Date(),
      },
    });

    try {
      await this.r2.deleteObject(pendingKey);
    } catch {}

    const oldKey = user.avatarStorageKey;
    if (oldKey && oldKey !== finalKey) {
      try {
        await this.r2.deleteObject(oldKey);
      } catch {}
    }

    const avatarUrl = await this.r2.getPresignedGetUrl(finalKey);
    return { ok: true as const, avatarUrl };
  }

  async logoutEverywhere(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { sessionVersion: { increment: 1 } },
      select: { id: true },
    });
    return { ok: true as const };
  }

  async changePasswordForAdmin(userId: string, input: { currentPassword: string; newPassword: string }) {
    const currentPassword = input.currentPassword ?? '';
    const newPassword = input.newPassword ?? '';
    if (newPassword.length < 8) throw new BadRequestException('newPassword must be at least 8 characters');
    if (!/[a-zA-Z]/.test(newPassword)) throw new BadRequestException('newPassword must contain at least one letter');
    if (!/[0-9]/.test(newPassword)) throw new BadRequestException('newPassword must contain at least one digit');

    const row = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, passwordHash: true },
    });
    if (!row) throw new NotFoundException('User not found');
    if (row.role !== 'ADMIN') throw new ForbiddenException('Admins only');

    const ok = await compare(currentPassword, row.passwordHash);
    if (!ok) throw new BadRequestException('Current password is incorrect');

    const passwordHash = await hash(newPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash,
        sessionVersion: { increment: 1 },
      },
    });
    return { ok: true as const };
  }
}

