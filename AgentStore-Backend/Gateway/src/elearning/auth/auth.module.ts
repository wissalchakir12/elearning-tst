import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthResolver } from './auth.resolver';
import { ActiveAccountGuard } from './active-account.guard';
import { SessionAuthGuard } from './session-auth.guard';
import { RolesGuard } from './roles.guard';

@Module({
  providers: [
    AuthService,
    AuthResolver,
    ActiveAccountGuard,
    SessionAuthGuard,
    RolesGuard,
  ],
  exports: [
    AuthService,
    ActiveAccountGuard,
    SessionAuthGuard,
    RolesGuard,
  ],
})
export class AuthModule {}
