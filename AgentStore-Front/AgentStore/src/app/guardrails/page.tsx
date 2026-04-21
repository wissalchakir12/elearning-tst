import HeroSection from "@/components/sections/HeroSection";
import { CallToActionSection } from "@/components/sections/CallToActionSection";
import BlogClient from "./BlogClient";

const guardrailsContent = [
  {
    id: 1,
    title: "Guardrail 1 Latency Per Tool Call And Token Usage per tool",
    description: "Understanding latency and token usage per tool call for optimal AI performance",
    videoId: "QLIFea7vnz8",
    duration: "1:14"
  },
  {
    id: 2,
    title: "Guardrail 2 Latency Per Task And Tokens Per Task 2",
    description: "Measuring latency and token consumption per task execution",
    videoId: "jBOIe1LH5fU",
    duration: "1:18"
  },
  {
    id: 3,
    title: "Guardrail 3 Latency Per Request",
    description: "Monitoring request latency for efficient AI operations",
    videoId: "OuHBSvVo5sE",
    duration: "1:08"
  },
  {
    id: 4,
    title: "Guardrail 4 AgentOps",
    description: "AgentOps monitoring and management for AI systems",
    videoId: "rHGbcbX0bGo",
    duration: "1:19"
  },
  {
    id: 5,
    title: "Guardrail 5 Agent success rate And Task completion rate",
    description: "Tracking agent success and task completion rates",
    videoId: "l63CPBtY1yU",
    duration: "1:18"
  },
  {
    id: 6,
    title: "Guardrail 6 Goal adherence",
    description: "Ensuring AI agents stay aligned with their objectives",
    videoId: "vgnFzzZLD_0",
    duration: "1:10"
  },
  {
    id: 7,
    title: "Guardrail 7 Output format success rate",
    description: "Measuring success rate of output format compliance",
    videoId: "5A0ljMpNSTQ",
    duration: "1:09"
  },
  {
    id: 8,
    title: "Guardrail 8 Tool selection accuracy",
    description: "Evaluating accuracy of tool selection by AI agents",
    videoId: "l9l_sTdhMXY",
    duration: "1:13"
  },
  {
    id: 9,
    title: "Guardrail 9 Tool success rate",
    description: "Monitoring success rates of tool executions",
    videoId: "QhghpB7rlkc",
    duration: "0:53"
  },
  {
    id: 10,
    title: "Guardrail 10 Number of API calls",
    description: "Tracking API call frequency for cost optimization",
    videoId: "f7LxNr_fBMY",
    duration: "1:07"
  },
  {
    id: 11,
    title: "Guardrails 11 Number of interactions between agents",
    description: "Monitoring agent-to-agent communication patterns",
    videoId: "FiOhbxzY6rI",
    duration: "1:12"
  },
  {
    id: 12,
    title: "Guardrail 12 Number of human interventions required",
    description: "Measuring human intervention frequency in AI workflows",
    videoId: "bmgPiwAHC4A",
    duration: "1:14"
  },
  {
    id: 13,
    title: "Guardrail 13 Number of steps per task",
    description: "Analyzing task complexity through step counting",
    videoId: "bUqNbUt3O50",
    duration: "1:13"
  },
  {
    id: 14,
    title: "Guardrail 14 Cost per request",
    description: "Cost optimization through request-level monitoring",
    videoId: "nP5fFSL0l5c",
    duration: "1:21"
  },
  {
    id: 15,
    title: "Guardrail 15 Hallucination",
    description: "Detecting and preventing AI hallucinations in outputs",
    videoId: "aA9AEXpQVzI",
    duration: "1:07"
  },
  {
    id: 16,
    title: "Guardrail 16 Infinite loop detection",
    description: "Detecting and handling infinite loops in agent workflows",
    videoId: "SzA27aesWAM",
    duration: "1:17"
  },
  {
    id: 17,
    title: "Guardrail 17 Jailbreak Detection",
    description: "Detecting jailbreak attempts to keep models within safety bounds",
    videoId: "on8q4ZqIL3s",
    duration: "1:03"
  },
  {
    id: 18,
    title: "Guardrail 18 Multi modal HAP detection",
    description: "Detecting harmful and policy-violating content in multimodal inputs",
    videoId: "nvdMOK_EDs0",
    duration: "1:18"
  },
  {
    id: 19,
    title: "Guardrail 19 Bias detection",
    description: "Identifying and mitigating bias in model outputs",
    videoId: "umi_cV3RXNk",
    duration: "1:15"
  },
  {
    id: 20,
    title: "Guardrail 20 Input drift",
    description: "Detecting changes in input data distributions early",
    videoId: "vNbaYgg3Jrw",
    duration: "1:13"
  },
  {
    id: 21,
    title: "Guardrail 21 Output drift",
    description: "Catching drift in outputs to maintain consistency over time",
    videoId: "3Vi_8DJyCuU",
    duration: "1:05"
  },
  {
    id: 22,
    title: "Guardrail 22 Prompt injection detection",
    description: "Detecting and preventing prompt injection attacks",
    videoId: "bgEYz9Jkwc0",
    duration: "1:12"
  },
  {
    id: 23,
    title: "Guardrail 23 PII detection",
    description: "Identifying and protecting personally identifiable information",
    videoId: "FdLq0AzEUC4",
    duration: "1:07"
  },
  {
    id: 24,
    title: "Guardrail 24 Off topic detection",
    description: "Detecting when conversations deviate from intended topics",
    videoId: "VhM_5S41wog",
    duration: "1:06"
  },
  {
    id: 25,
    title: "Guardrail 25 Financial advice detection",
    description: "Identifying and preventing unauthorized financial advice",
    videoId: "hcp6bG0C2PM",
    duration: "1:13"
  },
  {
    id: 26,
    title: "Guardrail 26 Misuse detection",
    description: "Detecting and preventing misuse of AI systems",
    videoId: "JnBj0c6Aovw",
    duration: "1:17"
  },
  {
    id: 27,
    title: "Guardrail 27 PII masking",
    description: "Masking personally identifiable information in outputs",
    videoId: "N8qLIvcbS1U",
    duration: "1:16"
  },
  {
    id: 28,
    title: "Guardrail 28 Implement separate execution environments",
    description: "Creating isolated environments for secure AI execution",
    videoId: "JvUc4UjlEy4",
    duration: "1:01"
  },
  {
    id: 29,
    title: "Guardrail 29 Isolate authentication information required for a tool from the model",
    description: "Securing authentication data from model access",
    videoId: "hJYzpAUy-3s",
    duration: "1:11"
  },
  {
    id: 30,
    title: "Guardrail 30 Define default behavior and boundaries",
    description: "Establishing clear boundaries and default behaviors for AI systems",
    videoId: "LZKVU4LMQQo",
    duration: "1:12"
  },
  {
    id: 31,
    title: "Guardrail 31 Implement ability to interrupt a specific action and or overall execution",
    description: "Enabling controlled interruption of AI actions and execution",
    videoId: "BI1y7iUH5jE",
    duration: "1:13"
  }
];

