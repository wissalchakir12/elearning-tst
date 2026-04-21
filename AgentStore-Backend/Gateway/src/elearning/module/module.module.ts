import { Module } from '@nestjs/common';
import { CourseModulesResolver } from './course-modules.resolver';
import { ModuleService } from './module.service';

@Module({
  providers: [ModuleService, CourseModulesResolver],
  exports: [ModuleService],
})
export class ModuleModule {}
