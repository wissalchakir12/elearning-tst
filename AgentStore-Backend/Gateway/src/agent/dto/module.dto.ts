import { ObjectType, Field, InputType } from '@nestjs/graphql';

@ObjectType()
export class ModuleInfo {
  @Field()
  id: string;

  @Field()
  name: string;

  @Field({ nullable: true })
  agentCount?: number;

  @Field({ nullable: true })
  active?: boolean;
}

@InputType()
export class ListModulesInput {
  @Field({ nullable: true })
  agentType?: string;
}
