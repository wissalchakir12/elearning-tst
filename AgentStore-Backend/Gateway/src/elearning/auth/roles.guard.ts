import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import type { Request } from 'express';
import type { Role } from '@prisma/client';
import { ROLES_KEY } from './roles.decorator';

function getHttpOrGqlRequest(context: ExecutionContext): Request {
  const gql = GqlExecutionContext.create(context);
  const ctx = gql.getContext<{ req?: Request }>();
  if (ctx?.req) return ctx.req;
  return context.switchToHttp().getRequest<Request>();
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles =
      this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? [];

    // If no roles metadata set, allow (use SessionAuthGuard separately if needed).
    if (requiredRoles.length === 0) return true;

    const req = getHttpOrGqlRequest(context);
    const user = req.session?.user;
    if (!user) throw new UnauthorizedException('Not authenticated');

    if (!requiredRoles.includes(user.role)) {
      throw new ForbiddenException('Forbidden');
    }
    return true;
  }
}