export default function GuardrailsPage() {
  const callToActionData = {
    title: "Stay Safe with AI Guardrails",
    description: "Learn about essential guardrails and best practices for safe, responsible AI agent deployment.",
    subTitle: "Subscribe",
    features: [
      {
        title: "Expert Insights",
        color: "indigo" as const,
        description: "Regular articles and tutorials from our team of AI experts with 25+ years of experience."
      },
      {
        title: "Industry Updates",
        color: "sky" as const,
        description: "Stay informed about the latest developments in AI technology and industry trends."
      },
      {
        title: "Best Practices",
        color: "pink" as const,
        description: "Learn proven strategies and best practices for successful AI implementation."
      },
      {
        title: "Case Studies",
        color: "violet" as const,
        description: "Real-world examples and success stories from enterprise AI deployments."
      }
    ],
    cards: [
      {
        name: "Explore More",
        subtitle: "Browse All Content",
        description: "Discover more articles, tutorials, and resources to help you succeed with AI agents.",
        buttonText: "View All Content",
        buttonLink: "#guardrails",
        theme: "light" as const
      },
      {
        name: "Get in Touch",
        subtitle: "Need Expert Help?",
        description: "Contact our team for personalized guidance on your AI agent implementation journey.",
        buttonText: "Contact Us",
        buttonLink: "/contact",
        theme: "dark" as const
      }
    ]
  };

  const heroContent = {
    subtitle: {
      mobile: "AI Safety & Guardrails",
      desktop: "Essential Guardrails for Safe & Responsible AI Agent Deployment"
    },
    heading: "Implement comprehensive guardrails to ensure safe, ethical, and reliable AI agent operations.",
    features: [
      {
        icon: (
          <svg className="size-8 flex-none stroke-current text-gray-400" fill="none" viewBox="0 0 32 32">
            <path d="M8 16h16M8 12h16M8 20h10" strokeWidth="2" strokeLinecap="round"></path>
          </svg>
        ),
        label: "Expert Articles"
      },
      {
        icon: (
          <svg className="size-8 flex-none stroke-current text-gray-400" fill="none" viewBox="0 0 32 32">
            <rect x="6" y="6" width="20" height="20" rx="2" strokeWidth="2"></rect>
            <path d="M16 11v10M11 16h10" strokeWidth="2" strokeLinecap="round"></path>
          </svg>
        ),
        label: "Tutorials"
      },
      {
        icon: (
          <svg className="size-8 flex-none stroke-current text-gray-400" fill="none" viewBox="0 0 32 32">
            <circle cx="16" cy="16" r="12" strokeWidth="2"></circle>
            <path d="M12 16l3 3 5-5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path>
          </svg>
        ),
        label: "Best Practices"
      }
    ],
    description: "Discover essential safety measures, ethical guidelines, and implementation frameworks to protect your organization while leveraging the power of AI agents.",
    cta: {
      primary: {
        label: "Explore Guardrails",
        href: "#guardrails"
      },
      secondary: {
        label: "Get Expert Help",
        href: "/contact"
      }
    },
    gridProps: {
      columns: [
        {
          images: [
            '/agents/finance.png',
            '/agents/healthcare.png',
            '/agents/marketing.png',
            '/agents/others.png'
          ],
          reverse: false
        },
        {
          images: [
            '/agents/education.png',
            '/agents/realestate.png',
            '/agents/hr.png',
            '/agents/healthcare.png',
            '/agents/software.png',
            '/agents/others.png'
          ],
          reverse: true
        },
        {
          images: [
            '/agents/software.png',
            '/agents/finance.png',
            '/agents/education.png',
            '/agents/healthcare.png',
            '/agents/realestate.png',
            '/agents/marketing.png',
            '/agents/hr.png'
          ],
          reverse: false
        },
        {
          images: [
            '/agents/others.png',
            '/agents/healthcare.png',
            '/agents/education.png'
          ],
          reverse: true
        }
      ],
      targetPositions: [900, 750, 750, 1200]
    }
  };

  return (
    <div className="col-start-3 row-start-1 max-sm:col-span-full max-sm:col-start-1">
      <HeroSection {...heroContent} />
      
      {/* Guardrails Content Grid Section */}
      <section className="isolate mt-40" id="guardrails">
        <div className="line-y px-4 py-2 sm:px-2">
          <p className="text-[#35d399] font-mono text-[0.8125rem]/6 font-medium tracking-widest text-pretty uppercase lg:absolute lg:top-0 lg:-left-10 lg:origin-bottom-right lg:-translate-x-full lg:-translate-y-full lg:-rotate-90 lg:pr-2">
            AI Guardrails
          </p>
          <h2 className="max-w-3xl text-3xl font-medium tracking-tight text-pretty md:text-2.5xl/14">
            Safety Guidelines & Best Practices
          </h2>
          <p className="mt-4 max-w-2xl text-base/7 text-gray-600">
            Essential guardrails, safety measures, and ethical guidelines for responsible AI agent deployment.
          </p>
        </div>

        <div className="relative">
          <div className="pointer-events-none absolute inset-0 z-10 grid grid-cols-1 gap-10 max-sm:hidden sm:grid-cols-2 sm:max-md:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            <div className="border-r border-gray-950/5"></div>
            <div className="border-l border-gray-950/5 lg:border-x"></div>
            <div className="border-l border-gray-950/5 max-lg:hidden xl:border-x"></div>
            <div className="border-l border-gray-950/5 max-xl:hidden"></div>
          </div>

          <section className="relative mt-12">
            <div className="lg:line-y lg:mx-4 lg:mb-6 lg:py-2 lg:sm:mx-2">
              <h3 className="font-mono text-[0.8125rem]/6 font-medium tracking-widest text-pretty uppercase text-gray-600 min-[105rem]:absolute min-[105rem]:top-0 min-[105rem]:-left-10 min-[105rem]:origin-bottom-right min-[105rem]:-translate-x-full min-[105rem]:-translate-y-full min-[105rem]:-rotate-90 min-[105rem]:pr-2">
                Featured Content
              </h3>
            </div>
            <BlogClient blogPosts={guardrailsContent} />
          </section>
        </div>
      </section>

      <CallToActionSection {...callToActionData} className="mt-20" />
    </div>
  );
}
