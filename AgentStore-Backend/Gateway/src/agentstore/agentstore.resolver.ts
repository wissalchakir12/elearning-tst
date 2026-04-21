import { Resolver, Query, Args } from '@nestjs/graphql';
import { AgentStoreService } from './agentstore.service';
import {
  AgentStoreData,
  AgentStoreStats,
  AgentStoreAgent,
  AgentStoreCategory,
} from './agentstore.types';

@Resolver()
export class AgentStoreResolver {
  constructor(private readonly agentStoreService: AgentStoreService) {}

  @Query(() => AgentStoreData, {
    name: 'agentStore',
    description: 'Get all agent store data with live agents from microservices',
  })
  async getAgentStore(): Promise<AgentStoreData> {
    return this.agentStoreService.getAgentStoreData();
  }

  @Query(() => AgentStoreStats, {
    name: 'agentStoreStats',
    description: 'Get agent store statistics',
  })
  async getAgentStoreStats(): Promise<AgentStoreStats> {
    return this.agentStoreService.getAgentStoreStats();
  }

  @Query(() => [AgentStoreAgent], {
    name: 'agentsByCategory',
    description: 'Get agents filtered by category',
  })
  async getAgentsByCategory(
    @Args('categoryId', { type: () => String }) categoryId: string,
  ): Promise<AgentStoreAgent[]> {
    return this.agentStoreService.getAgentsByCategory(categoryId);
  }

  @Query(() => [AgentStoreAgent], {
    name: 'agentsByModule',
    description: 'Get agents filtered by module',
  })
  async getAgentsByModule(
    @Args('moduleId', { type: () => String }) moduleId: string,
  ): Promise<AgentStoreAgent[]> {
    return this.agentStoreService.getAgentsByModule(moduleId);
  }

  @Query(() => AgentStoreAgent, {
    name: 'agentById',
    description: 'Get a specific agent by ID',
    nullable: true,
  })
  async getAgentById(
    @Args('agentId', { type: () => String }) agentId: string,
  ): Promise<AgentStoreAgent | undefined> {
    return this.agentStoreService.getAgentById(agentId);
  }

  @Query(() => AgentStoreAgent, {
    name: 'agentByName',
    description: 'Get a specific agent by name',
    nullable: true,
  })
  async getAgentByName(
    @Args('name', { type: () => String }) name: string,
  ): Promise<AgentStoreAgent | undefined> {
    return this.agentStoreService.getAgentByName(name);
  }

  @Query(() => [AgentStoreCategory], {
    name: 'agentStoreCategories',
    description: 'Get all available categories',
  })
  getAllCategories(): AgentStoreCategory[] {
    return this.agentStoreService.getAllCategories().map(cat => ({
      id: cat.id,
      name: cat.name,
      description: cat.description,
      agentTypes: cat.agentTypes,
      modules: [], // Will be populated by full query
    }));
  }
}
