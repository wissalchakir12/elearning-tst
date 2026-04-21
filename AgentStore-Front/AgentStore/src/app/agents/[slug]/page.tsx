import { getAgentsData } from "@/data/agents";
import { notFound } from "next/navigation";
import AgentSidebar from "@/components/layout/AgentSidebar";
import SimpleHeroSection from "@/components/sections/SimpleHeroSection";
import { PricingSection2 } from "@/components/sections/PricingSection2";
import { PreviewSection } from "@/components/sections/PreviewSection";
import { FeaturesSection } from "@/components/sections/FeaturesSection";
import { GraphSection } from "@/components/sections/GraphSection";
import { TechnoSection } from "@/components/sections/TechnoSection";
import { TestimonialSection } from "@/components/sections/TestimonialSection";

// Force dynamic rendering - pages are generated on-demand
export const dynamic = 'force-dynamic';
export const dynamicParams = true;

// Simple Python syntax highlighter
function highlightPython(code: string): string {
  const keywords = ['def', 'return', 'for', 'in', 'if', 'import', 'from', 'class', 'try', 'except', 'with', 'as', 'while', 'break', 'continue', 'pass', 'raise', 'yield', 'lambda', 'and', 'or', 'not', 'is', 'None', 'True', 'False'];
  const builtins = ['pd', 'DataFrame', 'range', 'len', 'sum', 'str', 'int', 'float', 'list', 'dict', 'set', 'tuple', 'print', 'json', 'isinstance', 'Exception'];
  
  let highlighted = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/(#.*$)/gm, '<span style="color: #6b7280;">$1</span>')
    .replace(/(['"])(.*?)\1/g, '<span style="color: #10b981;">$1$2$1</span>')
    .replace(new RegExp(`\\b(${keywords.join('|')})\\b`, 'g'), '<span style="color: #f59e0b;">$1</span>')
    .replace(new RegExp(`\\b(${builtins.join('|')})\\b`, 'g'), '<span style="color: #3b82f6;">$1</span>')
    .replace(/\b([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/g, '<span style="color: #8b5cf6;">$1</span>(')
    .replace(/\b(\d+\.?\d*)\b/g, '<span style="color: #ec4899;">$1</span>');
  
  return highlighted;
}

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

// Static export mode - pre-generate all agent pages
export async function generateStaticParams() {
  const agentsData = await getAgentsData();
  const slugs: string[] = [];
  
  for (const category of agentsData) {
    for (const module of category.content.modules) {
      for (const agent of module.items) {
        slugs.push(agent.slug);
      }
    }
  }
  
  return slugs.map((slug) => ({ slug }));
}

export default async function AgentDetailPage({ params }: Props) {
  const { slug } = await params;
  
  // Fetch agents data from backend
  const agentsData = await getAgentsData();
  
  // Find the agent across all categories
  let foundAgent = null;
  let agentCategory = null;
  
  for (const category of agentsData) {
    for (const module of category.content.modules) {
      const agent = module.items.find((item) => 
        item.slug === slug
      );
      if (agent) {
        foundAgent = agent;
        agentCategory = category.label;
        break;
      }
    }
    if (foundAgent) break;
  }

  if (!foundAgent) {
    notFound();
  }

  const heroContent = {
    subtitle: {
      mobile: agentCategory || "AI Agent",
      desktop: agentCategory || "AI Agent"
    },
    heading: foundAgent.title,
    features: [
      {
        icon: (
          <svg className="size-8 flex-none stroke-current text-gray-400 dark:text-zinc-500" fill="none" viewBox="0 0 32 32">
            <circle cx="16" cy="16" r="12"  fill={foundAgent.live ? "#22c55e" : "gray"} strokeWidth="0"></circle>
           
          </svg>
        ),
        label: foundAgent.live ? "LIVE" : "Coming Soon"
      }
    ],
    description: foundAgent.description || "",
    cta: {
      primary: {
        label: "Test Agent",
        href: `/agents/${slug}/simulate`
      }
    }
  };

  // Parse instructions to extract structured information
  const parseInstructions = (instructions?: string) => {
    if (!instructions) return { steps: [], inputs: [], outputs: [], value: [] };
    
    const lines = instructions.split('\n').map(l => l.trim()).filter(l => l);
    const steps: string[] = [];
    const inputs: string[] = [];
    const outputs: string[] = [];
    
    let currentSection = '';
    lines.forEach(line => {
      if (line.startsWith('Step ')) {
        currentSection = 'step';
        steps.push(line);
      } else if (line.includes('Input:')) {
        currentSection = 'input';
        const content = line.replace(/^-\s*Input:\s*/i, '');
        if (content) inputs.push(content);
      } else if (line.includes('Output:') || line.includes('Returns:')) {
        currentSection = 'output';
        const content = line.replace(/^-\s*(Output|Returns):\s*/i, '');
        if (content) outputs.push(content);
      } else if (line.includes('Tool:') || line.includes('Action:')) {
        if (currentSection === 'step' && steps.length > 0) {
          steps[steps.length - 1] += '\n' + line;
        }
      } else if (line.startsWith('-') && currentSection) {
        const content = line.replace(/^-\s*/, '');
        if (currentSection === 'step' && steps.length > 0) {
          steps[steps.length - 1] += '\n' + content;
        }
      }
    });
    
    return { steps, inputs, outputs, value: [
      "Automated processing reduces manual effort and improves accuracy",
      "Consistent validation logic ensures compliance and audit readiness", 
      "Early detection of issues minimizes downstream risks and costs"
    ]};
  };

  const agentDetails = foundAgent.instructions 
    ? parseInstructions(foundAgent.instructions)
    : { 
        steps: ["This agent is being configured. Full details coming soon."],
        inputs: ["Input data will be specified based on your requirements"],
        outputs: ["Structured results and recommendations"],
        value: ["Automated analysis", "Reduced manual effort", "Improved accuracy"]
      };

  // Purpose features (not tools - tools have their own section)
  const features = [
    {
      title: "AI-Powered Intelligence",
      description: "Advanced AI capabilities for automated processing and analysis"
    },
    {
      title: "Enterprise Ready",
      description: "Built for production with security, scalability, and reliability"
    },
    {
      title: "Seamless Integration",
      description: "Easy to integrate with your existing systems and workflows"
    }
  ];

  const technologies = [
    { name: "AI/ML Engine", version: "GPT-4" },
    { name: "Document Processing", version: "OCR + NLP" },
    { name: "Integration", version: "REST API" },
    { name: "Security", version: "Enterprise-grade" }
  ];

  const testimonials = [

    {
      quote: "Our platform was used by our client to extract information from complex contracts with customers and suppliers, mapping it to their contract management KPIs. This enabled precise monitoring of operational performance.",
      author: {
        name: "Sarah Johnson",
        role: "VP of Operations",
        company: {
          name: "Major Energy Corporation",
          url: "#"
        },
        image: "https://tailwindui.com/plus-assets/img/testimonials/ben-barbersmith.jpg"
      }
    },
    {
      quote: "By using our platform as its core GenAI platform, our client was able to develop business applications powered by generative AI, such as CRM enhancement and non-financial reporting automation.",
      author: {
        name: "Michael Chen",
        role: "Head of Innovation",
        company: {
          name: "Global Investment Bank",
          url: "#"
        },
        image: "https://tailwindui.com/plus-assets/img/testimonials/alex-maccaw.jpg"
      }
    }
  ]

  const pricingData = {
    title: "Get in touch for a tailored pricing",
    description: "Contact us to discuss your specific needs and requirements and get a personalized plan.",
    subTitle: "Pricing",
    features: [
      {
        title: "Custom Deployment",
        color: "indigo" as const,
        description: "Tailored to your organization's specific workflows and requirements."
      },
      {
        title: "Enterprise Support",
        color: "sky" as const,
        description: "Dedicated support team and onboarding assistance."
      },
      {
        title: "Continuous Updates",
        color: "pink" as const,
        description: "Regular updates and improvements based on latest AI advancements."
      }
    ],
    plans: [
      {
        name: "Contact Us",
        description: "For enterprise deployments.",
        price: "Custom",
        features: [
          {
            title: "Tailored solutions",
            description: "Custom pricing based on your organization's size and usage requirements."
          }
        ],
        buttonText: "Contact Sales",
        buttonLink: "/contact",
        theme: "dark" as const
      }
    ]
  };

  return (
    <div className="col-start-3 row-start-1 max-sm:col-span-full max-sm:col-start-1">
      <div className="grid gap-0 bg-white dark:bg-zinc-950 max-lg:grid-cols-1 lg:grid-cols-[minmax(250px,288px)_1px_1fr]">
        {/* Sidebar - handles mobile button and desktop sidebar */}
        <AgentSidebar currentSlug={slug} agentsData={agentsData} />

        {/* Vertical Line */}
        <div className="border-x border-gray-950/5 dark:border-white/10 max-lg:hidden"></div>

        {/* Main Content */}
        <div className="relative dark:bg-zinc-950">
          <SimpleHeroSection {...heroContent} />

          <div className="mt-8 grid grid-cols-1 gap-y-16 lg:mt-12 lg:grid-cols-[1fr_2.5rem_3fr] lg:gap-y-24 xl:grid-cols-[1fr_2.5rem_2fr]">
            <div className="col-start-2 row-span-9 row-start-1 border-x border-gray-950/5 dark:border-white/10 max-lg:hidden"></div>
            
            {/* 1. Purpose (Features) */}
            <FeaturesSection 
              description={foundAgent.description || "Advanced AI-powered agent for automated processing and analysis"}
              features={features}
            />

            {/* 2. Agent Capabilities Section */}
            {foundAgent.capabilities && (Object.values(foundAgent.capabilities).some(v => v === true)) && (
              <section className="line-y col-span-full row-start-2 grid grid-cols-subgrid py-2">
                <h2 className="px-4 text-2xl/10 font-medium tracking-tight text-gray-950 dark:text-zinc-50 sm:px-2">Agent Capabilities</h2>
                <div className="col-start-3 px-4 max-lg:mt-2 sm:px-2">
                  <p className="mb-6 max-w-2xl text-sm/6 text-gray-600 dark:text-zinc-400">
                    This agent is equipped with the following advanced capabilities:
                  </p>
                  <div className="grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {foundAgent.capabilities.hasMemory && (
                      <div className="flex items-start gap-3 rounded-lg border border-gray-200 bg-white/50 p-4 dark:border-white/10 dark:bg-zinc-900/80">
                        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/50">
                          <svg className="h-4 w-4 text-blue-600 dark:text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">Memory</h3>
                          <p className="mt-1 text-xs text-gray-600 dark:text-zinc-400">Remembers facts across conversations</p>
                          {foundAgent.capabilities.memoryType && (
                            <p className="mt-1 font-mono text-xs text-gray-500 dark:text-zinc-500">{foundAgent.capabilities.memoryType}</p>
                          )}
                        </div>
                      </div>
                    )}

                    {foundAgent.capabilities.hasStorage && (
                      <div className="flex items-start gap-3 rounded-lg border border-gray-200 bg-white/50 p-4 dark:border-white/10 dark:bg-zinc-900/80">
                        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-green-50 dark:bg-emerald-950/40">
                          <svg className="h-4 w-4 text-green-600 dark:text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                          </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">Storage</h3>
                          <p className="mt-1 text-xs text-gray-600 dark:text-zinc-400">Persistent chat history</p>
                          {foundAgent.capabilities.storageType && (
                            <p className="mt-1 font-mono text-xs text-gray-500 dark:text-zinc-500">{foundAgent.capabilities.storageType}</p>
                          )}
                        </div>
                      </div>
                    )}

                    {foundAgent.capabilities.hasKnowledge && (
                      <div className="flex items-start gap-3 rounded-lg border border-gray-200 bg-white/50 p-4 dark:border-white/10 dark:bg-zinc-900/80">
                        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-purple-50 dark:bg-purple-950/40">
                          <svg className="h-4 w-4 text-purple-600 dark:text-purple-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                          </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">Knowledge Base</h3>
                          <p className="mt-1 text-xs text-gray-600 dark:text-zinc-400">Vector search & retrieval</p>
                          {foundAgent.capabilities.knowledgeType && (
                            <p className="mt-1 font-mono text-xs text-gray-500 dark:text-zinc-500">{foundAgent.capabilities.knowledgeType}</p>
                          )}
                        </div>
                      </div>
                    )}

                    {foundAgent.capabilities.hasLearning && (
                      <div className="flex items-start gap-3 rounded-lg border border-gray-200 bg-white/50 p-4 dark:border-white/10 dark:bg-zinc-900/80">
                        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-orange-50 dark:bg-orange-950/40">
                          <svg className="h-4 w-4 text-orange-600 dark:text-orange-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                          </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">Learning</h3>
                          <p className="mt-1 text-xs text-gray-600 dark:text-zinc-400">Adapts to user preferences</p>
                          {foundAgent.capabilities.learningType && (
                            <p className="mt-1 font-mono text-xs text-gray-500 dark:text-zinc-500">{foundAgent.capabilities.learningType}</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* 3. Available Tools */}
            <section className="line-y col-span-full row-start-3 grid grid-cols-subgrid py-2">
              <h2 className="px-4 text-2xl/10 font-medium tracking-tight text-gray-950 dark:text-zinc-50 sm:px-2">Available Tools</h2>
              <div className="col-start-3 px-4 max-lg:mt-2 sm:px-2">
                {foundAgent.tools && foundAgent.tools.length > 0 ? (
                  <div className="max-w-2xl space-y-4">
                    {foundAgent.tools.map((tool, index) => (
                      <details key={index} className="overflow-hidden rounded-lg border border-gray-200 bg-white dark:border-white/10 dark:bg-zinc-900">
                        <summary className="cursor-pointer list-none px-6 py-4 transition-colors hover:bg-gray-50 dark:hover:bg-zinc-800/80">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <h3 className="mb-2 text-base font-semibold text-gray-950 dark:text-zinc-100">
                                {tool.name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                              </h3>
                              {tool.description && (
                                <p className="mb-2 text-sm text-gray-600 dark:text-zinc-400">
                                  {tool.description}
                                </p>
                              )}
                              {tool.params && tool.params.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                  {tool.params.map((param, pidx) => (
                                    <span key={pidx} className="rounded-full border border-gray-200 bg-gray-100 px-3 py-1 font-mono text-xs text-gray-700 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-200">
                                      {param}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                            <svg className="ml-2 h-5 w-5 flex-shrink-0 text-gray-400 dark:text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </div>
                        </summary>
                        {tool.code && tool.code.trim() && (
                          <div className="border-t border-gray-200 bg-gray-950 p-4 dark:border-white/10">
                            <pre 
                              className="text-xs text-gray-300 overflow-x-auto font-mono leading-relaxed"
                              dangerouslySetInnerHTML={{ __html: highlightPython(tool.code) }}
                            />
                          </div>
                        )}
                      </details>
                    ))}
                  </div>
                ) : (
                  <div className="max-w-2xl text-sm/7 text-gray-600 dark:text-zinc-400">
                    <p>No specialized tools configured for this agent.</p>
                  </div>
                )}
              </div>
            </section>

            {/* 4. Required Inputs */}
            <section className="line-y col-span-full row-start-4 grid grid-cols-subgrid py-2">
              <h2 className="px-4 text-2xl/10 font-medium tracking-tight text-gray-950 dark:text-zinc-50 sm:px-2">Required Inputs</h2>
              <div className="col-start-3 px-4 max-lg:mt-2 sm:px-2">
                <div className="grid max-w-2xl grid-cols-1 gap-6 text-sm/7 text-gray-600 dark:text-zinc-300">
                  {agentDetails.inputs.map((input, index) => (
                    <p key={index}>
                      <strong className="font-semibold text-gray-950 dark:text-zinc-100">•</strong> {input}
                    </p>
                  ))}
                </div>
              </div>
            </section>

            {/* 5. Generated Outputs */}
            <section className="line-y col-span-full row-start-5 grid grid-cols-subgrid py-2">
              <h2 className="px-4 text-2xl/10 font-medium tracking-tight text-gray-950 dark:text-zinc-50 sm:px-2">Generated Outputs</h2>
              <div className="col-start-3 px-4 max-lg:mt-2 sm:px-2">
                <div className="grid max-w-2xl grid-cols-1 gap-6 text-sm/7 text-gray-600 dark:text-zinc-300">
                  {agentDetails.outputs.map((output, index) => (
                    <p key={index}>
                      <strong className="font-semibold text-gray-950 dark:text-zinc-100">•</strong> {output}
                    </p>
                  ))}
                </div>
              </div>
            </section>

            {/* 6. Business Value */}
            <section className="line-y col-span-full row-start-6 grid grid-cols-subgrid py-2">
              <h2 className="px-4 text-2xl/10 font-medium tracking-tight text-gray-950 dark:text-zinc-50 sm:px-2">Business Value</h2>
              <div className="col-start-3 px-4 max-lg:mt-2 sm:px-2">
                <div className="grid max-w-2xl grid-cols-1 gap-6 text-sm/7 text-gray-600 dark:text-zinc-300">
                  {agentDetails.value.map((item, index) => (
                    <p key={index}>
                      <strong className="font-semibold text-gray-950 dark:text-zinc-100">•</strong> {item}
                    </p>
                  ))}
                </div>
              </div>
            </section>

            {/* 7. Graph Section (if foundAgent has graph data) */}
            {foundAgent.image?.src && foundAgent.image.src !== "/graph.png" && (
              <GraphSection 
                image={foundAgent.image.src}
                templateName={foundAgent.title}
                rowStart={7}
              />
            )}

            {/* 8. Pricing Section */}
            <section id="pricing" className="line-y col-span-full row-start-8 grid grid-cols-subgrid py-2">
              <div className="col-span-full">
                <PricingSection2 className="" {...pricingData} />
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
