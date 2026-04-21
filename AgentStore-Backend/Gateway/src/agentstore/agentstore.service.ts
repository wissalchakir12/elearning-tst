import { Injectable, Inject, OnModuleInit } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, timeout, catchError, of } from 'rxjs';
import * as fs from 'fs';
import * as path from 'path';

// With the threading fix in base_agent_service.py, agent.list is always fast.
// 15s is generous; 90s was only needed when chat blocked the queue.
const AGENT_LIST_TIMEOUT_MS = 15000;

// Keep cache for 24 hours — the agent list only changes on deployment (which
// restarts the gateway anyway). Short TTLs just cause unnecessary live calls.
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

// How long stale cache is still served while a background refresh runs.
// Ensures callers ALWAYS get an instant response.
const STALE_GRACE_MS = 30 * 60 * 1000; // serve stale for up to 30 min

const CACHE_FILE = path.join('/tmp', 'agentstore-cache.json');

import {
  AgentStoreData,
  AgentStoreStats,
  AgentStoreAgent,
  AgentStoreModule,
  AgentStoreCategory,
} from './agentstore.types';

interface CategoryConfig {
  id: string;
  name: string;
  description: string;
  agentTypes: string[];
}

interface CacheEntry { data: any[]; fetchedAt: number; }

@Injectable()
export class AgentStoreService implements OnModuleInit {
  private categories: CategoryConfig[] = [];
  private agentCache = new Map<string, CacheEntry>();
  private refreshing = new Set<string>(); // tracks in-progress background refreshes

  constructor(
    @Inject('FINANCE_SERVICE') private financeService: ClientProxy,
    @Inject('MODEL_SERVICE') private modelService: ClientProxy,
    @Inject('EDUCATION_SERVICE') private educationService: ClientProxy,
    @Inject('HR_SERVICE') private hrService: ClientProxy,
    @Inject('HEALTHCARE_SERVICE') private healthcareService: ClientProxy,
    @Inject('MARKETING_SERVICE') private marketingService: ClientProxy,
    @Inject('REALESTATE_SERVICE') private realestateService: ClientProxy,
    @Inject('SOFTWARE_SERVICE') private softwareService: ClientProxy,
  ) {
    this.loadCategories();
    this.loadCacheFromDisk();
  }

  onModuleInit() {
    // Warm up cache in background on startup so the first real request is instant.
    // Don't await — just fire and forget.
    this.warmUpCache();
  }

  private loadCategories(): void {
    const filePath = path.join(__dirname, '..', '..', 'agentstore.json');

    try {
      const fileContent = fs.readFileSync(filePath, 'utf-8');
      const data = JSON.parse(fileContent);
      this.categories = data.categories || [];
      console.log(`Successfully loaded ${this.categories.length} categories from agentstore.json`);
    } catch (error) {
      console.error('Failed to load agentstore.json:', error);
      this.categories = [];
    }
  }

  // ─── Disk persistence ────────────────────────────────────────────────────

  private loadCacheFromDisk(): void {
    try {
      if (fs.existsSync(CACHE_FILE)) {
        const raw = fs.readFileSync(CACHE_FILE, 'utf-8');
        const saved: Record<string, CacheEntry> = JSON.parse(raw);
        for (const [k, v] of Object.entries(saved)) {
          this.agentCache.set(k, v);
        }
        console.log(`[AgentStore] Loaded cache from disk (${Object.keys(saved).length} entries)`);
      }
    } catch (e) {
      console.warn('[AgentStore] Could not load cache from disk:', e?.message);
    }
  }

  private saveCacheToDisk(): void {
    try {
      const obj: Record<string, CacheEntry> = {};
      for (const [k, v] of this.agentCache.entries()) {
        obj[k] = v;
      }
      fs.writeFileSync(CACHE_FILE, JSON.stringify(obj), 'utf-8');
    } catch (e) {
      console.warn('[AgentStore] Could not save cache to disk:', e?.message);
    }
  }

  private async warmUpCache(): Promise<void> {
    const allTypes = [...new Set(this.categories.flatMap((c) => c.agentTypes))];
    console.log(`[AgentStore] Warming up cache for: ${allTypes.join(', ')}`);
    await Promise.all(allTypes.map((t) => this.refreshAgentCache(t)));
    console.log('[AgentStore] Cache warm-up complete');
  }

  // ─── Service lookup ───────────────────────────────────────────────────────

  private getServiceClient(agentType: string): ClientProxy {
    const type = agentType.toLowerCase();
    switch (type) {
      case 'finance':
        return this.financeService;
      case 'model':
        return this.modelService;
      case 'education':
        return this.educationService;
      case 'hr':
        return this.hrService;
      case 'healthcare':
        return this.healthcareService;
      case 'marketing':
        return this.marketingService;
      case 'realestate':
        return this.realestateService;
      case 'software':
        return this.softwareService;
      default:
        return this.financeService;
    }
  }

  /** Fetch live agent list from a service and update cache + disk. */
  private async refreshAgentCache(agentType: string): Promise<void> {
    if (this.refreshing.has(agentType)) return; // already in progress
    this.refreshing.add(agentType);
    try {
      const client = this.getServiceClient(agentType);
      const response = await firstValueFrom(
        client.send('agent.list', {}).pipe(
          timeout(AGENT_LIST_TIMEOUT_MS),
          catchError((err) => {
            console.warn(`[AgentStore] ${agentType} agent.list failed/timed out: ${err?.message || err}`);
            return of({ success: false, data: [] });
          }),
        ),
      );
      if (response.success && response.data?.length > 0) {
        this.agentCache.set(agentType, { data: response.data, fetchedAt: Date.now() });
        this.saveCacheToDisk();
      }
    } catch (err) {
      console.warn(`[AgentStore] ${agentType} refresh error:`, err?.message);
    } finally {
      this.refreshing.delete(agentType);
    }
  }

