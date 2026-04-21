import ListSection from '@/components/sections/ListSection';
import SimpleHeroSection from "@/components/sections/SimpleHeroSection";
import { TabSection } from "@/components/sections/TabSection";
import { TestimonialSection } from "@/components/sections/TestimonialSection";
import { TabGridSection } from "@/components/sections/TabGridSection";
import { CallToActionSection } from "@/components/sections/CallToActionSection";
import { FAQSection } from "@/components/sections/FAQSection";
import { FeaturedUseCasesSection } from "@/components/sections/FeaturedUseCasesSection";
import type { Metadata } from "next";

import { homepageContent, featuredUseCases } from "@/data/homepage";
import GallerySection from "@/components/sections/GallerySection";
import { getAgentsData } from '@/data/agents';

// Use ISR: generate static page but revalidate periodically
export const revalidate = 3600; // Revalidate every hour (3600 seconds)

export const metadata: Metadata = {
  title: "Enterprise AI Agents Platform - Transform Your Business with GenAI",
  description: "Leading enterprise AI agents platform with 25+ years of expertise. Access pre-built AI agents for legal, finance, HR, customer support, and more. Custom made certified. Multi-cloud deployment available.",
  keywords: [
    "enterprise AI agents",
    "GenAI platform",
    "business automation",
    "AI transformation",
    "artificial intelligence solutions",
    "LLM integration",
    "RAG technology",
    "AI consulting",
    "digital transformation",
    "enterprise software"
  ],
  openGraph: {
    title: "TalentPerformers - Transform Your Business with AI Agents",
    description: "Leading enterprise AI agents platform with 25+ years of expertise. Custom made certified, multi-cloud deployment.",
    type: "website",
    url: "https://talentperformers-agentstore.s3-website.eu-north-1.amazonaws.com",
  },
  alternates: {
    canonical: "https://talentperformers-agentstore.s3-website.eu-north-1.amazonaws.com",
  },
};

export default async function HomePage() {
  // Fetch agents data from backend
  const agentsData = await getAgentsData();
  
  // Filter out "All Agents" category and transform into grid items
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
    
    // Default fallback
    return '/agents/others.png';
  };
  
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

  const categoriesContent = {
    title: "Explore Our AI Agent Library",
    description: "Discover AI agents organized by industry and business function, ready to transform your operations.",
    categories: [
      {
        title: "Browse by Category",
        items: categoryCards
      }
    ]
  };

  return (
    <div className="min-w-0 w-full">
      {/* Hero section */}
      <SimpleHeroSection 
        subtitle={homepageContent.hero.subtitle}
        heading={homepageContent.hero.heading}
        features={homepageContent.hero.features}
        description={homepageContent.hero.description}
        cta={homepageContent.hero.cta}
      />

      {/* Tabs Section */}
      <TabSection className="hidden" tabs={homepageContent.tabs} />

  

      {/* Testimonials section */}
      <TestimonialSection className="hidden" 
        testimonials={homepageContent.testimonials}
      />


      {/* Featured Use Cases */}
      <FeaturedUseCasesSection className="hidden" 
        title={featuredUseCases.title}
        subTitle={featuredUseCases.subTitle}
        description={featuredUseCases.description}
        useCases={featuredUseCases.useCases}
      />

    {/* Agent Categories Grid */}
    <GallerySection 
        id="agent-categories"
        subTitle="Agent Library"
        {...categoriesContent}
      />
      {/* Call to Action section */}
      <CallToActionSection
        {...homepageContent.callToAction}
      />

      {/* FAQ section */}
      <FAQSection {...homepageContent.faq} />
    </div>
  );
}
