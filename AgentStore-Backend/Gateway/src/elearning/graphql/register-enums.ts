import { registerEnumType } from '@nestjs/graphql';
import { CourseLevel } from '@prisma/client';

registerEnumType(CourseLevel, { name: 'CourseLevel' });
