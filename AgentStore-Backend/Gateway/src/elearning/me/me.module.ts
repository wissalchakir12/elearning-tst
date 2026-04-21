import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';
import { StorageModule } from '../storage/storage.module';
import { MeResolver } from './me.resolver';
import { MeService } from './me.service';

@Module({
  imports: [AuthModule, PrismaModule, StorageModule],
  providers: [MeService, MeResolver],
  exports: [MeService],
})
export class MeModule {}

