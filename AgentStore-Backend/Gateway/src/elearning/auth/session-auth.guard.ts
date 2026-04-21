import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import type { Request } from 'express';

function getHttpOrGqlRequest(context: ExecutionContext): Request {
  const gql = GqlExecutionContext.create(context);
  const ctx = gql.getContext<{ req?: Request }>();
  if (ctx?.req) return ctx.req;
  return context.switchToHttp().getRequest<Request>();
}

@Injectable()
export class SessionAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = getHttpOrGqlRequest(context);
    if (!req.session?.user) {
      throw new UnauthorizedException('Not authenticated');
    }
    return true;
  }
}

