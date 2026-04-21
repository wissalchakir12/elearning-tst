import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import type { Request } from 'express';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

function getHttpOrGqlRequest(context: ExecutionContext): Request {
  const gql = GqlExecutionContext.create(context);
  const ctx = gql.getContext<{ req?: Request }>();
  if (ctx?.req) return ctx.req;
  return context.switchToHttp().getRequest<Request>();
}

@Injectable()
export class ActiveAccountGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = getHttpOrGqlRequest(context);
    const u = req.session?.user;
    if (!u || u.role !== Role.LEARNER) return true;

    const row = await this.prisma.user.findUnique({
      where: { id: u.id },
      select: { active: true },
    });
    if (!row?.active) {
      throw new UnauthorizedException('Account is disabled');
    }
    return true;
  }
}
