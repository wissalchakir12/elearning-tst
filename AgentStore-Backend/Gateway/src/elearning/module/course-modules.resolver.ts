import { BadRequestException, UseGuards } from '@nestjs/common';
import { Args, Context, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { Role } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { SessionAuthGuard } from '../auth/session-auth.guard';
import type { GraphqlContext } from '../graphql/graphql-context';
import { ModuleService } from './module.service';

@Resolver()
export class CourseModulesResolver {
  constructor(private readonly moduleService: ModuleService) {}

  @Query(() => GraphQLJSON)
  courseModules(
    @Context() ctx: GraphqlContext,
    @Args('courseId') courseId: string,
  ) {
    const userId = ctx.req.session?.user?.id ?? null;
    return this.moduleService.getModulesByCourse(courseId, userId);
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  createCourseModule(
    @Args('courseId') courseId: string,
    @Args('title') titleRaw: string,
    @Args('order') order: number,
  ) {
    const title = titleRaw?.trim();
    if (!title) throw new BadRequestException('title is required');
    if (order === undefined || !Number.isFinite(Number(order))) {
      throw new BadRequestException('order is required (number)');
    }
    return this.moduleService.createModule(courseId, title, Number(order));
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  updateCourseModule(
    @Args('courseId') courseId: string,
    @Args('moduleId') moduleId: string,
    @Args('title', { nullable: true, type: () => String }) titleRaw?: string,
    @Args('order', { nullable: true, type: () => Int }) order?: number,
  ) {
    void courseId;
    const title = titleRaw?.trim();
    const hasTitle = titleRaw !== undefined;
    if (hasTitle && !title) throw new BadRequestException('title cannot be empty');
    const hasOrder = order !== undefined;
    if (hasOrder && !Number.isFinite(Number(order))) {
      throw new BadRequestException('order must be a number');
    }
    return this.moduleService.updateModule(moduleId, {
      ...(hasTitle ? { title } : {}),
      ...(hasOrder ? { order: Number(order) } : {}),
    });
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  deleteCourseModule(
    @Args('courseId') courseId: string,
    @Args('moduleId') moduleId: string,
  ) {
    void courseId;
    return this.moduleService.deleteModule(moduleId);
  }
}
