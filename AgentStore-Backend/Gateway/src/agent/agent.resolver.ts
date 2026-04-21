import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { AgentService } from './agent.service';
import { Agent, Module, AgentResponse, ChatInput, AgentsByType } from './dto/agent.dto';

@Resolver()
export class AgentResolver {
  constructor(private readonly agentService: AgentService) {}

  @Query(() => AgentsByType)
  async listAllAgents(): Promise<AgentsByType> {
    return await this.agentService.listAllAgents();
  }

  @Query(() => [Agent])
  async listAgents(
    @Args('agentType') agentType: string,
    @Args('moduleId', { nullable: true }) moduleId?: string,
  ): Promise<Agent[]> {
    return await this.agentService.listAgents(agentType, moduleId);
  }

  @Query(() => [Module])
  async listModules(
    @Args('agentType') agentType: string,
  ): Promise<Module[]> {
    return await this.agentService.listModules(agentType);
  }

  @Mutation(() => AgentResponse)
  async chatWithAgent(
    @Args('input') input: ChatInput,
  ): Promise<AgentResponse> {
    const parsedContext = input.context ? JSON.parse(input.context) : undefined;
    
    const apiKeys = {
      mistralApiKey: input.mistralApiKey,
      openaiApiKey: input.openaiApiKey,
      anthropicApiKey: input.anthropicApiKey,
    };
    
    const filePaths = {
      knowledgeFilePath: input.knowledgeFilePath,
      contextFilePath: input.contextFilePath,
    };
    
    const modelConfig = {
      modelId: input.modelId,
      modelProvider: input.modelProvider,
    };
    
    return await this.agentService.routeAgentRequest(
      input.agentType,
      input.message,
      input.agentId,
      input.moduleId,
      parsedContext,
      apiKeys,
      filePaths,
      modelConfig,
    );
  }

  @Query(() => String)
  async ping(
    @Args('agentType') agentType: string,
  ): Promise<string> {
    const response = await this.agentService.ping(agentType);
    return JSON.stringify(response);
  }
}
