import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  ProgressService,
  QUIZ_PASS_SCORE_THRESHOLD,
} from '../progress/progress.service';
import { randomUUID } from 'node:crypto';

type QuizAnswerInput = {
  questionId: string;
  answer: string;
};

export type QuizSubmitResult = {
  total: number;
  correct: number;
  score: number;
  passedThisAttempt: boolean;
  quizPassedEver: boolean;
  bestScore: number;
  attemptCount: number;
  lastAttemptAt: Date;
  perQuestion: Array<{
    questionId: string;
    correctAnswerId: string;
    userAnswerId: string | null;
    isCorrect: boolean;
    explanation: string | null;
  }>;
};

@Injectable()
export class QuizService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly progressService: ProgressService,
  ) {}

  getQuizByLessonId(lessonId: string) {
    return this.prisma.quiz.findUnique({
      where: { lessonId },
      include: { questions: true },
    });
  }

  async createQuizForLesson(lessonId: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
    });
    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }
    const existing = await this.prisma.quiz.findUnique({
      where: { lessonId },
    });
    if (existing) {
      return existing;
    }
    return this.prisma.quiz.create({
      data: { lessonId },
    });
  }

  async addQuestion(
    quizId: string,
    input: {
      questionText: string;
      correctAnswer: string;
      explanation?: string | null;
      answerChoices?: unknown;
    },
  ) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: quizId },
    });
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }
    return this.prisma.question.create({
      data: {
        quizId,
        questionText: input.questionText,
        correctAnswer: input.correctAnswer,
        explanation: input.explanation ?? null,
        answerChoices: input.answerChoices as any,
      },
    });
  }

  async updateQuestion(
    quizId: string,
    questionId: string,
    data: {
      questionText?: string;
      correctAnswer?: string;
      explanation?: string | null;
      answerChoices?: unknown;
    },
  ) {
    const question = await this.prisma.question.findUnique({
      where: { id: questionId },
    });
    if (!question) throw new NotFoundException('Question not found');
    if (question.quizId !== quizId) throw new NotFoundException('Question not in this quiz');

    return this.prisma.question.update({
      where: { id: questionId },
      data: {
        ...(data.questionText !== undefined ? { questionText: data.questionText } : {}),
        ...(data.correctAnswer !== undefined ? { correctAnswer: data.correctAnswer } : {}),
        ...(data.explanation !== undefined ? { explanation: data.explanation } : {}),
        ...(data.answerChoices !== undefined ? { answerChoices: data.answerChoices as any } : {}),
      },
    });
  }

  async deleteQuestion(quizId: string, questionId: string) {
    const question = await this.prisma.question.findUnique({
      where: { id: questionId },
    });
    if (!question) throw new NotFoundException('Question not found');
    if (question.quizId !== quizId) throw new NotFoundException('Question not in this quiz');

    return this.prisma.question.delete({
      where: { id: questionId },
    });
  }

  private shuffle<T>(arr: T[], seed: number): T[] {
    const a = arr.slice();
    let s = seed >>> 0;
    const rand = () => {
      s = (1664525 * s + 1013904223) >>> 0;
      return s / 2 ** 32;
    };
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  private seedFromString(str: string): number {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  private materializeSessionQuiz(
    quiz: { id: string; lessonId: string; questions: any[] },
    session: { id: string; mode: string; variant: any },
  ) {
    const variant = session.variant as {
      questionOrder: string[];
      choiceOrderByQuestion: Record<string, string[]>;
    };
    const byId = new Map(quiz.questions.map((q) => [q.id, q]));
    const questions = variant.questionOrder
      .map((id) => byId.get(id))
      .filter(Boolean)
      .map((q) => {
        const order = variant.choiceOrderByQuestion[q.id] ?? ['A', 'B', 'C', 'D'];
        const stored = q.answerChoices as
          | { choices?: Array<{ id: string; text: string }> }
          | null
          | undefined;
        const textById = new Map(
          (stored?.choices ?? []).map((c) => [c.id, c.text] as const),
        );
        const choices = order.map((id: string) => ({
          id,
          text: textById.get(id) ?? id,
        }));
        return {
          id: q.id,
          questionText: q.questionText,
          explanation: q.explanation ?? null,
          choices,
        };
      });

    return {
      attemptId: session.id,
      lessonId: quiz.lessonId,
      quizId: quiz.id,
      mode: (session.mode === 'errors_only' ? 'errors_only' : 'full') as 'full' | 'errors_only',
      questions,
    };
  }

  async startAttemptForLesson(
    userId: string,
    lessonId: string,
    input: { mode: 'full' | 'errors_only'; attemptId?: string },
  ) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { lessonId },
      include: { questions: true },
    });
    if (!quiz) throw new NotFoundException('Quiz not found');
    if (quiz.questions.length === 0) throw new BadRequestException('Quiz has no questions');

    let attemptId =
      input.attemptId?.trim() && input.attemptId.trim().length > 0
        ? input.attemptId.trim()
        : randomUUID();

    const existing = await this.prisma.quizAttemptSession.findUnique({ where: { id: attemptId } });
    if (existing) {
      if (existing.userId === userId && existing.lessonId === lessonId) {
        return this.materializeSessionQuiz(quiz, existing);
      }
      // Stale id (e.g. another user's session in localStorage, or wrong lesson): must not reuse PK.
      attemptId = randomUUID();
    }

    let questionIds = quiz.questions.map((q) => q.id);
    if (input.mode === 'errors_only') {
      const last = await this.prisma.quizAttempt.findFirst({
        where: { userId, lessonId, quizId: quiz.id },
        orderBy: { createdAt: 'desc' },
        select: { answers: true },
      });
      if (last) {
        const answers = (last.answers as Record<string, unknown>) ?? {};
        questionIds = quiz.questions
          .filter((q) => {
            const a = answers[q.id];
            return a === undefined || String(a) !== q.correctAnswer;
          })
          .map((q) => q.id);
      }
    }

    const seed = this.seedFromString(attemptId);
    const questionOrder = this.shuffle(questionIds, seed);
    const choiceOrderByQuestion: Record<string, string[]> = {};
    for (const q of quiz.questions) {
      choiceOrderByQuestion[q.id] = this.shuffle(
        ['A', 'B', 'C', 'D'],
        seed ^ this.seedFromString(q.id),
      );
    }

    const variant = { questionOrder, choiceOrderByQuestion };
    await this.prisma.quizAttemptSession.create({
      data: {
        id: attemptId,
        userId,
        lessonId,
        quizId: quiz.id,
        mode: input.mode,
        variant: variant as any,
      },
    });

    const session = await this.prisma.quizAttemptSession.findUniqueOrThrow({
      where: { id: attemptId },
    });
    return this.materializeSessionQuiz(quiz, session);
  }

  async submitQuiz(
    lessonId: string,
    attemptId: string,
    answers: QuizAnswerInput[],
    userId: string,
  ): Promise<QuizSubmitResult> {
    const quiz = await this.prisma.quiz.findUnique({
      where: { lessonId },
      include: { questions: true },
    });
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    const session = await this.prisma.quizAttemptSession.findUnique({
      where: { id: attemptId },
    });
    if (!session || session.userId !== userId || session.lessonId !== lessonId) {
      throw new BadRequestException('Invalid attemptId');
    }

    const questions = quiz.questions;
    const answerByQuestionId = new Map(
      (answers ?? []).map((a) => [a.questionId, a.answer] as const),
    );

    const total = questions.length;
    if (total === 0) {
      throw new BadRequestException('Quiz has no questions');
    }

    let correct = 0;
    const perQuestion: QuizSubmitResult['perQuestion'] = [];

    for (const q of questions) {
      const userAnswer = answerByQuestionId.get(q.id);
      if (userAnswer !== undefined && userAnswer === q.correctAnswer) {
        correct += 1;
      }
      perQuestion.push({
        questionId: q.id,
        correctAnswerId: q.correctAnswer,
        userAnswerId: userAnswer ?? null,
        isCorrect: userAnswer !== undefined && userAnswer === q.correctAnswer,
        explanation: q.explanation ?? null,
      });
    }

    const score = total > 0 ? correct / total : 0;
    const passedThisAttempt = score >= QUIZ_PASS_SCORE_THRESHOLD;

    const answersJson = Object.fromEntries(
      (answers ?? []).map((a) => [a.questionId, a.answer]),
    );

    await this.prisma.$transaction(async (tx) => {
      await tx.quizAttempt.create({
        data: {
          userId,
          lessonId,
          quizId: quiz.id,
          score,
          correct,
          total,
          answers: answersJson,
          variant: session.variant as any,
        },
      });

      await tx.quizAttemptSession.delete({ where: { id: attemptId } });

      const existing = await tx.lessonQuizProgress.findUnique({
        where: { userId_lessonId: { userId, lessonId } },
      });
      const now = new Date();
      const quizPassedEver = (existing?.passed ?? false) || passedThisAttempt;
      const bestScore = Math.max(existing?.bestScore ?? 0, score);
      const attemptCount = (existing?.attemptCount ?? 0) + 1;

      if (existing) {
        await tx.lessonQuizProgress.update({
          where: { userId_lessonId: { userId, lessonId } },
          data: {
            quizId: quiz.id,
            passed: quizPassedEver,
            bestScore,
            attemptCount,
            lastAttemptAt: now,
          },
        });
      } else {
        await tx.lessonQuizProgress.create({
          data: {
            userId,
            lessonId,
            quizId: quiz.id,
            passed: passedThisAttempt,
            bestScore: score,
            attemptCount: 1,
            lastAttemptAt: now,
          },
        });
      }
    });

    const summary = await this.prisma.lessonQuizProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    });

    await this.progressService.recomputeCompletionFromStoredProgress(userId, lessonId);

    return {
      total,
      correct,
      score,
      passedThisAttempt,
      quizPassedEver: summary?.passed ?? passedThisAttempt,
      bestScore: summary?.bestScore ?? score,
      attemptCount: summary?.attemptCount ?? 1,
      lastAttemptAt: summary?.lastAttemptAt ?? new Date(),
      perQuestion,
    };
  }
}
