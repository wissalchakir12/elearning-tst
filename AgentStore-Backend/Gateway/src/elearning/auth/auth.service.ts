import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { compare } from 'bcryptjs';
import type { SessionUser } from './auth.types';
import { Role } from '@prisma/client';

function toSessionUser(row: {
  id: string;
  email: string;
  role: Role;
  sessionVersion: number;
}): SessionUser {
  return {
    id: row.id,
    email: row.email,
    role: row.role,
    sessionVersion: row.sessionVersion ?? 0,
  };
}

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async validateUser(email: string, password: string): Promise<SessionUser> {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const ok = await compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    if (!user.active) {
      throw new UnauthorizedException('Account is disabled');
    }

    return toSessionUser(user);
  }

  /** Returns null if the user no longer exists or is deactivated. */
  async refreshSessionUser(sessionUser: SessionUser): Promise<SessionUser | null> {
    const row = await this.prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: { id: true, email: true, role: true, active: true, sessionVersion: true },
    });
    if (!row || !row.active) return null;
    if ((row.sessionVersion ?? 0) !== (sessionUser.sessionVersion ?? 0)) {
      // All sessions were invalidated (logout everywhere / password change).
      return null;
    }
    return toSessionUser(row);
  }
}
