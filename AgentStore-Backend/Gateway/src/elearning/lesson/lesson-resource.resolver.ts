import { BadRequestException, UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { Role } from '@prisma/client';
import { ActiveAccountGuard } from '../auth/active-account.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { SessionAuthGuard } from '../auth/session-auth.guard';
import type { GraphqlContext } from '../graphql/graphql-context';
import { LessonAccessService } from './lesson-access.service';
import { LessonResourceService } from './lesson-resource.service';

@Resolver()
export class LessonResourceResolver {
  constructor(
    private readonly lessonAccess: LessonAccessService,
    private readonly resources: LessonResourceService,
  ) {}

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  createLessonResourceExternalLink(
    @Args('lessonId') lessonId: string,
    @Args('type') type: string,
    @Args('title', { type: () => GraphQLJSON }) title: unknown,
    @Args('url', { type: () => GraphQLJSON }) url: unknown,
  ) {
    const t = type?.trim();
    if (t !== 'external_link') {
      throw new BadRequestException('type must be external_link');
    }
    return this.resources.createExternalLink(lessonId, { title, url });
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  deleteLessonResource(
    @Args('lessonId') lessonId: string,
    @Args('resourceId') resourceId: string,
  ) {
    return this.resources.deleteResource(lessonId, resourceId);
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  async trackLessonResourceClick(
    @Context() ctx: GraphqlContext,
    @Args('lessonId') lessonId: string,
    @Args('resourceId') resourceId: string,
  ) {
    const user = ctx.req.session!.user!;
    await this.lessonAccess.assertCanViewLesson(user, lessonId);
    return this.resources.trackClick(user.id, lessonId, resourceId);
  }
}
