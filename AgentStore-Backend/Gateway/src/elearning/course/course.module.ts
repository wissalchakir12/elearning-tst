import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { StorageModule } from '../storage/storage.module';
import { CourseService } from './course.service';
import { CertificateModule } from '../certificate/certificate.module';
import { CourseResolver } from './course.resolver';
import { CourseAccessService } from './course-access.service';

@Module({
  imports: [AuthModule, StorageModule, CertificateModule],
  providers: [CourseService, CourseAccessService, CourseResolver],
  exports: [CourseService, CourseAccessService],
})
export class CourseModule {}
