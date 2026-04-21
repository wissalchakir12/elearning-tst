import {
  fetchAgentStore,
  type RawAgent,
  type RawModule,
  type RawCategory,
  type AgentStoreData,
} from '@/lib/agentStoreApi';

const DEFAULT_IMAGE = "/agents/finance.png";

export interface AgentTool {
  name: string;
  description?: string;
  code: string;
  params: string[];
  sampleData?: string; // JSON string
}

export interface AgentCapabilities {
  hasMemory: boolean;
  hasStorage: boolean;
  hasKnowledge: boolean;
  hasLearning: boolean;
  hasTools: boolean;
  memoryType?: string | null;
  storageType?: string | null;
  knowledgeType?: string | null;
  learningType?: string | null;
  modelInfo?: {
    provider: string;
    modelId: string;
    name: string;
  } | null;
}

export interface Agent {
  id?: string; // Backend agentId (unique identifier, e.g. "accountant-accountant-agent-1")
  title: string;
  description?: string;
  tags?: string[];
  count: string; // Module name displayed
  href: string;
  live?: boolean; // Whether the agent is live or not
  image: {
    src: string;
    alt: string;
  };
  slug?: string;
  // Detailed fields
  instructions?: string;
  knowledge_base?: string | null;
  tools?: AgentTool[];
  sample_input?: any; // Sample input data for the agent (deprecated, use sampleData)
  sampleData?: string; // JSON string of merged sample data from all tools
  sampleQuery?: string; // Example query to demonstrate agent capabilities
  type?: string; // 'agent' or 'team'
  teamMembers?: string[]; // Array of member IDs if this is a team
  capabilities?: AgentCapabilities; // Agent capabilities metadata
  agentType?: string; // Backend agent type: 'finance', 'model', 'csrd', 'softdev'
  moduleId?: string; // Backend module ID
}

export interface AgentModule {
  id: string;
  title: string;
  description?: string;
  items: Agent[];
}

export interface AgentCategory {
  id: string;
  label: string;
  content: {
    title: string;
    subtitle?: string;
    description: string;
    modules: AgentModule[];
  };
}

// Types are now imported from agentStoreApi

// Helper function to create a URL-safe slug.
// When agentId is provided it is used as the base (guarantees uniqueness across
// modules that share the same agent name).
function createSlug(name: string, agentId?: string): string {
  const base = agentId || name.toLowerCase().replace(/\s+agent\s*$/i, '').replace(/\s+bot\s*$/i, '');
  return base
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')  // remove &, /, etc.
    .replace(/\s+/g, '-')      // spaces → dashes
    .replace(/__+/g, '_')      // collapse double underscores
    .replace(/--+/g, '-')      // collapse double dashes
    .replace(/[-_]+$/g, '');   // strip trailing separators
}

// Category definitions are now loaded from backend - no static definitions needed

// Fetch agent store data - now uses the API client
async function fetchAgentStoreData(): Promise<AgentStoreData> {
  return fetchAgentStore();
}

/**
 * Build agentsData from fetched backend data
 * Transforms raw backend data into frontend-friendly structure
 */
