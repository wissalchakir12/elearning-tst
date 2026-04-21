import { Field, ObjectType, InputType } from '@nestjs/graphql';

@ObjectType()
export class Agent {
  @Field()
  id: string;

  @Field()
  name: string;

  @Field()
  description: string;

  @Field(() => [String])
  capabilities: string[];

  @Field({ nullable: true })
  module?: string;

  @Field({ nullable: true })
  moduleId?: string;

  @Field({ nullable: true })
  agentType?: string;

  @Field(() => [String], { nullable: true })
  tools?: string[];
}

@ObjectType()
export class Module {
  @Field()
  id: string;

  @Field()
  name: string;

  @Field()
  agentCount: number;
}

@ObjectType()
export class AgentResponse {
  @Field()
  agentId: string;

  @Field()
  agentName: string;

  @Field({ nullable: true })
  module?: string;

  @Field()
  response: string;

  @Field()
  timestamp: string;

  @Field({ nullable: true })
  context?: string;
}

@InputType()
export class ChatInput {
  @Field()
  agentType: string;

  @Field()
  message: string;

  @Field({ nullable: true })
  agentId?: string;

  @Field({ nullable: true })
  moduleId?: string;

  @Field({ nullable: true })
  context?: string;

  @Field({ nullable: true })
  mistralApiKey?: string;

  @Field({ nullable: true })
  openaiApiKey?: string;

  @Field({ nullable: true })
  anthropicApiKey?: string;

  @Field({ nullable: true })
  apiKey?: string; // Generic API key field

  @Field({ nullable: true })
  modelId?: string; // Selected model (e.g., 'mistral-large-latest', 'gpt-4', 'claude-3-5-sonnet')

  @Field({ nullable: true })
  modelProvider?: string; // Model provider (e.g., 'mistral', 'openai', 'anthropic')

  @Field({ nullable: true })
  knowledgeFilePath?: string;

  @Field({ nullable: true })
  contextFilePath?: string;
}

@ObjectType()
export class AgentsByType {
  @Field(() => [Agent], { nullable: true })
  csrd?: Agent[];

  @Field(() => [Agent], { nullable: true })
  finance?: Agent[];

  @Field(() => [Agent], { nullable: true })
  softdev?: Agent[];

  @Field(() => [Agent], { nullable: true })
  model?: Agent[];

  @Field(() => [Agent], { nullable: true })
  education?: Agent[];

  @Field(() => [Agent], { nullable: true })
  hr?: Agent[];

  @Field(() => [Agent], { nullable: true })
  healthcare?: Agent[];

  @Field(() => [Agent], { nullable: true })
  marketing?: Agent[];

  @Field(() => [Agent], { nullable: true })
  realestate?: Agent[];
}
