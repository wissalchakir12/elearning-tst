import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { hash } from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';

const PASSWORD_MIN = 8;
const PASSWORD_MAX = 256;

function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

function assertPassword(password: string): void {
  if (!password || password.length < PASSWORD_MIN) {
    throw new BadRequestException(
      `password must be at least ${PASSWORD_MIN} characters`,
    );
  }
  if (password.length > PASSWORD_MAX) {
    throw new BadRequestException('password is too long');
  }
  if (!/[a-zA-Z]/.test(password)) {
    throw new BadRequestException('password must contain at least one letter');
  }
  if (!/[0-9]/.test(password)) {
    throw new BadRequestException('password must contain at least one digit');
  }
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async createLearner(rawEmail: string, password: string) {
    const email = normalizeEmail(rawEmail);
    if (!email) throw new BadRequestException('email is required');
    assertPassword(password);

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('A user with this email already exists');
    }

    const passwordHash = await hash(password, 10);
    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        role: Role.LEARNER,
      },
      select: { id: true, email: true, role: true },
    });

    return { ok: true as const, user };
  }

  /** Paginated list of learners only (admins excluded). Optional email search and sort. */
  async listLearners(
    pageRaw: number,
    limitRaw: number,
    qRaw?: string,
    sortRaw?: string,
  ) {
    const page = Math.max(1, Math.floor(Number.isFinite(pageRaw) ? pageRaw : 1));
    const limit = Math.min(
      100,
      Math.max(1, Math.floor(Number.isFinite(limitRaw) ? limitRaw : 20)),
    );
    const skip = (page - 1) * limit;

    const q = (qRaw ?? '').trim();
    const where = {
      role: Role.LEARNER,
      ...(q ? { email: { contains: q, mode: 'insensitive' as const } } : {}),
    };

    const allowedSort = new Set([
      'createdAt_desc',
      'createdAt_asc',
      'email_asc',
      'email_desc',
    ]);
    const sortKey = allowedSort.has(sortRaw ?? '')
      ? (sortRaw as 'createdAt_desc' | 'createdAt_asc' | 'email_asc' | 'email_desc')
      : 'createdAt_desc';
    const orderBy =
      sortKey === 'email_asc'
        ? { email: 'asc' as const }
        : sortKey === 'email_desc'
          ? { email: 'desc' as const }
          : sortKey === 'createdAt_asc'
            ? { createdAt: 'asc' as const }
            : { createdAt: 'desc' as const };

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          role: true,
          active: true,
          createdAt: true,
        },
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.user.count({ where }),
    ]);

    return { users, total, page, limit, sort: sortKey };
  }

  /** Learner profile plus coarse learning stats (for admin detail view). */
  async getLearnerDetail(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true,
        active: true,
        createdAt: true,
      },
    });
    if (!user || user.role !== Role.LEARNER) {
      throw new NotFoundException('User not found');
    }

    const [
      lessonsWithProgress,
      lessonsCompleted,
      coursesCompleted,
      completions,
      attempts,
    ] = await Promise.all([
      this.prisma.progress.count({ where: { userId } }),
      this.prisma.progress.count({ where: { userId, isCompleted: true } }),
      this.prisma.courseCompletion.count({ where: { userId } }),
      this.prisma.courseCompletion.findMany({
        where: { userId },
        orderBy: { completedAt: 'desc' },
        select: {
          completedAt: true,
          course: { select: { id: true, title: true } },
        },
      }),
      this.prisma.quizAttempt.findMany({
        where: { userId },
        select: {
          quizId: true,
          score: true,
          correct: true,
          total: true,
          createdAt: true,
        },
      }),
    ]);

    const completedCourses = completions.map((c) => ({
      courseId: c.course.id,
      courseTitle: c.course.title,
      completedAt: c.completedAt.toISOString(),
    }));

    type Agg = {
      attemptCount: number;
      bestScore: number;
      bestCorrect: number;
      bestTotal: number;
      bestScoreAt: Date;
      lastAttemptAt: Date;
    };
    const byQuiz = new Map<string, Agg>();

    for (const row of attempts) {
      let agg = byQuiz.get(row.quizId);
      if (!agg) {
        agg = {
          attemptCount: 0,
          bestScore: -1,
          bestCorrect: 0,
          bestTotal: 0,
          bestScoreAt: new Date(0),
          lastAttemptAt: row.createdAt,
        };
        byQuiz.set(row.quizId, agg);
      }

      agg.attemptCount += 1;
      if (row.createdAt > agg.lastAttemptAt) {
        agg.lastAttemptAt = row.createdAt;
      }

      if (row.score > agg.bestScore) {
        agg.bestScore = row.score;
        agg.bestCorrect = row.correct;
        agg.bestTotal = row.total;
        agg.bestScoreAt = row.createdAt;
      } else if (row.score === agg.bestScore && row.createdAt > agg.bestScoreAt) {
        agg.bestCorrect = row.correct;
        agg.bestTotal = row.total;
        agg.bestScoreAt = row.createdAt;
      }
    }

    const quizIds = [...byQuiz.keys()];
    const quizzes =
      quizIds.length === 0
        ? []
        : await this.prisma.quiz.findMany({
            where: { id: { in: quizIds } },
            select: {
              id: true,
              lesson: {
                select: {
                  id: true,
                  title: true,
                  module: {
                    select: {
                      course: { select: { id: true, title: true } },
                    },
                  },
                },
              },
            },
          });

    const quizMeta = new Map(
      quizzes.map((q) => [
        q.id,
        {
          lessonId: q.lesson.id,
          lessonTitle: q.lesson.title,
          courseId: q.lesson.module.course.id,
          courseTitle: q.lesson.module.course.title,
        },
      ]),
    );

    const quizSummaries = quizIds
      .map((quizId) => {
        const agg = byQuiz.get(quizId)!;
        const meta = quizMeta.get(quizId);
        return {
          quizId,
          lessonId: meta?.lessonId ?? quizId,
          lessonTitle: meta?.lessonTitle ?? '—',
          courseId: meta?.courseId ?? '',
          courseTitle: meta?.courseTitle ?? '—',
          attemptCount: agg.attemptCount,
          bestScore: agg.bestScore,
          bestCorrect: agg.bestCorrect,
          bestTotal: agg.bestTotal,
          lastAttemptAt: agg.lastAttemptAt.toISOString(),
        };
      })
      .sort(
        (a, b) =>
          new Date(b.lastAttemptAt).getTime() - new Date(a.lastAttemptAt).getTime(),
      );

    return {
      user,
      stats: {
        lessonsWithProgress,
        lessonsCompleted,
        coursesCompleted,
      },
      completedCourses,
      quizSummaries,
    };
  }

  /** Remove a learner and their learning data. Admins cannot be deleted here. */
  async deleteLearner(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    if (user.role !== Role.LEARNER) {
      throw new ForbiddenException('Only learner accounts can be removed this way');
    }

    await this.prisma.$transaction([
      this.prisma.lessonPdfRead.deleteMany({ where: { userId } }),
      this.prisma.progress.deleteMany({ where: { userId } }),
      this.prisma.courseCompletion.deleteMany({ where: { userId } }),
      this.prisma.note.deleteMany({ where: { userId } }),
      this.prisma.bookmark.deleteMany({ where: { userId } }),
      this.prisma.lessonQuizProgress.deleteMany({ where: { userId } }),
      this.prisma.quizAttempt.deleteMany({ where: { userId } }),
      this.prisma.learningEvent.deleteMany({ where: { userId } }),
      this.prisma.user.delete({ where: { id: userId } }),
    ]);

    return { ok: true as const };
  }

  /** Enable or disable a learner account. Disabled users cannot sign in or use learning APIs. */
  async setLearnerActive(userId: string, active: boolean) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    if (user.role !== Role.LEARNER) {
      throw new ForbiddenException('Only learner accounts can be updated this way');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { active },
    });

    return { ok: true as const, active };
  }

  /** Set a new password for an existing learner (admin shares it with the user out-of-band). */
  async setLearnerPassword(userId: string, rawPassword: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    if (user.role !== Role.LEARNER) {
      throw new ForbiddenException('Only learner accounts can be updated this way');
    }

    assertPassword(rawPassword);
    const passwordHash = await hash(rawPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    return { ok: true as const };
  }
}