function buildAgentsData(agentStoreData: AgentStoreData): AgentCategory[] {
  console.log(`Building agents data from ${agentStoreData.categories.length} categories`);
  
  return agentStoreData.categories.map((rawCategory) => {
    console.log(`Processing category: ${rawCategory.name} with ${rawCategory.modules.length} modules`);
    
    const modules: AgentModule[] = rawCategory.modules
      .map((rawModule) => {
        console.log(`  Module: ${rawModule.name} with ${rawModule.agents.length} agents`);
        
        const agents: Agent[] = rawModule.agents.map((rawAgent) => {
          // Use agentId as slug base so agents with identical names in different
          // modules get unique URLs (e.g. product_design_life-product-monitoring-innovation)
          const slug = createSlug(rawAgent.name, rawAgent.agentId);
          
          return {
            id: rawAgent.agentId, // Unique backend agent ID (used for direct routing)
            title: rawAgent.name,
            description: rawAgent.description,
            tags: [rawCategory.name],
            count: rawModule.name,
            href: `/agents/${slug}`,
            live: true, // All agents from microservices are considered live
            image: {
              src: DEFAULT_IMAGE,
              alt: rawAgent.name
            },
            slug,
            instructions: rawAgent.instructions,
            tools: rawAgent.tools?.map(t => ({
              name: t.name,
              description: t.description || '',
              code: t.code || '',
              params: [],
              sampleData: t.sampleData || undefined
            })),
            sample_input: undefined, // Deprecated, use sampleData
            agentType: rawAgent.agentType, // Backend agent type
            moduleId: rawAgent.moduleId, // Backend module ID
            sampleData: rawAgent.sampleData || undefined, // Merged sample data from all tools
            sampleQuery: rawAgent.sampleQuery || undefined, // Example query
            type: rawAgent.type || 'agent', // 'agent' or 'team'
            teamMembers: rawAgent.teamMembers || undefined,
            capabilities: rawAgent.capabilities, // Agent capabilities metadata
          };
        });

        return {
          id: rawModule.moduleId,
          title: rawModule.name,
          description: rawModule.description || `${rawModule.name} agents and automation tools`,
          items: agents.sort((a, b) => a.title.localeCompare(b.title))
        };
      })
      .sort((a, b) => a.title.localeCompare(b.title));

    return {
      id: rawCategory.id,
      label: rawCategory.name,
      content: {
        title: `${rawCategory.name} Agents`,
        subtitle: `Specialized AI agents for ${rawCategory.name.toLowerCase()}`,
        description: rawCategory.description,
        modules: modules
      }
    };
  });
}

// Initialize agentsData (will be populated on first access)
export let agentsData: AgentCategory[] = [];

// Async function to get agents data (always fetches fresh data from backend)
export async function getAgentsData(): Promise<AgentCategory[]> {
  const agentStoreData = await fetchAgentStoreData();
  const freshData = buildAgentsData(agentStoreData);
  agentsData = freshData;
  return freshData;
}

// Helper function to get agent details by slug
export const getAgentBySlug = async (slug: string): Promise<Agent | undefined> => {
  const data = await getAgentsData();
  for (const category of data) {
    for (const module of category.content.modules) {
      const agent = module.items.find(item => item.slug === slug);
      if (agent) return agent;
    }
  }
  return undefined;
};

// Helper function to get all agents with their categories
export const getAllAgentsFlat = async (): Promise<Agent[]> => {
  const data = await getAgentsData();
  const allAgents: Agent[] = [];
  for (const category of data) {
    for (const module of category.content.modules) {
      allAgents.push(...module.items);
    }
  }
  return allAgents;
};

// Helper function to get all unique modules
export const getAllModules = async (): Promise<string[]> => {
  const data = await getAgentsData();
  const modules = new Set<string>();
  for (const category of data) {
    for (const module of category.content.modules) {
      modules.add(module.title);
    }
  }
  return Array.from(modules).sort();
};

// Helper function to get agents by module
export const getAgentsByModule = async (moduleName: string): Promise<Agent[]> => {
  const data = await getAgentsData();
  const agents: Agent[] = [];
  for (const category of data) {
    for (const module of category.content.modules) {
      if (module.title === moduleName) {
        agents.push(...module.items);
      }
    }
  }
  return agents;
};

// Stats
export const getAgentStats = async () => {
  const data = await getAgentsData();
  const allAgents = await getAllAgentsFlat();
  const allModules = await getAllModules();
  
  const totalAgents = allAgents.length;
  const totalCategories = data.length;
  const totalModules = allModules.length;
  const liveAgents = allAgents.filter(agent => agent.live).length;
  
  return {
    totalAgents,
    totalCategories,
    totalModules,
    liveAgents
  };
};
