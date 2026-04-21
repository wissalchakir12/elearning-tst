import { BadRequestException, UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { Role } from '@prisma/client';
import { ActiveAccountGuard } from '../auth/active-account.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { SessionAuthGuard } from '../auth/session-auth.guard';
import type { GraphqlContext } from '../graphql/graphql-context';
import { QuizService } from './quiz.service';

@Resolver()
export class QuizResolver {
  constructor(private readonly quizService: QuizService) {}

  @Query(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  quiz(@Context() ctx: GraphqlContext, @Args('lessonId') lessonId: string) {
    return ctx.loaders.quizByLessonId.load(lessonId);
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  startQuizAttempt(
    @Context() ctx: GraphqlContext,
    @Args('lessonId') lessonId: string,
    @Args('attemptId', { nullable: true, type: () => String }) attemptId?: string,
    @Args('mode', {
      nullable: true,
      defaultValue: 'full',
      type: () => String,
    })
    mode?: 'full' | 'errors_only',
  ) {
    const userId = ctx.req.session!.user!.id;
    const m = mode ?? 'full';
    const aid = attemptId?.trim() || undefined;
    return this.quizService.startAttemptForLesson(userId, lessonId, {
      mode: m,
      attemptId: aid,
    });
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  submitQuiz(
    @Context() ctx: GraphqlContext,
    @Args('lessonId') lessonId: string,
    @Args('attemptId') attemptId: string,
    @Args('answers', { type: () => GraphQLJSON }) answersRaw: unknown,
  ) {
    const userId = ctx.req.session!.user!.id;
    const aid = attemptId?.trim();
    if (!lessonId) throw new BadRequestException('lessonId is required');
    if (!aid) throw new BadRequestException('attemptId is required');
    const rawList = Array.isArray(answersRaw) ? answersRaw : [];
    const answers = rawList.map((a: Record<string, unknown>) => ({
      questionId: String(a?.questionId ?? ''),
      answer: String(a?.answer ?? ''),
    }));
    return this.quizService.submitQuiz(lessonId, aid, answers, userId);
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  createQuizForLesson(@Args('lessonId') lessonId: string) {
    return this.quizService.createQuizForLesson(lessonId);
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  addQuizQuestion(
    @Args('quizId') quizId: string,
    @Args('questionText') questionTextRaw: string,
    @Args('correctAnswer') correctAnswerRaw: string,
    @Args('explanation', { nullable: true, type: () => String })
    explanation?: string | null,
    @Args('answerChoices', { type: () => GraphQLJSON, nullable: true })
    answerChoices?: unknown,
  ) {
    const questionText = questionTextRaw?.trim();
    const correctAnswer = correctAnswerRaw?.trim();
    if (!questionText) throw new BadRequestException('questionText is required');
    if (!correctAnswer) throw new BadRequestException('correctAnswer is required');
    return this.quizService.addQuestion(quizId, {
      questionText,
      correctAnswer,
      explanation: explanation ?? null,
      answerChoices,
    });
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  updateQuizQuestion(
    @Args('quizId') quizId: string,
    @Args('questionId') questionId: string,
    @Args('questionText', { nullable: true, type: () => String }) questionTextRaw?: string,
    @Args('correctAnswer', { nullable: true, type: () => String }) correctAnswerRaw?: string,
    @Args('explanation', { nullable: true, type: () => String })
    explanation?: string | null,
    @Args('answerChoices', { type: () => GraphQLJSON, nullable: true })
    answerChoices?: unknown,
  ) {
    const hasText = questionTextRaw !== undefined;
    const questionText = questionTextRaw?.trim();
    if (hasText && !questionText)
      throw new BadRequestException('questionText cannot be empty');
    const hasAnswer = correctAnswerRaw !== undefined;
    const correctAnswer = correctAnswerRaw?.trim();
    if (hasAnswer && !correctAnswer)
      throw new BadRequestException('correctAnswer cannot be empty');
    return this.quizService.updateQuestion(quizId, questionId, {
      ...(hasText ? { questionText } : {}),
      ...(hasAnswer ? { correctAnswer } : {}),
      ...(explanation !== undefined ? { explanation } : {}),
      ...(answerChoices !== undefined ? { answerChoices } : {}),
    });
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  deleteQuizQuestion(
    @Args('quizId') quizId: string,
    @Args('questionId') questionId: string,
  ) {
    return this.quizService.deleteQuestion(quizId, questionId);
  }
}
