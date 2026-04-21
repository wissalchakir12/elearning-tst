'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import AgentSidebar from '@/components/layout/AgentSidebar';
import { getAgentConfiguration } from '@/data/agent-tools';
import JsonFormGenerator from '@/lib/json-form-generator';
import type { Agent, AgentCategory } from '@/data/agents';

// Simple Python syntax highlighter
function highlightPython(code: string, forDisplay: boolean = false): string {
  const keywords = ['def', 'return', 'for', 'in', 'if', 'import', 'from', 'class', 'try', 'except', 'with', 'as', 'while', 'break', 'continue', 'pass', 'raise', 'yield', 'lambda', 'and', 'or', 'not', 'is', 'None', 'True', 'False'];
  const builtins = ['pd', 'DataFrame', 'range', 'len', 'sum', 'str', 'int', 'float', 'list', 'dict', 'set', 'tuple', 'print'];
  
  let highlighted = code
    // Escape HTML if for display
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Comments
    .replace(/(#.*$)/gm, '<span style="color: #6b7280;">$1</span>')
    // Strings
    .replace(/(['"])(.*?)\1/g, '<span style="color: #10b981;">$1$2$1</span>')
    // Keywords
    .replace(new RegExp(`\\b(${keywords.join('|')})\\b`, 'g'), '<span style="color: #f59e0b;">$1</span>')
    // Built-ins and types
    .replace(new RegExp(`\\b(${builtins.join('|')})\\b`, 'g'), '<span style="color: #3b82f6;">$1</span>')
    // Function names
    .replace(/\b([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/g, '<span style="color: #8b5cf6;">$1</span>(')
    // Numbers
    .replace(/\b(\d+\.?\d*)\b/g, '<span style="color: #ec4899;">$1</span>');
  
  return highlighted;
}


interface SimulateClientProps {
  agent: Agent;
  slug: string;
  agentsData: AgentCategory[];
}

export default function SimulateClient({ agent, slug, agentsData }: SimulateClientProps) {
  // Get agent configuration from centralized data (fallback)
  const fallbackAgentData = getAgentConfiguration(slug);
  
  // Use agent data from props if available, otherwise use fallback
  const agentInstructions = agent.instructions || fallbackAgentData?.instructions || '';
  const agentTools = agent.tools || fallbackAgentData?.tools || [];
  const agentKnowledgeBase = agent.knowledge_base || fallbackAgentData?.knowledge_base || null;
  
  // Generate sample input from tools if available
  const generateSampleInput = () => {
    // Priority 1: Use agent's merged sampleData (from all tools)
    if (agent.sampleData) {
      try {
        const parsed = JSON.parse(agent.sampleData);
        console.log(`✓ Using agent "${agent.title}" merged sampleData:`, Object.keys(parsed));
        return parsed;
      } catch (e) {
        console.error('Error parsing agent sampleData:', e);
      }
    }
    
    // Priority 2: Check if agent has legacy sample_input defined
    if (agent.sample_input) {
      console.log(`✓ Using agent "${agent.title}" legacy sample_input`);
      return agent.sample_input;
    }
    
    // Priority 3: Try to merge sampleData from individual tools (if agent.sampleData wasn't set)
    if (agentTools && agentTools.length > 0) {
      const mergedSample: any = {};
      agentTools.forEach(tool => {
        if (tool.sampleData) {
          try {
            const toolSample = JSON.parse(tool.sampleData);
            Object.assign(mergedSample, toolSample);
          } catch (e) {
            console.error(`Error parsing tool ${tool.name} sampleData:`, e);
          }
        }
      });
      if (Object.keys(mergedSample).length > 0) {
        console.log(`✓ Using merged tool sampleData for "${agent.title}":`, Object.keys(mergedSample));
        return mergedSample;
      }
    }
    
    // Priority 4: For agents without custom sample data, return empty object (no fallback)
    // This prevents agents from showing unrelated sample data
    console.log(`ℹ️ Agent "${agent.title}" has no custom sampleData - using empty form`);
    return {};
  };
  
  const initialSampleInput = generateSampleInput();
  
  const [isEditingInstructions, setIsEditingInstructions] = useState(false);
  const [instructions, setInstructions] = useState(agentInstructions);
  const [formData, setFormData] = useState(initialSampleInput);
  const [message, setMessage] = useState('');
  const [kbFile, setKbFile] = useState<File | null>(null);
  const [docFiles, setDocFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [showModelConfig, setShowModelConfig] = useState(false);
  const [timeoutWarning, setTimeoutWarning] = useState(false);
  
  // Model configuration state
  const [selectedProvider, setSelectedProvider] = useState<'mistral' | 'openai' | 'anthropic'>('openai');
  const [selectedModel, setSelectedModel] = useState<string>('gpt-5.4');
  const [mistralApiKey, setMistralApiKey] = useState<string>('');
  const [openaiApiKey, setOpenaiApiKey] = useState<string>('');
  const [anthropicApiKey, setAnthropicApiKey] = useState<string>('');
  const [configSaved, setConfigSaved] = useState(false);
  
  // GraphQL Backend URL
  const GRAPHQL_URL = process.env.NEXT_PUBLIC_GRAPHQL_URL || 'http://localhost:4000/graphql';
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
  
  // File input refs
  const kbFileInputRef = useRef<HTMLInputElement>(null);
  const docFilesInputRef = useRef<HTMLInputElement>(null);

  // Model options
  const modelOptions = {
    mistral: [
      { id: 'mistral-large-latest', name: 'Mistral Large (Latest)' },
      { id: 'mistral-large-2407', name: 'Mistral Large 2 (2407)' },
      { id: 'mistral-medium-latest', name: 'Mistral Medium' },
      { id: 'mistral-small-latest', name: 'Mistral Small' },
      { id: 'open-mistral-nemo', name: 'Mistral Nemo' },
      { id: 'open-mistral-7b', name: 'Open Mistral 7B' },
    ],
    openai: [
      { id: 'gpt-5.4', name: 'GPT-5.4' },
      { id: 'gpt-5.3-instant', name: 'GPT-5.3 Instant' },
      { id: 'gpt-5.2', name: 'GPT-5.2' },
      { id: 'gpt-4-turbo', name: 'GPT-4 Turbo' },
      { id: 'gpt-4', name: 'GPT-4' },
      { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo' },
    ],
    anthropic: [
      { id: 'claude-opus-4.6', name: 'Claude Opus 4.6' },
      { id: 'claude-sonnet-4.6', name: 'Claude Sonnet 4.6' },
      { id: 'claude-opus-4.5', name: 'Claude Opus 4.5' },
      { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet' },
      { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus' },
      { id: 'claude-3-sonnet-20240229', name: 'Claude 3 Sonnet' },
    ],
  };

  // Load configuration from localStorage on mount
  useEffect(() => {
    const savedProvider = localStorage.getItem('model_provider') as 'mistral' | 'openai' | 'anthropic';
    const savedModel = localStorage.getItem('model_id');
    const savedMistralKey = localStorage.getItem('mistral_api_key');
    const savedOpenaiKey = localStorage.getItem('openai_api_key');
    const savedAnthropicKey = localStorage.getItem('anthropic_api_key');
    
    if (savedProvider) setSelectedProvider(savedProvider);
    if (savedModel) setSelectedModel(savedModel);
    if (savedMistralKey) setMistralApiKey(savedMistralKey);
    if (savedOpenaiKey) setOpenaiApiKey(savedOpenaiKey);
    if (savedAnthropicKey) setAnthropicApiKey(savedAnthropicKey);
    
    // Check if any key is saved
    if (savedMistralKey || savedOpenaiKey || savedAnthropicKey) {
      setConfigSaved(true);
    }
  }, []);

  // Save configuration to localStorage
  const handleSaveConfig = () => {
    localStorage.setItem('model_provider', selectedProvider);
    localStorage.setItem('model_id', selectedModel);
    if (mistralApiKey.trim()) localStorage.setItem('mistral_api_key', mistralApiKey.trim());
    if (openaiApiKey.trim()) localStorage.setItem('openai_api_key', openaiApiKey.trim());
    if (anthropicApiKey.trim()) localStorage.setItem('anthropic_api_key', anthropicApiKey.trim());
    
    setConfigSaved(true);
    setTimeout(() => setConfigSaved(false), 3000);
  };

  // Clear all configuration
  const handleClearConfig = () => {
    localStorage.removeItem('model_provider');
    localStorage.removeItem('model_id');
    localStorage.removeItem('mistral_api_key');
    localStorage.removeItem('openai_api_key');
    localStorage.removeItem('anthropic_api_key');
    
    setSelectedProvider('openai');
    setSelectedModel('gpt-5.4');
    setMistralApiKey('');
    setOpenaiApiKey('');
    setAnthropicApiKey('');
    setConfigSaved(false);
  };

  // Get current API key based on selected provider
  const getCurrentApiKey = () => {
    switch (selectedProvider) {
      case 'mistral':
        return mistralApiKey;
      case 'openai':
        return openaiApiKey;
      case 'anthropic':
        return anthropicApiKey;
      default:
        return '';
    }
  };

  const handleFormDataChange = (newData: any) => {
    setFormData(newData);
  };

  const handleKbDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    if (files[0] && files[0].name.endsWith('.md')) {
      setKbFile(files[0]);
    }
  };

  const handleDocsDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    setDocFiles(prev => [...prev, ...files]);
  };

  // Handle file upload
  const uploadFile = async (file: File, agentType: string, fileType: 'knowledge' | 'document'): Promise<string | null> => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('agentType', agentType);
      formData.append('fileType', fileType);

      console.log(`📤 Uploading ${fileType} file to:`, `${API_URL}/upload`);

      const response = await fetch(`${API_URL}/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ File upload failed:', response.status, errorText);
        return null;
      }

      const data = await response.json();
      console.log('✅ Upload response:', data);
      return data.path;
    } catch (error) {
      console.error('❌ Error uploading file:', error);
      return null;
    }
  };

  const handleTest = async () => {
    setIsLoading(true);
    setResult(null);
    setTimeoutWarning(false);
    
    // Track execution start time
    const startTime = Date.now();
    
    try {
      // Validate API key for selected provider
      const currentApiKey = getCurrentApiKey();
      if (!currentApiKey || !currentApiKey.trim()) {
        setResult({
          success: false,
          error: `${selectedProvider.toUpperCase()} API key is required. Please configure your API key at the top of the page.`,
          execution_time_seconds: '0.00'
        });
        setIsLoading(false);
        return;
      }

      // Get input data from form
      const inputData = formData;

      // Use agent's routing info from backend (dynamic)
      const agentType = agent.agentType || 'model';
      const moduleId = agent.moduleId;
      // Use the agent's unique ID for direct routing to the individual agent (not the team)
      const agentId: string | undefined = agent.id;

      console.log('🔍 Agent routing info:', { agentType, moduleId, agentId, slug, agentName: agent.title });

      // Upload files if any
      let uploadedKbPath: string | null = null;
      let uploadedContextPath: string | null = null;

      if (kbFile) {
        console.log('📚 Uploading knowledge file:', kbFile.name);
        uploadedKbPath = await uploadFile(kbFile, agentType, 'knowledge');
        console.log('📚 Knowledge file uploaded to:', uploadedKbPath);
      }

      if (docFiles.length > 0) {
        console.log('📄 Uploading data files:', docFiles.map(f => f.name));
        
        // Upload all data files
        const uploadPromises = docFiles.map(file => uploadFile(file, agentType, 'document'));
        const uploadedPaths = await Promise.all(uploadPromises);
        
        // Filter out null values and join paths with commas
        const validPaths = uploadedPaths.filter(path => path !== null);
        if (validPaths.length > 0) {
          uploadedContextPath = validPaths.join(',');
          console.log('📄 Data files uploaded to:', uploadedContextPath);
        }
      }

      // Show warning after 15 seconds
      const warningTimeout = setTimeout(() => {
        setTimeoutWarning(true);
      }, 15000);

      // Abort controller for timeout (5 minutes)
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 300000);
      
      // Create message from textarea or input data
      const agentMessage = message.trim() 
        ? message.trim()
        : (typeof inputData === 'string' 
            ? inputData 
            : `Please analyze this data: ${JSON.stringify(inputData, null, 2)}`);

      // Use uploaded file paths
      const knowledgeFilePath = uploadedKbPath || undefined;
      const contextFilePath = uploadedContextPath || undefined;

      // GraphQL mutation
      const mutation = `
        mutation ChatWithAgent($input: ChatInput!) {
          chatWithAgent(input: $input) {
            agentId
            agentName
            module
            response
            timestamp
            context
          }
        }
      `;

      const variables = {
        input: {
          agentType,
          message: agentMessage,
          ...(agentId ? { agentId } : {}),
          ...(moduleId ? { moduleId } : {}),
          mistralApiKey: mistralApiKey.trim() || undefined,
          openaiApiKey: openaiApiKey.trim() || undefined,
          anthropicApiKey: anthropicApiKey.trim() || undefined,
          modelId: selectedModel,
          modelProvider: selectedProvider,
          ...(knowledgeFilePath ? { knowledgeFilePath } : {}),
          ...(contextFilePath ? { contextFilePath } : {}),
          context: JSON.stringify({ inputData })
        }
      };
      
      console.log('🚀 Sending request to agent:', {
        agentType,
        moduleId,
        agentId,
        message: agentMessage,
        hasKnowledge: !!knowledgeFilePath,
        knowledgeFilePath,
        hasContext: !!contextFilePath,
        contextFilePath,
        modelProvider: selectedProvider,
        modelId: selectedModel
      });
      
      // Make GraphQL API call
      const response = await fetch(GRAPHQL_URL, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          query: mutation,
          variables
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      clearTimeout(warningTimeout);
      
      const data = await response.json();
      
      // Calculate total execution time (in seconds)
      const totalExecutionTime = ((Date.now() - startTime) / 1000).toFixed(2);
      
      if (data.errors) {
        setResult({
          success: false,
          error: data.errors[0]?.message || 'GraphQL error occurred',
          execution_time_seconds: totalExecutionTime
        });
      } else if (data.data?.chatWithAgent) {
        const result = data.data.chatWithAgent;
        
        // Check if the agent response contains error indicators
        const responseText = result.response || '';
        const isError = responseText.includes('API error occurred') ||
                       responseText.includes('Status 429') ||
                       responseText.includes('Status 401') ||
                       responseText.includes('Status 500') ||
                       responseText.includes('Error:') ||
                       responseText.includes('Exception:') ||
                       responseText.includes('service_tier_capacity_exceeded') ||
                       responseText.includes('rate_limit_exceeded') ||
                       responseText.includes('authentication_error');
        
        if (isError) {
          setResult({
            success: false,
            error: responseText,
            execution_time_seconds: totalExecutionTime
          });
        } else {
          setResult({
            success: true,
            agent_name: result.agentName,
            execution_time_seconds: totalExecutionTime,
            agent_response: result.response
          });
        }
      } else {
        setResult({
          success: false,
          error: 'No response from agent',
          execution_time_seconds: totalExecutionTime
        });
      }
    } catch (error: any) {
      // Calculate execution time even for errors
      const totalExecutionTime = ((Date.now() - startTime) / 1000).toFixed(2);
      
      if (error.name === 'AbortError') {
        setResult({
          success: false,
          error: 'Request timeout after 5 minutes. The agent is taking too long to process.',
          execution_time_seconds: '300.00'
        });
      } else if (error instanceof SyntaxError && error.message.includes('JSON')) {
        setResult({
          success: false,
          error: 'Invalid JSON input. Please check your input format.',
          execution_time_seconds: totalExecutionTime
        });
      } else {
        setResult({
          success: false,
          error: error.message || 'An error occurred while processing your request.',
          execution_time_seconds: totalExecutionTime
        });
      }
    } finally {
      setIsLoading(false);
      setTimeoutWarning(false);
    }
  };

  return (
    <div className="col-start-3 row-start-1 max-sm:col-span-full max-sm:col-start-1">
      <div className="grid max-lg:grid-cols-1 lg:grid-cols-[minmax(250px,288px)_1px_1fr] gap-0">
        {/* Sidebar - handles mobile button and desktop sidebar */}
        <AgentSidebar currentSlug={slug} agentsData={agentsData} />

        {/* Vertical Line */}
        <div className="border-x border-gray-950/5 max-lg:hidden"></div>

        {/* Main Content */}
        <div className="relative">
          {/* Header */}
          <div className="border-b border-gray-950/5 sticky top-14 bg-white z-10 px-6 py-6">
            <div className="flex items-center gap-3 mb-2">
              <Link
                href={`/agents/${slug}`}
                className="text-sm text-gray-600 hover:text-gray-950"
              >
                ← Back to Agent Details
              </Link>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl/10 font-medium tracking-tight text-gray-950">
                  {agent.title}
                </h1>
                <p className="text-sm/7 text-gray-600 mt-1">
                  {agent.description || fallbackAgentData?.description || 'No description available'}
                </p>
              </div>
              {agent.live && (
                <div className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                  LIVE
                </div>
              )}
            </div>
          </div>

          {/* Model Configuration Section - TOP OF PAGE */}
          <div className="border-b border-gray-950/5 bg-gradient-to-r from-blue-50 to-purple-50">
            <div className="px-6 py-4">
              <button
                onClick={() => setShowModelConfig(!showModelConfig)}
                className="w-full flex items-center justify-between text-left hover:opacity-80 transition-opacity"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg shadow-sm">
                    <svg className="w-5 h-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-950">
                      Model Configuration
                      {configSaved && (
                        <span className="ml-2 text-xs text-green-600 font-normal">✓ Saved</span>
                      )}
                    </h3>
                    <p className="text-xs text-gray-600 mt-0.5">
                      {selectedProvider.toUpperCase()} · {modelOptions[selectedProvider].find(m => m.id === selectedModel)?.name}
                      {getCurrentApiKey() ? ' · Key configured' : ' · No key configured'}
                    </p>
                  </div>
                </div>
                <svg 
                  className={`w-5 h-5 text-gray-400 transition-transform ${showModelConfig ? 'rotate-180' : ''}`} 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {showModelConfig && (
                <div className="mt-4 p-6 bg-white rounded-lg border border-gray-950/10 space-y-6">
                  {/* Provider Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-950 mb-3">
                      Model Provider
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      <button
                        onClick={() => {
                          setSelectedProvider('mistral');
                          setSelectedModel('mistral-large-latest');
                        }}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          selectedProvider === 'mistral'
                            ? 'border-purple-500 bg-purple-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="font-semibold text-sm text-gray-950">Mistral AI</div>
                        <div className="text-xs text-gray-600 mt-1">Fast & efficient</div>
                      </button>
                      <button
                        onClick={() => {
                          setSelectedProvider('openai');
                          setSelectedModel('gpt-5.4');
                        }}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          selectedProvider === 'openai'
                            ? 'border-purple-500 bg-purple-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="font-semibold text-sm text-gray-950">OpenAI</div>
                        <div className="text-xs text-gray-600 mt-1">GPT-5 & GPT-4 models</div>
                      </button>
                      <button
                        onClick={() => {
                          setSelectedProvider('anthropic');
                          setSelectedModel('claude-opus-4.6');
                        }}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          selectedProvider === 'anthropic'
                            ? 'border-purple-500 bg-purple-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="font-semibold text-sm text-gray-950">Anthropic</div>
                        <div className="text-xs text-gray-600 mt-1">Claude 4 & 3 models</div>
                      </button>
                    </div>
                  </div>

                  {/* Model Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-950 mb-2">
                      Select Model
                    </label>
                    <select
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      {modelOptions[selectedProvider].map((model) => (
                        <option key={model.id} value={model.id}>
                          {model.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* API Key - Only for Selected Provider */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-950 mb-2">
                      {selectedProvider === 'mistral' ? 'Mistral AI' :
                       selectedProvider === 'openai' ? 'OpenAI' :
                       'Anthropic'} API Key
                    </label>
                    <input
                      type="password"
                      value={
                        selectedProvider === 'mistral' ? mistralApiKey :
                        selectedProvider === 'openai' ? openaiApiKey :
                        anthropicApiKey
                      }
                      onChange={(e) => {
                        const value = e.target.value;
                        if (selectedProvider === 'mistral') setMistralApiKey(value);
                        else if (selectedProvider === 'openai') setOpenaiApiKey(value);
                        else setAnthropicApiKey(value);
                        setConfigSaved(false);
                      }}
                      placeholder={
                        selectedProvider === 'mistral' ? 'sk-...' :
                        selectedProvider === 'openai' ? 'sk-...' :
                        'sk-ant-...'
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                    <p className="text-xs text-gray-600 mt-2">
                      Get your API key:{' '}
                      <a 
                        href={
                          selectedProvider === 'mistral' ? 'https://console.mistral.ai/api-keys/' :
                          selectedProvider === 'openai' ? 'https://platform.openai.com/api-keys' :
                          'https://console.anthropic.com/settings/keys'
                        }
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-purple-600 hover:text-purple-800 underline font-medium"
                      >
                        {selectedProvider === 'mistral' ? 'Mistral Console' :
                         selectedProvider === 'openai' ? 'OpenAI Platform' :
                         'Anthropic Console'}
                      </a>
                    </p>
                  </div>

                  {/* Save/Clear Buttons */}
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={handleSaveConfig}
                      className="flex-1 px-4 py-2 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                      </svg>
                      Save Configuration
                    </button>
                    <button
                      onClick={handleClearConfig}
                      className="px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-100 transition-colors flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Clear All
                    </button>
                  </div>
                  
                  {configSaved && (
                    <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 px-4 py-2 rounded-lg">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Configuration saved successfully!
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="px-6 py-8 space-y-8">
            {/* Instructions Section */}
            <section className="border rounded-lg overflow-hidden">
              <div className="bg-gray-50 px-6 py-4 border-b flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <h3 className="text-base font-semibold text-gray-950">Instructions</h3>
                </div>
                <button
                  onClick={() => setIsEditingInstructions(!isEditingInstructions)}
                  className="text-sm px-3 py-1 rounded-md bg-gray-950 text-white hover:bg-gray-800 transition-colors flex items-center gap-1.5"
                >
                  {isEditingInstructions ? (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Save
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                      Edit
                    </>
                  )}
                </button>
              </div>
              <div className="p-6 bg-blue-50">
                {isEditingInstructions ? (
                  <textarea
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    rows={20}
                    className="w-full bg-transparent h-200 px-4 py-3 border border-gray-300 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-gray-950 focus:border-transparent resize-y"
                  />
                ) : (
                  <pre className="whitespace-pre-wrap text-sm text-gray-700 font-mono leading-relaxed">
                    {instructions}
                  </pre>
                )}
              </div>
            </section>

            {/* File Upload Sections */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Knowledge Base */}
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-6 py-3 border-b">
                  <div className="flex items-center gap-2 mb-0.5">
                    <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                    <h4 className="text-sm font-semibold text-gray-950">Knowledge Base (.md)</h4>
                  </div>
                  <p className="text-xs text-gray-600">Business reference guide</p>
                </div>
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleKbDrop}
                  className="p-6 bg-white"
                >
                  <div 
                    onClick={() => kbFileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-950 transition-colors cursor-pointer"
                  >
                    <svg className="w-12 h-12 mx-auto mb-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-sm font-medium text-gray-700 mb-1">
                      Drag & Drop or Click
                    </p>
                    <p className="text-xs text-gray-500">
                      .md, .txt, .pdf
                    </p>
                    <input
                      ref={kbFileInputRef}
                      type="file"
                      accept=".md,.txt,.pdf"
                      onChange={(e) => e.target.files && setKbFile(e.target.files[0])}
                      className="hidden"
                    />
                  </div>
                  {kbFile && (
                    <div className="mt-4 p-3 bg-gray-50 border border-gray-950/10 rounded-lg flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="text-sm font-medium text-gray-950">{kbFile.name}</span>
                      </div>
                      <button
                        onClick={() => setKbFile(null)}
                        className="text-gray-600 hover:text-gray-950 text-sm font-medium"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Data Files */}
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-6 py-3 border-b">
                  <div className="flex items-center gap-2 mb-0.5">
                    <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <h4 className="text-sm font-semibold text-gray-950">Data Files</h4>
                  </div>
                  <p className="text-xs text-gray-600">Upload data for analysis (CSV, JSON, Excel, PDF)
                  </p>
                </div>
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDocsDrop}
                  className="p-6 bg-white"
                >
                  <div 
                    onClick={() => docFilesInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-950 transition-colors cursor-pointer"
                  >
                    <svg className="w-12 h-12 mx-auto mb-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <p className="text-sm font-medium text-gray-700 mb-1">
                      Drag & Drop or Click
                    </p>
                    <p className="text-xs text-gray-500">
                      Multiple files: .json, .csv, .xlsx, .xls, .pdf, .docx, .pptx, .txt
                    </p>
                    <input
                      ref={docFilesInputRef}
                      type="file"
                      accept=".json,.csv,.xlsx,.xls,.pdf,.docx,.pptx,.txt"
                      multiple
                      onChange={(e) => e.target.files && setDocFiles(Array.from(e.target.files))}
                      className="hidden"
                    />
                  </div>
                  {docFiles.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <p className="text-xs text-gray-600 mb-2 font-medium">
                        {docFiles.length} file(s) selected:
                      </p>
                      {docFiles.map((file, idx) => (
                        <div
                          key={idx}
                          className="p-3 bg-gray-50 border border-gray-950/10 rounded-lg flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2">
                            <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            <span className="text-sm font-medium text-gray-950">{file.name}</span>
                          </div>
                          <button
                            onClick={() => setDocFiles(docFiles.filter((_, i) => i !== idx))}
                            className="text-gray-600 hover:text-gray-950 text-sm font-medium"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Knowledge Base Section */}
            {agentKnowledgeBase && (
              <section className="border rounded-lg overflow-hidden bg-blue-50">
                <div className="bg-blue-100 px-6 py-4 border-b border-blue-200">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                    <h3 className="text-base font-semibold text-gray-950">Knowledge Base</h3>
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-sm text-gray-700">
                    This agent uses a specialized knowledge base: <strong className="font-semibold text-gray-950">{agentKnowledgeBase}</strong>
                  </p>
                  <p className="mt-2 text-sm text-gray-600">
                    The knowledge base contains domain-specific rules, regulations, and best practices that guide the agent's decision-making process.
                  </p>
                </div>
              </section>
            )}

            {/* Tools Section */}
            {agentTools.length > 0 && (
              <section className="border rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-6 py-4 border-b">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <h3 className="text-base font-semibold text-gray-950">
                      Tools <span className="ml-2 text-xs px-2 py-1 bg-gray-950 text-white rounded-full">
                        {agentTools.length}
                      </span>
                    </h3>
                  </div>
                </div>
                <div className="p-6 bg-white space-y-4">
                  {agentTools.map((tool, idx) => (
                    <details key={idx} className="border rounded-lg overflow-hidden">
                      <summary className="px-4 py-3 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors list-none">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h4 className="font-semibold text-sm text-gray-950">{tool.name}</h4>
                            {tool.description && (
                              <p className="text-xs text-gray-600 mt-1">
                                {tool.description}
                              </p>
                            )}
                            {tool.params && tool.params.length > 0 && (
                              <p className="text-xs text-gray-500 mt-1">
                                <strong>Parameters:</strong> {tool.params.join(', ')}
                              </p>
                            )}
                          </div>
                          <svg className="w-5 h-5 text-gray-400 flex-shrink-0 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </summary>
                      {tool.code && tool.code.trim() && (
                        <div className="p-4 bg-gray-950">
                          <pre 
                            className="text-xs text-gray-300 overflow-x-auto font-mono leading-relaxed"
                            dangerouslySetInnerHTML={{ __html: highlightPython(tool.code) }}
                          />
                        </div>
                      )}
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* Test Agent Section */}
            <section className="border border-gray-950/10 rounded-lg overflow-hidden">
              <div className="bg-gray-50 px-6 py-4 border-b border-gray-950/10">
                <h3 className="text-base font-semibold text-gray-950">Test Agent</h3>
                <p className="text-xs text-gray-600 mt-1">
                  Configure model settings at the top, then test the agent below
                </p>
              </div>
              <div className="p-6 space-y-6">

                {/* Sample Query Example */}
                {agent.sampleQuery && (
                  <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-0.5">
                        <svg className="w-5 h-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-purple-900 mb-2">Example Query</h4>
                        <pre className="text-xs text-purple-800 whitespace-pre-wrap font-mono bg-white/50 p-3 rounded border border-purple-100 overflow-x-auto">
                          {agent.sampleQuery}
                        </pre>
                        <button
                          onClick={() => setMessage(agent.sampleQuery || '')}
                          className="mt-3 text-xs font-medium text-purple-600 hover:text-purple-700 flex items-center gap-1"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                          Use this example
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Message Input */}
                <div>
                  <label htmlFor="message" className="block text-sm font-semibold text-gray-950 mb-2">
                    Message
                  </label>
                  <p className="text-xs text-gray-600 mb-2">
                    Enter your question or instruction for the agent
                  </p>
                  <textarea
                    id="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={4}
                    placeholder={agent.sampleQuery ? "Try the example above or enter your own message..." : "e.g., What are the key risks in our current portfolio?"}
                    className="w-full rounded-md border border-gray-300 px-4 py-3 text-sm focus:border-[#35d399] focus:outline-none focus:ring-2 focus:ring-[#35d399]/20 resize-none"
                  />
                </div>

                {/* Input Form */}
                <div className="max-h-[600px] overflow-y-auto">
                  <JsonFormGenerator 
                    data={formData} 
                    onChange={handleFormDataChange}
                  />
                </div>

                {/* Run Button */}
                <button
                  onClick={handleTest}
                  disabled={isLoading}
                  className="w-full px-6 py-3 bg-gray-950 text-white rounded-md font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? 'Agent is analyzing...' : 'Run Agent Test'}
                </button>

                {/* Loading */}
                {isLoading && (
                  <div className="text-center py-8">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-950"></div>
                    <p className="text-sm text-gray-600 mt-3">
                      Agent is analyzing... This may take some time
                    </p>
                    {timeoutWarning && (
                      <p className="text-sm text-amber-600 mt-2">
                        ⏱️ This is taking longer than usual. Please wait...
                      </p>
                    )}
                  </div>
                )}

                {/* Results */}
                {result && !isLoading && (
                  <div className={`border-2 rounded-lg overflow-hidden ${
                    result.success ? 'border-green-500' : 'border-red-500'
                  }`}>
                    <div className={`px-6 py-4 border-b flex items-center justify-between ${
                      result.success 
                        ? 'bg-green-50 border-green-200' 
                        : 'bg-red-50 border-red-300'
                    }`}>
                      <h4 className={`text-base font-semibold ${
                        result.success ? 'text-green-700' : 'text-red-700'
                      }`}>
                        {result.success ? '✅ Analysis Complete' : '❌ Error'}
                      </h4>
                      <div className={`text-xs ${
                        result.success ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {result.success && <div>Agent: {result.agent_name}</div>}
                        <div>Duration: {result.execution_time_seconds}s</div>
                      </div>
                    </div>
                    <div className="p-6 bg-white max-h-[600px] overflow-y-auto">
                      {result.success ? (
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          className="prose prose-sm max-w-none"
                          components={{
                            h2: ({...props}) => <h2 className="text-xl font-bold text-gray-950 mt-8 mb-4" {...props} />,
                            h3: ({...props}) => <h3 className="text-lg font-semibold text-gray-950 mt-6 mb-3" {...props} />,
                            h4: ({...props}) => <h4 className="text-base font-semibold text-gray-950 mt-4 mb-2" {...props} />,
                            table: ({...props}) => <table className="w-full border-collapse border border-gray-300 my-4 text-sm" {...props} />,
                            thead: ({...props}) => <thead className="bg-gray-950 text-white" {...props} />,
                            th: ({...props}) => <th className="border border-gray-300 px-4 py-2 text-left font-semibold" {...props} />,
                            td: ({...props}) => <td className="border border-gray-300 px-4 py-2" {...props} />,
                            tr: ({...props}) => <tr className="hover:bg-gray-50" {...props} />,
                            ul: ({...props}) => <ul className="list-disc list-inside space-y-1 my-3 ml-6" {...props} />,
                            ol: ({...props}) => <ol className="list-decimal list-inside space-y-1 my-3 ml-6" {...props} />,
                            li: ({...props}) => <li className="text-sm text-gray-700" {...props} />,
                            p: ({...props}) => <p className="my-2 text-sm text-gray-700 leading-relaxed" {...props} />,
                            strong: ({...props}) => <strong className="font-semibold text-gray-950" {...props} />,
                            code: ({inline, ...props}: any) => 
                              inline ? 
                                <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono text-gray-950" {...props} /> :
                                <code className="text-xs font-mono" {...props} />,
                            pre: ({...props}) => <pre className="bg-gray-950 text-gray-300 p-4 rounded-lg overflow-x-auto my-4" {...props} />,
                            hr: ({...props}) => <hr className="my-6 border-t border-gray-300" {...props} />,
                          }}
                        >
                          {result.agent_response}
                        </ReactMarkdown>
                      ) : (
                        <pre className="bg-white p-4 border border-red-200 rounded text-sm text-red-700 whitespace-pre-wrap font-mono">
                          {result.error}
                        </pre>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
