import HeroSection from "@/components/sections/HeroSection";
import GallerySection from '@/components/sections/GallerySection';
import { CallToActionSection } from '@/components/sections/CallToActionSection';
import { getAgentsData } from '@/data/agents';
import type { Metadata } from "next";

// Static generation with revalidation every 5 minutes (production only)
// In dev, Next.js will ignore revalidate and use dynamic rendering
export const revalidate = 300;

export const metadata: Metadata = {
  title: "AI Agent Library - Pre-Built Enterprise AI Agents",
  description: "Browse our comprehensive AI agent library. Pre-built agents for finance, legal, HR, IT, marketing, and more. Powered by 25+ years of expertise. Ready to deploy, fully customizable.",
  keywords: [
    "AI agents library",
    "pre-built AI agents",
    "enterprise AI agents",
    "AI agent store",
    "finance AI agents",
    "legal AI agents",
    "HR AI agents",
    "customer support agents",
    "IT automation agents",
    "marketing AI agents",
    "AI agent marketplace",
    "ready-made AI solutions",
    "customizable AI agents"
  ],
  openGraph: {
    title: "AI Agent Library - Pre-Built Enterprise Solutions | TalentPerformers",
    description: "Browse our comprehensive library of pre-built AI agents. Ready to deploy, fully customizable.",
    type: "website",
    url: "https://talentperformers-agentstore.s3-website.eu-north-1.amazonaws.com/agents",
  },
  alternates: {
    canonical: "https://talentperformers-agentstore.s3-website.eu-north-1.amazonaws.com/agents",
  },
};

export default async function AgentsPage() {
  // Fetch agents data at build time
  const agentsData = await getAgentsData();
  const heroContent = {
    subtitle: {
      mobile: "Enterprise AI Agents Platform",
      desktop: "Enterprise AI Agents powered by 25+ years of expertise"
    },
    heading: "Discover our AI agents, designed to address your specific business challenges.",
    features: [
      {
        icon: (
          <svg className="size-8 flex-none stroke-current text-gray-400" fill="none" viewBox="0 0 32 32">
            <circle cx="16" cy="16" r="12" strokeWidth="2"></circle>
            <path d="M16 8v8m-4-4h8" strokeWidth="2" strokeLinecap="round"></path>
          </svg>
        ),
        label: "Industry Expertise"
      },
      {
        icon: (
          <svg className="size-8 flex-none stroke-current text-gray-400" fill="none" viewBox="0 0 32 32">
            <rect x="4" y="4" width="24" height="24" rx="2" strokeWidth="2"></rect>
            <path d="M16 2v4M16 26v4M4 16h4M26 16h4" strokeWidth="2" strokeLinecap="round"></path>
          </svg>
        ),
        label: "Ready to Deploy"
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
    description: "Enriched by over 25 years of industry expertise, they embed deep knowledge of your sector. Turn everyday obstacles into powerful drivers of productivity and performance.",
    cta: {
      primary: {
        label: "Browse Categories",
        href: "#categories"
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

  // Filter out "All Agents" category
  const filteredAgentsData = agentsData.filter(({ id }) => id !== 'all-agents');
  
  // Function to map category to image based on name
  const getCategoryImage = (id: string, label: string): string => {
    const normalizedId = id.toLowerCase().replace(/[_\s-]+/g, '');
    const normalizedLabel = label.toLowerCase().replace(/[_\s-]+/g, '');
    
    // Direct ID matches
    if (normalizedId.includes('finance') || normalizedId.includes('banking')) return '/agents/finance.png';
    if (normalizedId.includes('healthcare') || normalizedId.includes('health') || normalizedId.includes('medical')) return '/agents/healthcare.png';
    if (normalizedId.includes('hr') || normalizedId.includes('humanresources')) return '/agents/hr.png';
    if (normalizedId.includes('marketing')) return '/agents/marketing.png';
    if (normalizedId.includes('software') || normalizedId.includes('tech')) return '/agents/software.png';
    if (normalizedId.includes('education') || normalizedId.includes('learning')) return '/agents/education.png';
    if (normalizedId.includes('realestate') || normalizedId.includes('property')) return '/agents/realestate.png';
    
    // Label-based fallback
    if (normalizedLabel.includes('finance') || normalizedLabel.includes('banking')) return '/agents/finance.png';
    if (normalizedLabel.includes('healthcare') || normalizedLabel.includes('health') || normalizedLabel.includes('medical')) return '/agents/healthcare.png';
    if (normalizedLabel.includes('hr') || normalizedLabel.includes('human')) return '/agents/hr.png';
    if (normalizedLabel.includes('marketing')) return '/agents/marketing.png';
    if (normalizedLabel.includes('software') || normalizedLabel.includes('tech')) return '/agents/software.png';
    if (normalizedLabel.includes('education') || normalizedLabel.includes('learning')) return '/agents/education.png';
    if (normalizedLabel.includes('real') || normalizedLabel.includes('estate')) return '/agents/realestate.png';
    
    // Default fallback for unmatched categories
    return '/agents/others.png';
  };
  
  // Transform categories into grid items with images
  const categoryCards = filteredAgentsData.map(({ id, label, content }) => {
    const agentCount = content.modules.reduce((total, mod) => total + mod.items.length, 0);
    const isComingSoon = agentCount === 0;
    
    return {
      title: label,
      href: isComingSoon ? '#' : `/agents/category/${id}`,
      count: isComingSoon ? 'Coming Soon' : `${agentCount} agents`,
      isComingSoon,
      image: {
        src: getCategoryImage(id, label),
        alt: label
      }
    };
  });

  const callToActionData = {
    title: "Ready to Deploy AI Agents in Your Organization?",
    description: "Explore our library of ready-to-use agents or contact us to develop custom solutions tailored to your needs.",
    subTitle: "Get Started",
    features: [
      {
        title: "Industry-Specific Agents",
        color: "indigo" as const,
        description: "Access to our library of pre-built agents tailored to your industry with deep domain expertise embedded."
      },
      {
        title: "Custom Agent Development",
        color: "sky" as const,
        description: "Work with our team to develop custom AI agents that address your unique business challenges and workflows."
      },
      {
        title: "Enterprise Support",
        color: "pink" as const,
        description: "Dedicated support team, onboarding assistance, and ongoing optimization to ensure maximum value."
      },
      {
        title: "Continuous Updates",
        color: "violet" as const,
        description: "Regular updates with new agents, improvements, and integrations based on latest AI advancements."
      }
    ],
    cards: [
      {
        name: "Explore Agents",
        subtitle: "Browse Our Agent Library",
        description: "Discover pre-built AI agents ready to deploy across various industries and business functions.",
        buttonText: "View All Agents",
        buttonLink: "#categories",
        theme: "light" as const
      },
      {
        name: "Custom Solutions",
        subtitle: "Build Your Own Agent",
        description: "Work with our team to develop custom AI agents tailored to your unique business requirements.",
        buttonText: "Contact Us",
        buttonLink: "/contact",
        theme: "dark" as const
      }
    ]
  };

  const categoriesContent = {
    title: "Browse by Industry & Function",
    description: "Explore our comprehensive library of AI agents organized by industry and business function.",
    categories: [
      {
        title: "Agent Categories",
        items: categoryCards
      }
    ]
  };

  return (
    <div className="col-start-3 row-start-1 max-sm:col-span-full max-sm:col-start-1">
      <HeroSection {...heroContent} />
      
      <GallerySection 
        id="categories"
        subTitle="Categories"
        {...categoriesContent}
      />

      <CallToActionSection {...callToActionData} className="mt-20" />
    </div>
  );
}
