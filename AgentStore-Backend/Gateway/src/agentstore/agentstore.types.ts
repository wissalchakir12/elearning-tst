import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class AgentModelInfo {
  @Field()
  provider: string;

  @Field()
  modelId: string;

  @Field()
  name: string;
}

@ObjectType()
export class AgentCapabilities {
  @Field()
  hasMemory: boolean;

  @Field()
  hasStorage: boolean;

  @Field()
  hasKnowledge: boolean;

  @Field()
  hasLearning: boolean;

  @Field()
  hasTools: boolean;

  @Field({ nullable: true })
  memoryType?: string;

  @Field({ nullable: true })
  storageType?: string;

  @Field({ nullable: true })
  knowledgeType?: string;

  @Field({ nullable: true })
  learningType?: string;

  @Field(() => AgentModelInfo, { nullable: true })
  modelInfo?: AgentModelInfo;
}

@ObjectType()
export class AgentStoreTool {
  @Field()
  name: string;

  @Field({ nullable: true })
  description?: string;

  @Field({ nullable: true })
  code?: string;

  @Field(() => String, { nullable: true })
  sampleData?: any; // JSON string of sample data
}

@ObjectType()
export class AgentStoreAgent {
  @Field()
  agentId: string;

  @Field()
  name: string;

  @Field()
  description: string;

  @Field()
  moduleId: string;

  @Field()
  moduleName: string;

  @Field({ nullable: true })
  instructions?: string;

  @Field(() => [AgentStoreTool], { nullable: true })
  tools?: AgentStoreTool[];

  @Field()
  agentType: string; // csrd, finance, softdev

  @Field()
  type: string; // 'agent' or 'team'

  @Field(() => [String], { nullable: true })
  teamMembers?: string[]; // Array of member agent IDs if this is a team

  @Field(() => String, { nullable: true })
  sampleData?: any; // JSON string of merged sample data from all tools

  @Field({ nullable: true })
  sampleQuery?: string; // Example query to demonstrate agent capabilities

  @Field(() => AgentCapabilities, { nullable: true })
  capabilities?: AgentCapabilities; // Agent capabilities metadata
}

@ObjectType()
export class AgentStoreModule {
  @Field()
  moduleId: string;

  @Field()
  name: string;

  @Field({ nullable: true })
  description?: string;

  @Field(() => [AgentStoreAgent])
  agents: AgentStoreAgent[];

  @Field()
  agentType: string; // csrd, finance, softdev
}

@ObjectType()
export class AgentStoreCategory {
  @Field()
  id: string;

  @Field()
  name: string;

  @Field()
  description: string;

  @Field(() => [String])
  agentTypes: string[];

  @Field(() => [AgentStoreModule])
  modules: AgentStoreModule[];
}

@ObjectType()
export class AgentStoreData {
  @Field(() => [AgentStoreCategory])
  categories: AgentStoreCategory[];
}

@ObjectType()
export class AgentStoreStats {
  @Field(() => Int)
  totalAgents: number;

  @Field(() => Int)
  totalCategories: number;

  @Field(() => Int)
  totalModules: number;
}