  /**
   * Stale-while-revalidate pattern:
   * - If cache is fresh  → return immediately (no live call)
   * - If cache is stale  → return stale data immediately + refresh in background
   * - If cache is empty  → fetch live and wait (first boot only)
   * This guarantees the gateway ALWAYS responds instantly once seeded,
   * and one slow/blocked agent can NEVER delay others.
   */
  private async fetchAgentsFromService(agentType: string): Promise<any[]> {
    const cached = this.agentCache.get(agentType);
    const now = Date.now();

    if (cached) {
      const age = now - cached.fetchedAt;
      if (age < CACHE_TTL_MS) {
        // Fresh — return immediately
        return cached.data;
      }
      if (age < CACHE_TTL_MS + STALE_GRACE_MS) {
        // Stale but within grace — serve immediately and refresh in background
        this.refreshAgentCache(agentType).catch(() => {});
        return cached.data;
      }
    }

    // No cache or too old — fetch live (first boot or very long outage)
    await this.refreshAgentCache(agentType);
    return this.agentCache.get(agentType)?.data ?? [];
  }

  async getAgentStoreData(): Promise<AgentStoreData> {
    // Fetch all categories in parallel; each category also fetches its agent types in parallel
    const categoriesWithData = await Promise.all(
      this.categories.map(async (category) => {
        const modulesMap = new Map<string, AgentStoreModule>();

        const agentResults = await Promise.all(
          category.agentTypes.map((agentType) =>
            this.fetchAgentsFromService(agentType).then((agents) => ({ agentType, agents })),
          ),
        );

        for (const { agentType, agents } of agentResults) {
          for (const agent of agents) {
            const moduleId = agent.moduleId || agent.module || 'default';
            const moduleName = agent.moduleName || agent.module || 'Default Module';

            if (!modulesMap.has(moduleId)) {
              modulesMap.set(moduleId, {
                moduleId,
                name: moduleName,
                description: agent.moduleDescription || `${moduleName} agents and automation tools`,
                agents: [],
                agentType,
              });
            }

            const module = modulesMap.get(moduleId);
            module.agents.push({
              agentId: agent.agentId || agent.id,
              name: agent.name || agent.agentName,
              description: agent.description || '',
              moduleId,
              moduleName,
              instructions: agent.instructions || null,
              tools: agent.tools || [],
              agentType,
              type: agent.type || 'agent',
              teamMembers: agent.teamMembers || null,
              sampleData: agent.sampleData || null,
              sampleQuery: agent.sampleQuery || null,
              capabilities: agent.capabilities || null,
            });
          }
        }

        return {
          id: category.id,
          name: category.name,
          description: category.description,
          agentTypes: category.agentTypes,
          modules: Array.from(modulesMap.values()),
        };
      }),
    );

    // Sort categories by number of agents (descending)
    categoriesWithData.sort((a, b) => {
      const countA = a.modules.reduce((sum, mod) => sum + mod.agents.length, 0);
      const countB = b.modules.reduce((sum, mod) => sum + mod.agents.length, 0);
      return countB - countA;
    });

    return { categories: categoriesWithData };
  }

  async getAgentStoreStats(): Promise<AgentStoreStats> {
    const data = await this.getAgentStoreData();
    
    let totalAgents = 0;
    let totalModules = 0;

    for (const category of data.categories) {
      totalModules += category.modules.length;
      for (const module of category.modules) {
        totalAgents += module.agents.length;
      }
    }

    return {
      totalAgents,
      totalCategories: data.categories.length,
      totalModules,
    };
  }

  async getAgentsByCategory(categoryId: string): Promise<AgentStoreAgent[]> {
    const data = await this.getAgentStoreData();
    const category = data.categories.find((c) => c.id === categoryId);
    
    if (!category) {
      return [];
    }

    const agents: AgentStoreAgent[] = [];
    for (const module of category.modules) {
      agents.push(...module.agents);
    }
    
    return agents;
  }

  async getAgentsByModule(moduleId: string): Promise<AgentStoreAgent[]> {
    const data = await this.getAgentStoreData();
    
    for (const category of data.categories) {
      const module = category.modules.find((m) => m.moduleId === moduleId);
      if (module) {
        return module.agents;
      }
    }
    
    return [];
  }

  async getAgentByName(name: string): Promise<AgentStoreAgent | undefined> {
    const data = await this.getAgentStoreData();
    
    for (const category of data.categories) {
      for (const module of category.modules) {
        const agent = module.agents.find(
          (a) => a.name.toLowerCase() === name.toLowerCase(),
        );
        if (agent) {
          return agent;
        }
      }
    }
    
    return undefined;
  }

  async getAgentById(agentId: string): Promise<AgentStoreAgent | undefined> {
    const data = await this.getAgentStoreData();
    
    for (const category of data.categories) {
      for (const module of category.modules) {
        const agent = module.agents.find((a) => a.agentId === agentId);
        if (agent) {
          return agent;
        }
      }
    }
    
    return undefined;
  }

  getAllCategories(): CategoryConfig[] {
    return this.categories;
  }
}
