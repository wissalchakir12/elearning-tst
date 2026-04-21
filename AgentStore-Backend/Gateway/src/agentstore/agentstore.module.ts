import { Module } from '@nestjs/common';
import { AgentStoreService } from './agentstore.service';
import { AgentStoreResolver } from './agentstore.resolver';
import { MicroservicesModule } from '../shared/microservices.module';

@Module({
  imports: [MicroservicesModule],
  providers: [AgentStoreService, AgentStoreResolver],
  exports: [AgentStoreService],
})
export class AgentStoreModule {}
