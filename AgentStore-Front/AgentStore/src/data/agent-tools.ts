// Agent tools and configurations for the simulation interface
// Based on ALM-Playground structure

export interface AgentTool {
  name: string;
  params: string[];
  code: string;
  description?: string;
  sampleData?: string;
}

export interface AgentConfiguration {
  description: string;
  instructions: string;
  knowledge_base: string | null;
  name: string;
  tools: AgentTool[];
  sampleInput: Record<string, any>;
}

export const agentConfigurations: Record<string, AgentConfiguration> = {};

// Helper function to get agent configuration by slug
export function getAgentConfiguration(slug: string): AgentConfiguration | null {
  return agentConfigurations[slug] || null;
}

