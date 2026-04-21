import { BadRequestException } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import type { Request } from 'express';
import GraphQLJSON from 'graphql-type-json';
import { AuthService } from './auth.service';
import type { GraphqlContext } from '../graphql/graphql-context';

const REMEMBER_MAX_AGE_MS =
  Number(process.env.SESSION_REMEMBER_MAX_AGE_MS) > 0
    ? Number(process.env.SESSION_REMEMBER_MAX_AGE_MS)
    : 1000 * 60 * 60 * 24 * 30;

@Resolver()
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => GraphQLJSON)
  async login(
    @Context() ctx: GraphqlContext,
    @Args('email') emailRaw: string,
    @Args('password') password: string,
    @Args('rememberMe', { nullable: true, type: () => Boolean }) rememberMe?: boolean,
  ) {
    const email = emailRaw?.trim().toLowerCase();
    if (!email) throw new BadRequestException('email is required');
    if (!password) throw new BadRequestException('password is required');

    const remember = rememberMe !== false;
    const req = ctx.req as Request;
    const user = await this.authService.validateUser(email, password);
    req.session.user = user;

    if (remember) {
      req.session.cookie.maxAge = REMEMBER_MAX_AGE_MS;
    } else {
      req.session.cookie.maxAge = undefined;
    }

    return { ok: true, user };
  }

  @Mutation(() => GraphQLJSON)
  async logout(@Context() ctx: GraphqlContext) {
    const req = ctx.req as Request;
    await new Promise<void>((resolve, reject) => {
      req.session.destroy((err) => {
        if (err) return reject(err);
        resolve();
      });
    });
    return { ok: true };
  }

  @Query(() => GraphQLJSON)
  async me(@Context() ctx: GraphqlContext) {
    const req = ctx.req as Request;
    const sess = req.session.user ?? null;
    if (!sess) return { user: null };

    const user = await this.authService.refreshSessionUser(sess);
    if (!user) {
      await new Promise<void>((resolve, reject) => {
        req.session.destroy((err) => {
          if (err) return reject(err);
          resolve();
        });
      });
      return { user: null };
    }

    if (
      user.email !== sess.email ||
      user.role !== sess.role ||
      user.sessionVersion !== sess.sessionVersion
    ) {
      req.session.user = user;
    }

    return { user };
  }
}
