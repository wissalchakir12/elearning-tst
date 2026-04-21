import { BadRequestException, UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import type { Request } from 'express';
import GraphQLJSON from 'graphql-type-json';
import { Role } from '@prisma/client';
import { ActiveAccountGuard } from '../auth/active-account.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { SessionAuthGuard } from '../auth/session-auth.guard';
import type { GraphqlContext } from '../graphql/graphql-context';
import { GraphQLUploadScalar } from '../graphql/upload.scalar';
import { uploadToMulterFile } from '../graphql/upload.util';
import { validateUserAvatarBuffer } from '../storage/user-avatar-upload';
import { MeService } from './me.service';

@Resolver()
export class MeResolver {
  constructor(private readonly me: MeService) {}

  @Query(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  myProfile(@Context() ctx: GraphqlContext) {
    const userId = ctx.req.session!.user!.id;
    return this.me.getProfileForUser(userId);
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  updateMyProfile(
    @Context() ctx: GraphqlContext,
    @Args('fullName', { nullable: true, type: () => String })
    fullName?: string | null,
  ) {
    const userId = ctx.req.session!.user!.id;
    return this.me.updateProfileForUser(userId, { fullName });
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  async uploadMyAvatar(
    @Context() ctx: GraphqlContext,
    @Args({ name: 'file', type: () => GraphQLUploadScalar }) file: Promise<unknown>,
  ) {
    const userId = ctx.req.session!.user!.id;
    const multerFile = await uploadToMulterFile(file as any);
    const { buffer, mimeType, sizeBytes } = validateUserAvatarBuffer(multerFile);
    return this.me.setAvatarForUser(userId, { buffer, mimeType, sizeBytes });
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  async logoutEverywhere(@Context() ctx: GraphqlContext) {
    const userId = ctx.req.session!.user!.id;
    const req = ctx.req as Request;
    await this.me.logoutEverywhere(userId);
    await new Promise<void>((resolve, reject) => {
      req.session.destroy((err) => (err ? reject(err) : resolve()));
    });
    return { ok: true };
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async changeMyPassword(
    @Context() ctx: GraphqlContext,
    @Args('currentPassword') currentPassword: string,
    @Args('newPassword') newPassword: string,
  ) {
    const userId = ctx.req.session!.user!.id;
    const req = ctx.req as Request;
    const cur = currentPassword ?? '';
    const next = newPassword ?? '';
    if (!cur || !next) {
      throw new BadRequestException('currentPassword and newPassword are required');
    }
    await this.me.changePasswordForAdmin(userId, {
      currentPassword: cur,
      newPassword: next,
    });
    await new Promise<void>((resolve, reject) => {
      req.session.destroy((err) => (err ? reject(err) : resolve()));
    });
    return { ok: true };
  }

  @Query(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  myDashboard(@Context() ctx: GraphqlContext) {
    const userId = ctx.req.session!.user!.id;
    return this.me.getDashboardForUser(userId);
  }

  @Query(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  myRecommendations(@Context() ctx: GraphqlContext) {
    const userId = ctx.req.session!.user!.id;
    return this.me.getRecommendationsForUser(userId);
  }

  @Query(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, ActiveAccountGuard)
  myCourseBookmarks(@Context() ctx: GraphqlContext) {
    const userId = ctx.req.session!.user!.id;
    return this.me.getCourseBookmarksForUser(userId);
  }
}
