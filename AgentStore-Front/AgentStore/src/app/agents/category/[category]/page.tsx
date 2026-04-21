import { notFound } from 'next/navigation';
import HeroSection from "@/components/sections/HeroSection";
import AgentGrid from "@/components/sections/AgentGrid";
import TabNav from '@/components/sections/TabNav';
import { CallToActionSection } from '@/components/sections/CallToActionSection';
import { getAgentsData } from '@/data/agents';

interface PageProps {
  params: Promise<{
    category: string;
  }>;
}

// Static generation with revalidation every 5 minutes (production only)
// In dev, Next.js will ignore revalidate and use dynamic rendering  
export const revalidate = 300;

export default async function CategoryPage({ params }: PageProps) {
  const { category } = await params;
  
  // Fetch agents data from backend
  const agentsData = await getAgentsData();
  
  // Find the category data
  const categoryData = agentsData.find(({ id }) => id === category);
  
  if (!categoryData || categoryData.id === 'all-agents') {
    notFound();
  }

  const heroContent = {
    subtitle: {
      mobile: "AI Agents",
      desktop: `${categoryData.label} AI Agents`
    },
    heading: categoryData.content.title,
    features: [
      {
        icon: (
          <svg className="size-8 flex-none stroke-current text-gray-400" fill="none" viewBox="0 0 32 32">
            <circle cx="16" cy="16" r="12" strokeWidth="2"></circle>
            <path d="M16 8v8m-4-4h8" strokeWidth="2" strokeLinecap="round"></path>
          </svg>
        ),
        label: "Specialized Agents"
      },
      {
        icon: (
          <svg className="size-8 flex-none stroke-current text-gray-400" fill="none" viewBox="0 0 32 32">
            <rect x="4" y="4" width="24" height="24" rx="2" strokeWidth="2"></rect>
            <path d="M16 2v4M16 26v4M4 16h4M26 16h4" strokeWidth="2" strokeLinecap="round"></path>
          </svg>
        ),
        label: "Production Ready"
      },
      {
        icon: (
          <svg className="size-8 flex-none stroke-current text-gray-400" fill="none" viewBox="0 0 32 32">
            <path d="M8 8h16M8 16h16M8 24h16" strokeWidth="2" strokeLinecap="round"></path>
          </svg>
        ),
        label: "Customizable"
      }
    ],
    description: categoryData.content.description,
    cta: {
      primary: {
        label: "View All Categories",
        href: "/agents"
      },
      secondary: {
        label: "Request Custom Agent",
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

  // Create tabs from modules
  const tabs = categoryData.content.modules.map((module) => ({
    id: module.id,
    label: module.title
  }));

  const callToActionData = {
    title: `Transform Your ${categoryData.label} Operations with AI`,
    description: `Discover how AI agents can revolutionize your ${categoryData.label.toLowerCase()} workflows and drive unprecedented efficiency.`,
    subTitle: "Get Started",
    features: [
      {
        title: "Ready-to-Deploy Agents",
        color: "indigo" as const,
        description: `Pre-built AI agents specifically designed for ${categoryData.label.toLowerCase()} use cases and workflows.`
      },
      {
        title: "Custom Development",
        color: "sky" as const,
        description: "Work with our team to create tailored solutions that address your unique business challenges."
      },
      {
        title: "Expert Support",
        color: "pink" as const,
        description: "Dedicated support from our team with deep expertise in AI and your industry."
      },
      {
        title: "Continuous Innovation",
        color: "violet" as const,
        description: "Regular updates with new capabilities and improvements based on latest AI advancements."
      }
    ],
    cards: [
      {
        name: "Explore More",
        subtitle: "View All Categories",
        description: "Discover AI agents across all industries and business functions in our comprehensive library.",
        buttonText: "Browse Categories",
        buttonLink: "/agents#categories",
        theme: "light" as const
      },
      {
        name: "Get Started",
        subtitle: "Deploy AI Agents",
        description: "Ready to transform your operations? Contact us to discuss your specific needs and get started.",
        buttonText: "Contact Sales",
        buttonLink: "/contact",
        theme: "dark" as const
      }
    ]
  };

  return (
    <div className="col-start-3 row-start-1 max-sm:col-span-full max-sm:col-start-1">
      <div className="bg-white dark:bg-zinc-950">
        <HeroSection {...heroContent} plainBackground />
        <TabNav tabs={tabs} />
        {categoryData.content.modules.map((module) => (
          <div key={module.id} id={module.id}>
            <AgentGrid
              title={module.title}
              subTitle={categoryData.label}
              description={module.description || `${module.title} agents and automation tools`}
              agents={module.items.map((agent) => ({
                title: agent.title,
                description: agent.description || 'AI-powered automation agent',
                href: agent.href,
                live: agent.live,
                type: agent.type,
                toolsCount: agent.tools ? agent.tools.length : 0,
                teamMembersCount: agent.teamMembers ? agent.teamMembers.length : 0,
                capabilities: agent.capabilities,
              }))}
            />
          </div>
        ))}
      </div>

      <CallToActionSection {...callToActionData} className="mt-20" />
    </div>
  );
}

// Generate static params for all categories
// Removed generateStaticParams to avoid build-time data fetching
// Pages are now generated dynamically at runtime
