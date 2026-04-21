/**
 * AgentStore API Client
 * Handles all communication with the backend GraphQL API
 */

// Use internal URL for server-side rendering (inside Docker network)
// Use public URL for client-side rendering (from browser)
const isServer = typeof window === 'undefined';
const GRAPHQL_URL = isServer 
  ? (process.env.INTERNAL_GRAPHQL_URL || 'http://gateway:4000/graphql')
  : (process.env.NEXT_PUBLIC_GRAPHQL_URL || 'http://localhost:4000/graphql');

export interface AgentTool {
  name: string;
  description?: string;
  code?: string;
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

export interface RawAgent {
  agentId: string;
  name: string;
  description: string;
  moduleId: string;
  moduleName: string;
  instructions?: string;
  tools?: AgentTool[];
  agentType: string;
  type: string; // 'agent' or 'team'
  teamMembers?: string[]; // Array of member IDs if this is a team
  sampleData?: string; // JSON string of merged sample data from all tools
  sampleQuery?: string; // Example query to demonstrate agent capabilities
  capabilities?: AgentCapabilities; // Agent capabilities metadata
}

export interface RawModule {
  moduleId: string;
  name: string;
  description?: string;
  agents: RawAgent[];
  agentType: string;
}

export interface RawCategory {
  id: string;
  name: string;
  description: string;
  agentTypes: string[];
  modules: RawModule[];
}

export interface AgentStoreData {
  categories: RawCategory[];
}

export interface AgentStoreStats {
  totalAgents: number;
  totalCategories: number;
  totalModules: number;
}

/**
 * Fetch all agent store data (categories → modules → agents)
 */
export async function fetchAgentStore(): Promise<AgentStoreData> {
  try {
    console.log('Fetching agent store data from:', GRAPHQL_URL);
    
    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout for build
    
    const response = await fetch(GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      cache: 'no-store',
      body: JSON.stringify({
        query: `
          query GetAgentStore {
            agentStore {
              categories {
                id
                name
                description
                agentTypes
                modules {
                  moduleId
                  name
                  description
                  agentType
                  agents {
                    agentId
                    name
                    description
                    moduleId
                    moduleName
                    instructions
                    tools {
                      name
                      description
                      code
                      sampleData
                    }
                    sampleData
                    sampleQuery
                    agentType
                    type
                    teamMembers
                    capabilities {
                      hasMemory
                      hasStorage
                      hasKnowledge
                      hasLearning
                      hasTools
                      memoryType
                      storageType
                      knowledgeType
                      learningType
                      modelInfo {
                        provider
                        modelId
                        name
                      }
                    }
                  }
                }
              }
            }
          }
        `,
      }),
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    if (result.errors) {
      console.error('GraphQL errors:', result.errors);
      throw new Error(`GraphQL error: ${result.errors[0]?.message || 'Unknown error'}`);
    }

    if (!result.data?.agentStore) {
      throw new Error('No agent store data returned from API');
    }

    console.log('Successfully fetched agent store data:', {
      categories: result.data.agentStore.categories.length,
      totalModules: result.data.agentStore.categories.reduce((sum: number, cat: RawCategory) => sum + cat.modules.length, 0),
      totalAgents: result.data.agentStore.categories.reduce((sum: number, cat: RawCategory) => 
        sum + cat.modules.reduce((modSum: number, mod: RawModule) => modSum + mod.agents.length, 0), 0
      ),
    });

    return result.data.agentStore;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      console.error('Request timeout - agent store took too long to respond');
    } else {
      console.error('Failed to fetch agent store data:', error);
    }
    
    // Return fallback empty data
    return {
      categories: [],
    };
  }
}

/**
 * Fetch agent store statistics
 */
export async function fetchAgentStoreStats(): Promise<AgentStoreStats> {
  try {
    const response = await fetch(GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: `
          query GetAgentStoreStats {
            agentStoreStats {
              totalAgents
              totalCategories
              totalModules
            }
          }
        `,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    if (result.errors) {
      throw new Error(`GraphQL error: ${result.errors[0]?.message}`);
    }

    return result.data.agentStoreStats;
  } catch (error) {
    console.error('Failed to fetch agent store stats:', error);
    return {
      totalAgents: 0,
      totalCategories: 0,
      totalModules: 0,
    };
  }
}

/**
 * Fetch agents by category ID
 */
export async function fetchAgentsByCategory(categoryId: string): Promise<RawAgent[]> {
  try {
    const response = await fetch(GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: `
          query GetAgentsByCategory($categoryId: String!) {
            agentsByCategory(categoryId: $categoryId) {
              agentId
              name
              description
              moduleId
              moduleName
              instructions
              tools {
                name
                description
              }
              agentType
            }
          }
        `,
        variables: { categoryId },
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    if (result.errors) {
      throw new Error(`GraphQL error: ${result.errors[0]?.message}`);
    }

    return result.data.agentsByCategory || [];
  } catch (error) {
    console.error(`Failed to fetch agents for category ${categoryId}:`, error);
    return [];
  }
}

/**
 * Fetch agents by module ID
 */
export async function fetchAgentsByModule(moduleId: string): Promise<RawAgent[]> {
  try {
    const response = await fetch(GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: `
          query GetAgentsByModule($moduleId: String!) {
            agentsByModule(moduleId: $moduleId) {
              agentId
              name
              description
              moduleId
              moduleName
              instructions
              tools {
                name
                description
              }
              agentType
            }
          }
        `,
        variables: { moduleId },
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    if (result.errors) {
      throw new Error(`GraphQL error: ${result.errors[0]?.message}`);
    }

    return result.data.agentsByModule || [];
  } catch (error) {
    console.error(`Failed to fetch agents for module ${moduleId}:`, error);
    return [];
  }
}

/**
 * Fetch a specific agent by ID
 */
export async function fetchAgentById(agentId: string): Promise<RawAgent | null> {
  try {
    const response = await fetch(GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: `
          query GetAgentById($agentId: String!) {
            agentById(agentId: $agentId) {
              agentId
              name
              description
              moduleId
              moduleName
              instructions
              tools {
                name
                description
              }
              agentType
            }
          }
        `,
        variables: { agentId },
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    if (result.errors) {
      throw new Error(`GraphQL error: ${result.errors[0]?.message}`);
    }

    return result.data.agentById || null;
  } catch (error) {
    console.error(`Failed to fetch agent ${agentId}:`, error);
    return null;
  }
}

/**
 * Fetch a specific agent by name
 */
export async function fetchAgentByName(name: string): Promise<RawAgent | null> {
  try {
    const response = await fetch(GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: `
          query GetAgentByName($name: String!) {
            agentByName(name: $name) {
              agentId
              name
              description
              moduleId
              moduleName
              instructions
              tools {
                name
                description
              }
              agentType
            }
          }
        `,
        variables: { name },
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    if (result.errors) {
      throw new Error(`GraphQL error: ${result.errors[0]?.message}`);
    }

    return result.data.agentByName || null;
  } catch (error) {
    console.error(`Failed to fetch agent by name ${name}:`, error);
    return null;
  }
}
