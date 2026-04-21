import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export const COURSE_ACCESS_PASS_THRESHOLD = 0.8;

export type CourseAccessResult =
  | { accessible: true }
  | {
      accessible: false;
      blockedByCourse: {
        id: string;
        title: string;
        /** Average bestScore (0–1) across lessons that have a quiz with at least one question. */
        avgQuizScore: number;
      };
    };

/**
 * Enforces gradual course access: a student may only access lessons of course N
 * when the course with the immediately preceding sequential order has an average
 * quiz best-score ≥ 80% for that student.
 *
 * Rules:
 * - Courses with order = 0 are always accessible (no sequencing applied).
 * - Only the **immediate predecessor** (highest order < current order) is checked;
 *   earlier courses were already enforced transitively.
 * - Lessons without a quiz (or quizzes without questions) are excluded from the average.
 * - If the predecessor course has no quiz-bearing lessons, it is considered passed.
 * - ADMIN users bypass this check entirely (handled in LessonAccessService).
 */
@Injectable()
export class CourseAccessService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Returns the average bestScore (0–1) for a user across all lessons in the given
   * course that have a quiz with at least one question.
   * Returns 1 when no such lessons exist (nothing to fail).
   */
  async getCourseAvgQuizScore(userId: string, courseId: string): Promise<number> {
    // Find all lessons in the course that have a quiz with at least one question.
    const lessonsWithQuiz = await this.prisma.lesson.findMany({
      where: {
        module: { courseId },
        quiz: {
          questions: { some: {} },
        },
      },
      select: { id: true },
    });

    if (lessonsWithQuiz.length === 0) {
      return 1;
    }

    const lessonIds = lessonsWithQuiz.map((l) => l.id);

    const quizProgressRows = await this.prisma.lessonQuizProgress.findMany({
      where: {
        userId,
        lessonId: { in: lessonIds },
      },
      select: { lessonId: true, bestScore: true },
    });

    const scoreByLesson = new Map(
      quizProgressRows.map((r) => [r.lessonId, r.bestScore]),
    );

    // Lessons with no LessonQuizProgress yet count as 0.
    const totalScore = lessonIds.reduce(
      (sum, id) => sum + (scoreByLesson.get(id) ?? 0),
      0,
    );

    return totalScore / lessonIds.length;
  }

  /**
   * Returns whether the user can access lessons in the given course.
   * Accessible when:
   *  - The course has order = 0 (unsequenced), OR
   *  - No course exists with a lower order, OR
   *  - The immediate predecessor course has avgQuizScore ≥ 0.8 for this user.
   */
  async isCourseAccessibleForUser(
    userId: string,
    courseId: string,
  ): Promise<CourseAccessResult> {
    const targetCourse = await this.prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true, order: true },
    });

    if (!targetCourse || targetCourse.order === 0) {
      return { accessible: true };
    }

    // Find the course with the highest order strictly less than the target's order.
    const predecessor = await this.prisma.course.findFirst({
      where: { order: { lt: targetCourse.order } },
      orderBy: { order: 'desc' },
      select: { id: true, title: true, order: true },
    });

    if (!predecessor) {
      return { accessible: true };
    }

    const avgQuizScore = await this.getCourseAvgQuizScore(userId, predecessor.id);

    if (avgQuizScore >= COURSE_ACCESS_PASS_THRESHOLD) {
      return { accessible: true };
    }

    return {
      accessible: false,
      blockedByCourse: {
        id: predecessor.id,
        title: predecessor.title,
        avgQuizScore,
      },
    };
  }
}
