import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class AgentService {
  constructor(
    @Inject('FINANCE_SERVICE') private readonly financeService: ClientProxy,
    @Inject('MODEL_SERVICE') private readonly modelService: ClientProxy,
    @Inject('EDUCATION_SERVICE') private readonly educationService: ClientProxy,
    @Inject('HR_SERVICE') private readonly hrService: ClientProxy,
    @Inject('HEALTHCARE_SERVICE') private readonly healthcareService: ClientProxy,
    @Inject('MARKETING_SERVICE') private readonly marketingService: ClientProxy,
    @Inject('REALESTATE_SERVICE') private readonly realestateService: ClientProxy,
    @Inject('SOFTWARE_SERVICE') private readonly softwareService: ClientProxy,
  ) {}

  async routeAgentRequest(
    agentType: string,
    message: string,
    agentId?: string,
    moduleId?: string,
    context?: any,
    apiKeys?: {
      mistralApiKey?: string;
      openaiApiKey?: string;
      anthropicApiKey?: string;
    },
    filePaths?: {
      knowledgeFilePath?: string;
      contextFilePath?: string;
    },
    modelConfig?: {
      modelId?: string;
      modelProvider?: string;
    },
  ) {
    const payload: any = { 
      message, 
      context,
      agentId,
      moduleId,
      publishedAt: new Date().toISOString(),
    };
    
    if (apiKeys) {
      payload.apiKeys = apiKeys;
    }
    
    if (filePaths) {
      console.log('📁 File paths received:', JSON.stringify(filePaths));
      payload.filePaths = filePaths;
    }
    
    if (modelConfig) {
      payload.modelConfig = modelConfig;
    }
    
    const client = this.getServiceClient(agentType);
    const response = await firstValueFrom(
      client.send('agent.chat', payload)
    );
    
    if (!response.success) {
      throw new Error(response.error || 'Agent request failed');
    }
    
    return response.data;
  }

  async listAllAgents() {
    const [financeResponse, modelResponse, educationResponse, hrResponse, healthcareResponse, marketingResponse, realestateResponse, softwareResponse] = await Promise.all([
      firstValueFrom(this.financeService.send('agent.list', {})),
      firstValueFrom(this.modelService.send('agent.list', {})),
      firstValueFrom(this.educationService.send('agent.list', {})),
      firstValueFrom(this.hrService.send('agent.list', {})),
      firstValueFrom(this.healthcareService.send('agent.list', {})),
      firstValueFrom(this.marketingService.send('agent.list', {})),
      firstValueFrom(this.realestateService.send('agent.list', {})),
      firstValueFrom(this.softwareService.send('agent.list', {})),
    ]);

    const mapAgents = (data: any[]) =>
      (data || []).map((agent: any) => ({
        id: agent.agentId || agent.id,
        name: agent.name || agent.agentName || '',
        description: agent.description || '',
        capabilities: Array.isArray(agent.capabilities)
          ? agent.capabilities
          : Object.keys(agent.capabilities || {}),
        module: agent.moduleName || agent.module,
        moduleId: agent.moduleId,
        agentType: agent.agentType,
        tools: agent.tools || [],
      }));

    const financeAgents = financeResponse.success ? mapAgents(financeResponse.data) : [];
    const modelAgents = modelResponse.success ? mapAgents(modelResponse.data) : [];
    const educationAgents = educationResponse.success ? mapAgents(educationResponse.data) : [];
    const hrAgents = hrResponse.success ? mapAgents(hrResponse.data) : [];
    const healthcareAgents = healthcareResponse.success ? mapAgents(healthcareResponse.data) : [];
    const marketingAgents = marketingResponse.success ? mapAgents(marketingResponse.data) : [];
    const realestateAgents = realestateResponse.success ? mapAgents(realestateResponse.data) : [];
    const softwareAgents = softwareResponse.success ? mapAgents(softwareResponse.data) : [];

    return {
      finance: financeAgents,
      model: modelAgents,
      education: educationAgents,
      hr: hrAgents,
      healthcare: healthcareAgents,
      marketing: marketingAgents,
      realestate: realestateAgents,
      software: softwareAgents,
    };
  }

  async listAgents(agentType: string, moduleId?: string) {
    const client = this.getServiceClient(agentType);
    const response = await firstValueFrom(
      client.send('agent.list', { moduleId })
    );
    
    if (!response.success) {
      throw new Error(response.error || 'Failed to list agents');
    }
    
    return (response.data || []).map((agent: any) => ({
      id: agent.agentId || agent.id,
      name: agent.name || agent.agentName || '',
      description: agent.description || '',
      capabilities: Array.isArray(agent.capabilities)
        ? agent.capabilities
        : Object.keys(agent.capabilities || {}),
      module: agent.moduleName || agent.module,
      moduleId: agent.moduleId,
      agentType: agent.agentType,
      tools: agent.tools || [],
    }));
  }

  async listModules(agentType: string) {
    const client = this.getServiceClient(agentType);
    const response = await firstValueFrom(
      client.send('module.list', {})
    );
    
    if (!response.success) {
      throw new Error(response.error || 'Failed to list modules');
    }
    
    return response.data;
  }

  async ping(agentType: string) {
    const client = this.getServiceClient(agentType);
    const response = await firstValueFrom(
      client.send('ping', { timestamp: new Date().toISOString() })
    );
    
    return response;
  }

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
        throw new Error(`Unknown agent type: ${agentType}`);
    }
  }
}
