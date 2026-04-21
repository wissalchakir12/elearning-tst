import {
  BadRequestException,
  NotFoundException,
  UseGuards,
} from '@nestjs/common';
import { Args, Context, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { Role } from '@prisma/client';
import { ActiveAccountGuard } from '../auth/active-account.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { SessionAuthGuard } from '../auth/session-auth.guard';
import type { GraphqlContext } from '../graphql/graphql-context';
import { parseYoutubeVideoInput } from '../youtube/youtube.util';
import { LessonAccessService } from './lesson-access.service';
import { LessonPdfService } from './lesson-pdf.service';
import { LessonService } from './lesson.service';

function parseNonNegativeIntCompletion(
  value: unknown,
  fieldName: string,
): number {
  const n =
    typeof value === 'string' && value.trim() !== ''
      ? Number(value)
      : Number(value);
  if (!Number.isInteger(n) || n < 0) {
    throw new BadRequestException(
      `${fieldName} must be a non-negative integer`,
    );
  }
  return n;
}

@Resolver()
export class LessonResolver {
  constructor(
    private readonly lessonService: LessonService,
    private readonly lessonPdfService: LessonPdfService,
    private readonly lessonAccess: LessonAccessService,
  ) {}

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  async markLessonPdfRead(
    @Context() ctx: GraphqlContext,
    @Args('lessonId') lessonId: string,
    @Args('documentId') documentId: string,
  ) {
    const user = ctx.req.session!.user!;
    await this.lessonAccess.assertCanViewLesson(user, lessonId);
    return this.lessonPdfService.markLearnerPdfRead(
      user.id,
      lessonId,
      documentId,
    );
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  createLesson(
    @Args('moduleId') moduleIdRaw: string,
    @Args('title') titleRaw: string,
    @Args('youtubeUrl', { nullable: true, type: () => String }) youtubeUrl?: string,
    @Args('videoCompletionAtSeconds', { nullable: true, type: () => Int })
    videoCompletionAtSeconds?: number,
  ) {
    const moduleId = moduleIdRaw?.trim();
    const title = titleRaw?.trim();
    if (!moduleId) throw new BadRequestException('moduleId is required');
    if (!title) throw new BadRequestException('title is required');

    const hasVideoField =
      youtubeUrl !== undefined || videoCompletionAtSeconds !== undefined;
    if (hasVideoField) {
      const rawUrl = youtubeUrl?.trim();
      if (!rawUrl) {
        throw new BadRequestException(
          'youtubeUrl is required when setting a video (or omit both youtubeUrl and videoCompletionAtSeconds)',
        );
      }
      if (videoCompletionAtSeconds === undefined) {
        throw new BadRequestException(
          'videoCompletionAtSeconds is required when youtubeUrl is set',
        );
      }
      const seconds = parseNonNegativeIntCompletion(
        videoCompletionAtSeconds,
        'videoCompletionAtSeconds',
      );
      const { videoId } = parseYoutubeVideoInput(rawUrl);
      return this.lessonService.createLesson(moduleId, title, {
        youtubeVideoId: videoId,
        youtubeUrl: youtubeUrl!.trim(),
        videoCompletionAtSeconds: seconds,
      });
    }

    return this.lessonService.createLesson(moduleId, title);
  }

  @Query(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  lessonPdfPresignedUrl(
    @Context() ctx: GraphqlContext,
    @Args('lessonId') lessonId: string,
    @Args('documentId') documentId: string,
    @Args('download', { nullable: true, type: () => String }) download?: string,
  ) {
    const asAttachment =
      download === '1' ||
      download === 'true' ||
      (download != null &&
        download !== '' &&
        String(download).toLowerCase() === 'yes');
    const user = ctx.req.session!.user!;
    return this.lessonPdfService.getLearnerPresignedUrl(
      user,
      lessonId,
      documentId,
      asAttachment,
    );
  }

  @Query(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  async lesson(
    @Context() ctx: GraphqlContext,
    @Args('id') id: string,
  ) {
    await this.lessonAccess.assertCanViewLesson(ctx.req.session!.user!, id);
    const row = await this.lessonService.getLessonById(id);
    if (!row) return null;
    if (ctx.req.session!.user!.role !== Role.ADMIN) {
      const { youtubeUrl: _yt, ...pub } = row;
      return pub;
    }
    return row;
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async updateLesson(
    @Args('id') id: string,
    @Args('title', { nullable: true, type: () => String }) titleRaw?: string,
    @Args('moduleId', { nullable: true, type: () => String }) moduleIdRaw?: string,
    @Args('youtubeUrl', { nullable: true, type: () => String })
    youtubeUrl?: string | null,
    @Args('videoCompletionAtSeconds', { nullable: true, type: () => GraphQLJSON })
    videoCompletionAtSeconds?: number | string | null,
  ) {
    const hasTitle = titleRaw !== undefined;
    const title = titleRaw?.trim();
    if (hasTitle && !title) throw new BadRequestException('title cannot be empty');

    const hasModuleId = moduleIdRaw !== undefined;
    const moduleId = moduleIdRaw?.trim();
    if (hasModuleId && !moduleId)
      throw new BadRequestException('moduleId cannot be empty');

    const hasYoutubeUrl = youtubeUrl !== undefined;
    const hasCompletion = videoCompletionAtSeconds !== undefined;

    const patch: {
      title?: string;
      moduleId?: string;
      youtubeVideoId?: string | null;
      youtubeUrl?: string | null;
      videoCompletionAtSeconds?: number | null;
    } = {
      ...(hasTitle ? { title } : {}),
      ...(hasModuleId ? { moduleId } : {}),
    };

    if (hasYoutubeUrl) {
      if (youtubeUrl === null) {
        patch.youtubeVideoId = null;
        patch.youtubeUrl = null;
        patch.videoCompletionAtSeconds = null;
      } else {
        const urlRaw = youtubeUrl as string;
        const rawUrl = urlRaw.trim();
        if (!rawUrl) {
          throw new BadRequestException(
            'youtubeUrl cannot be empty (use null to remove the video)',
          );
        }
        if (!hasCompletion || videoCompletionAtSeconds === null) {
          throw new BadRequestException(
            'videoCompletionAtSeconds is required when setting youtubeUrl (non-null)',
          );
        }
        const seconds = parseNonNegativeIntCompletion(
          videoCompletionAtSeconds,
          'videoCompletionAtSeconds',
        );
        const { videoId } = parseYoutubeVideoInput(rawUrl);
        patch.youtubeVideoId = videoId;
        patch.youtubeUrl = rawUrl;
        patch.videoCompletionAtSeconds = seconds;
      }
    } else if (hasCompletion) {
      const existing = await this.lessonService.getLessonById(id);
      if (!existing) throw new NotFoundException('Lesson not found');
      if (!existing.youtubeVideoId) {
        throw new BadRequestException(
          'Cannot change videoCompletionAtSeconds without a YouTube video on this lesson',
        );
      }
      if (videoCompletionAtSeconds === null) {
        if (existing.youtubeVideoId?.trim()) {
          throw new BadRequestException(
            'Cannot clear videoCompletionAtSeconds while a YouTube video is set; remove the video (youtubeUrl: null) first',
          );
        }
        patch.videoCompletionAtSeconds = null;
      } else {
        patch.videoCompletionAtSeconds = parseNonNegativeIntCompletion(
          videoCompletionAtSeconds,
          'videoCompletionAtSeconds',
        );
      }
    }

    return this.lessonService.updateLesson(id, patch);
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  deleteLesson(@Args('id') id: string) {
    return this.lessonService.deleteLesson(id);
  }
}
