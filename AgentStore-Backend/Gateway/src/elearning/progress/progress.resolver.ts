import { BadRequestException, UseGuards } from '@nestjs/common';
import { Args, Context, Float, Mutation, Query, Resolver } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { ActiveAccountGuard } from '../auth/active-account.guard';
import { SessionAuthGuard } from '../auth/session-auth.guard';
import type { GraphqlContext } from '../graphql/graphql-context';
import { ProgressService } from './progress.service';

@Resolver()
export class ProgressResolver {
  constructor(private readonly progressService: ProgressService) {}

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  saveProgress(
    @Context() ctx: GraphqlContext,
    @Args('lessonId') lessonId: string,
    @Args('progressPercent', { type: () => Float }) progressPercent: number,
    @Args('lastPosition', { type: () => Float }) lastPosition: number,
    @Args('userId', { nullable: true, type: () => String }) userIdArg?: string,
  ) {
    const sessionUserId = ctx.req.session.user?.id;
    const userId = userIdArg ?? sessionUserId;
    if (!userId) throw new BadRequestException('userId is required');
    if (!lessonId) throw new BadRequestException('lessonId is required');
    if (progressPercent === undefined)
      throw new BadRequestException('progressPercent is required');
    if (lastPosition === undefined)
      throw new BadRequestException('lastPosition is required');
    return this.progressService.saveProgress(
      userId,
      lessonId,
      progressPercent,
      lastPosition,
    );
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  syncLessonProgress(
    @Context() ctx: GraphqlContext,
    @Args('lessonId') lessonId: string,
    @Args('userId', { nullable: true, type: () => String }) userIdArg?: string,
  ) {
    const sessionUserId = ctx.req.session.user?.id;
    const userId = userIdArg ?? sessionUserId;
    if (!userId) throw new BadRequestException('userId is required');
    if (!lessonId) throw new BadRequestException('lessonId is required');
    return this.progressService.refreshLessonCompletion(userId, lessonId);
  }

  @Query(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  progressForLesson(
    @Context() ctx: GraphqlContext,
    @Args('lessonId') lessonId: string,
    @Args('userId', { nullable: true, type: () => String }) userIdArg?: string,
  ) {
    const sessionUserId = ctx.req.session.user?.id;
    const resolvedUserId = userIdArg ?? sessionUserId;
    if (!resolvedUserId)
      throw new BadRequestException('userId query param is required');
    return this.progressService.getProgress(resolvedUserId, lessonId);
  }
}
