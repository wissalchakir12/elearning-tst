import { Module } from '@nestjs/common';
import { MicroservicesModule } from '../shared/microservices.module';
import { S3Module } from '../s3/s3.module';
import { AgentService } from './agent.service';
import { AgentResolver } from './agent.resolver';
import { AgentController } from './agent.controller';

@Module({
  imports: [MicroservicesModule, S3Module],
  controllers: [AgentController],
  providers: [AgentService, AgentResolver],
})
export class AgentModule {}
