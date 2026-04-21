import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { ApolloServerPluginInlineTrace } from '@apollo/server/plugin/inlineTrace';
import GraphQLJSON from 'graphql-type-json';
import { generalConfig } from './config/general.config';
import { microservicesConfig } from './config/microservices.config';
import { MicroservicesModule } from './shared/microservices.module';
import { AgentModule } from './agent/agent.module';
import { AgentStoreModule } from './agentstore/agentstore.module';
import r2Config from './elearning/config/r2.config';
import { createGraphqlLoaders } from './elearning/graphql/create-loaders';
import './elearning/graphql/register-enums';
import { AuthModule } from './elearning/auth/auth.module';
import { UsersModule } from './elearning/users/users.module';
import { MeModule } from './elearning/me/me.module';
import { StorageModule } from './elearning/storage/storage.module';
import { CourseModule } from './elearning/course/course.module';
import { ModuleModule } from './elearning/module/module.module';
import { LessonModule } from './elearning/lesson/lesson.module';
import { ProgressModule } from './elearning/progress/progress.module';
import { QuizModule } from './elearning/quiz/quiz.module';
import { CertificateModule } from './elearning/certificate/certificate.module';
import { PrismaModule } from './elearning/prisma/prisma.module';
import { PrismaService } from './elearning/prisma/prisma.service';
import { GraphQLUploadScalar } from './elearning/graphql/upload.scalar';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [generalConfig, microservicesConfig, r2Config],
      isGlobal: true,
      cache: true,
    }),
    PrismaModule,
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      imports: [PrismaModule],
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) => ({
        autoSchemaFile: 'src/schema.gql',
        playground: true,
        introspection: true,
        context: ({ req, res }) => ({
          headers: req.headers,
          req,
          res,
          loaders: createGraphqlLoaders(prisma),
        }),
        resolvers: { Upload: GraphQLUploadScalar, JSON: GraphQLJSON },
        plugins: [ApolloServerPluginInlineTrace()],
      }),
    }),
    MicroservicesModule,
    AgentModule,
    AgentStoreModule,
    AuthModule,
    UsersModule,
    MeModule,
    StorageModule,
    CourseModule,
    ModuleModule,
    LessonModule,
    ProgressModule,
    QuizModule,
    CertificateModule,
  ],
})
export class AppModule {}
