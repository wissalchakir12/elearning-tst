import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CourseModule } from '../course/course.module';
import { ProgressModule } from '../progress/progress.module';
import { LessonPdfResolver } from './lesson-pdf.resolver';
import { LessonResourceResolver } from './lesson-resource.resolver';
import { LessonResolver } from './lesson.resolver';
import { LessonAccessService } from './lesson-access.service';
import { LessonPdfService } from './lesson-pdf.service';
import { LessonService } from './lesson.service';
import { LessonResourceService } from './lesson-resource.service';

@Module({
  imports: [AuthModule, CourseModule, ProgressModule],
  providers: [
    LessonService,
    LessonPdfService,
    LessonResourceService,
    LessonAccessService,
    LessonResolver,
    LessonPdfResolver,
    LessonResourceResolver,
  ],
  exports: [
    LessonService,
    LessonPdfService,
    LessonResourceService,
    LessonAccessService,
  ],
})
export class LessonModule {}
