import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CertificateResolver } from './certificate.resolver';
import { CourseCertificateService } from './course-certificate.service';

@Module({
  imports: [AuthModule],
  providers: [CourseCertificateService, CertificateResolver],
  exports: [CourseCertificateService],
})
export class CertificateModule {}
