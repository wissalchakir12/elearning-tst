import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ProgressModule } from '../progress/progress.module';
import { QuizResolver } from './quiz.resolver';
import { QuizService } from './quiz.service';

@Module({
  imports: [AuthModule, ProgressModule],
  providers: [QuizService, QuizResolver],
  exports: [QuizService],
})
export class QuizModule {}
