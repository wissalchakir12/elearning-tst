import { BadRequestException, UseGuards } from '@nestjs/common';
import { Args, Context, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { CourseLevel, Role } from '@prisma/client';
import { ActiveAccountGuard } from '../auth/active-account.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { SessionAuthGuard } from '../auth/session-auth.guard';
import { CourseCertificateService } from '../certificate/course-certificate.service';
import type { GraphqlContext } from '../graphql/graphql-context';
import { GraphQLUploadScalar } from '../graphql/upload.scalar';
import { uploadToMulterFile } from '../graphql/upload.util';
import { validateCourseImageBuffer } from '../storage/course-image-upload';
import { CourseAccessService, COURSE_ACCESS_PASS_THRESHOLD } from './course-access.service';
import { CourseService } from './course.service';

@Resolver()
export class CourseResolver {
  constructor(
    private readonly courseService: CourseService,
    private readonly courseCertificates: CourseCertificateService,
    private readonly courseAccessService: CourseAccessService,
  ) {}

  @Query(() => GraphQLJSON)
  courses(
    @Args('q', { nullable: true, type: () => String }) q?: string,
    @Args('subject', { nullable: true, type: () => String }) subject?: string,
    @Args('newOnly', { nullable: true, type: () => String }) newOnly?: string,
    @Args('sort', { nullable: true, type: () => String }) sort?: string,
  ) {
    return this.courseService.getAllCourses({ q, subject, newOnly, sort });
  }

  @Query(() => GraphQLJSON)
  course(@Args('id') id: string) {
    return this.courseService.getCourseById(id);
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  createCourse(
    @Args('title') titleRaw: string,
    @Args('description', { nullable: true, type: () => String })
    description?: string | null,
    @Args('level', { nullable: true, type: () => CourseLevel }) level?: CourseLevel,
    @Args('objectives', { type: () => [String], nullable: true })
    objectives?: string[],
    @Args('tags', { type: () => [String], nullable: true }) tags?: string[],
    @Args('estimatedDurationMinutes', { nullable: true, type: () => Int })
    estimatedDurationMinutes?: number | null,
    @Args('order', { nullable: true, type: () => Int }) order?: number | null,
  ) {
    const title = titleRaw?.trim();
    if (!title) throw new BadRequestException('title is required');
    return this.courseService.createCourse({
      title,
      description,
      level,
      objectives,
      tags,
      estimatedDurationMinutes,
      order,
    });
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  updateCourse(
    @Args('id') id: string,
    @Args('title', { nullable: true, type: () => String }) titleRaw?: string,
    @Args('description', { nullable: true, type: () => String })
    description?: string | null,
    @Args('level', { nullable: true, type: () => CourseLevel }) level?: CourseLevel,
    @Args('objectives', { type: () => [String], nullable: true })
    objectives?: string[],
    @Args('tags', { type: () => [String], nullable: true }) tags?: string[],
    @Args('estimatedDurationMinutes', { nullable: true, type: () => Int })
    estimatedDurationMinutes?: number | null,
    @Args('order', { nullable: true, type: () => Int }) order?: number | null,
  ) {
    const title = titleRaw?.trim();
    const hasTitle = titleRaw !== undefined;
    if (hasTitle && !title) throw new BadRequestException('title cannot be empty');
    return this.courseService.updateCourse(id, {
      ...(hasTitle ? { title } : {}),
      ...(description !== undefined ? { description } : {}),
      ...(level !== undefined ? { level } : {}),
      ...(objectives !== undefined ? { objectives } : {}),
      ...(tags !== undefined ? { tags } : {}),
      ...(estimatedDurationMinutes !== undefined
        ? { estimatedDurationMinutes }
        : {}),
      ...(order !== undefined ? { order } : {}),
    });
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  deleteCourse(@Args('id') id: string) {
    return this.courseService.deleteCourse(id);
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  bookmarkCourse(
    @Context() ctx: GraphqlContext,
    @Args('courseId') courseId: string,
  ) {
    const userId = ctx.req.session!.user!.id;
    return this.courseService
      .bookmarkCourseForUser(userId, courseId)
      .then(() => ({ bookmarked: true }));
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  unbookmarkCourse(
    @Context() ctx: GraphqlContext,
    @Args('courseId') courseId: string,
  ) {
    const userId = ctx.req.session!.user!.id;
    return this.courseService
      .unbookmarkCourseForUser(userId, courseId)
      .then(() => ({ bookmarked: false }));
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async uploadCourseImage(
    @Args('courseId') courseId: string,
    @Args({ name: 'file', type: () => GraphQLUploadScalar }) file: Promise<unknown>,
  ) {
    const multerFile = await uploadToMulterFile(file as any);
    const { buffer, mimeType, sizeBytes } = validateCourseImageBuffer(multerFile);
    return this.courseService.setCourseImage(courseId, {
      buffer,
      mimeType,
      sizeBytes,
    });
  }

  @Query(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  courseProgress(
    @Context() ctx: GraphqlContext,
    @Args('courseId') courseId: string,
  ) {
    const userId = ctx.req.session!.user!.id;
    return this.courseService.getCourseProgressForUser(courseId, userId);
  }

  @Query(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  courseImageUrl(@Args('courseId') courseId: string) {
    return this.courseService.getCourseImagePresignedUrl(courseId);
  }

  @Query(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  continueLearning(
    @Context() ctx: GraphqlContext,
    @Args('courseId') courseId: string,
  ) {
    const userId = ctx.req.session!.user!.id;
    return this.courseService.getContinueLessonForUser(courseId, userId);
  }

  @Query(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  courseCertificateLink(
    @Context() ctx: GraphqlContext,
    @Args('courseId') courseId: string,
  ) {
    const userId = ctx.req.session!.user!.id;
    return this.courseCertificates.getCertificateLinkForUser(userId, courseId);
  }

  @Query(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  courseCertificate(
    @Context() ctx: GraphqlContext,
    @Args('courseId') courseId: string,
  ) {
    const userId = ctx.req.session!.user!.id;
    return this.courseCertificates.getPresignedCertificateForUser(userId, courseId);
  }

  /**
   * Returns whether the authenticated learner can access the given course, based on the
   * sequential ordering rule: a course with order N is locked until the course with the
   * immediately preceding order has an average quiz best-score ≥ 80%.
   *
   * Admins always receive `{ isLocked: false }`.
   */
  @Query(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  async courseAccessStatus(
    @Context() ctx: GraphqlContext,
    @Args('courseId') courseId: string,
  ) {
    const session = ctx.req.session!.user!;

    if (session.role === Role.ADMIN) {
      return {
        isLocked: false,
        requiredScore: COURSE_ACCESS_PASS_THRESHOLD,
        blockedByCourseId: null,
        blockedByCourseTitle: null,
        currentAvgScore: null,
      };
    }

    const result = await this.courseAccessService.isCourseAccessibleForUser(
      session.id,
      courseId,
    );

    if (result.accessible) {
      return {
        isLocked: false,
        requiredScore: COURSE_ACCESS_PASS_THRESHOLD,
        blockedByCourseId: null,
        blockedByCourseTitle: null,
        currentAvgScore: null,
      };
    }

    return {
      isLocked: true,
      requiredScore: COURSE_ACCESS_PASS_THRESHOLD,
      blockedByCourseId: result.blockedByCourse.id,
      blockedByCourseTitle: result.blockedByCourse.title,
      currentAvgScore: result.blockedByCourse.avgQuizScore,
    };
  }
}
