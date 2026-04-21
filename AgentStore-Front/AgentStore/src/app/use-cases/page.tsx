import HeroSection from "@/components/sections/HeroSection";
import UseCaseCard from "@/components/UseCaseCard";
import { CallToActionSection } from "@/components/sections/CallToActionSection";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Use Cases Across Industries - Real-World AI Applications",
  description: "Explore 12+ proven AI use cases across legal, finance, HR, customer support, cybersecurity, and more. Real-world applications delivering measurable ROI. Contract analysis, fraud detection, compliance automation.",
  keywords: [
    "AI use cases",
    "AI applications",
    "legal AI",
    "contract analysis AI",
    "regulatory compliance automation",
    "customer support AI",
    "HR automation",
    "fraud detection",
    "financial AI",
    "cybersecurity AI",
    "procurement automation",
    "IT services AI",
    "marketing AI",
    "sales AI",
    "M&A AI",
    "life sciences AI",
    "drug discovery AI",
    "real-world AI examples"
  ],
  openGraph: {
    title: "AI Use Cases - Industry-Specific Solutions | TalentPerformers",
    description: "Explore 12+ proven AI use cases delivering measurable results across industries. From contract analysis to fraud detection.",
    type: "website",
    url: "https://talentperformers-agentstore.s3-website.eu-north-1.amazonaws.com/use-cases",
  },
  alternates: {
    canonical: "https://talentperformers-agentstore.s3-website.eu-north-1.amazonaws.com/use-cases",
  },
};

const useCases = [
  {
    title: "Legal & Compliance",
    description: "Contract Analysis and Management: Automate the review and management of contracts, ensuring compliance with legal standards and identifying potential risks. Regulatory Compliance Monitoring: Continuously monitor and analyze regulatory changes, providing real-time updates and ensuring organizational compliance. Regulation Matching: Compare regulations and internal policies to ensure compatibility and adjust control policies.",
    image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?q=80&w=1200&auto=format&fit=crop",
    icon: (
      <svg className="w-6 h-6 text-[#35d399]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
      </svg>
    )
  },
  {
    title: "Customer Support",
    description: "Automated Response Systems: Implement AI-driven chatbots to handle common customer inquiries, providing instant responses and freeing up human agents for complex issues. Sentiment Analysis: Analyze customer feedback and interactions to gauge sentiment and improve service quality. Personalized Support: Use AI to provide personalized support recommendations based on customer history and preferences.",
    image: "https://images.unsplash.com/photo-1596524430615-b46475ddff6e?q=80&w=1200&auto=format&fit=crop",
    icon: (
      <svg className="w-6 h-6 text-[#35d399]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
      </svg>
    )
  },
  {
    title: "Human Resources",
    description: "Recruitment Automation: Automate the screening and shortlisting of candidates, ensuring a faster and more efficient hiring process. Employee Onboarding: Streamline the onboarding process with automated workflows and personalized training programs. Performance Management: Use AI to analyze employee performance data and provide actionable insights for development and improvement.",
    image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?q=80&w=1200&auto=format&fit=crop",
    icon: (
      <svg className="w-6 h-6 text-[#35d399]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    )
  },
  {
    title: "Financial Institutions",
    description: "Fraud Detection: Implement AI to detect and prevent fraudulent activities by analyzing transaction patterns and identifying anomalies. Risk Management: Use AI to assess and manage financial risks, providing real-time insights and predictive analytics. Regulatory Compliance: Ensure compliance with financial regulations and reporting requirements.",
    image: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?q=80&w=1200&auto=format&fit=crop",
    icon: (
      <svg className="w-6 h-6 text-[#35d399]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    )
  },
  {
    title: "Procurement",
    description: "Supplier Evaluation: Automate the evaluation and selection of suppliers based on defined criteria during a RFP process or based on performance data. Spend Analysis: Analyze procurement data to identify cost-saving opportunities and optimize spending. Contract Management: Streamline the management of procurement contracts, ensuring compliance and mitigating risks.",
    image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=1200&auto=format&fit=crop",
    icon: (
      <svg className="w-6 h-6 text-[#35d399]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    )
  },
  {
    title: "IT Services",
    description: "Incident Management: Automate the detection and resolution of IT incidents, reducing downtime and improving service quality. Predictive Maintenance: Use AI to predict and prevent potential IT system failures, ensuring continuous operation. Knowledge Management: Maintain a centralized repository of IT knowledge and best practices.",
    image: "https://images.unsplash.com/photo-1551434678-e076c223a692?q=80&w=1200&auto=format&fit=crop",
    icon: (
      <svg className="w-6 h-6 text-[#35d399]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    )
  },
  {
    title: "Marketing Teams",
    description: "Customer Segmentation: Use AI to segment customers based on behavior and preferences, enabling targeted marketing campaigns. Content Personalization: Automate the creation and delivery of personalized marketing content to enhance customer engagement. Campaign Performance Analysis: Analyze marketing campaign data to measure effectiveness and optimize future strategies.",
    image: "https://images.unsplash.com/photo-1533750516457-a7f992034fec?q=80&w=1200&auto=format&fit=crop",
    icon: (
      <svg className="w-6 h-6 text-[#35d399]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
      </svg>
    )
  },
  {
    title: "Sales",
    description: "Lead Scoring: Use AI to score and prioritize sales leads based on their likelihood to convert, improving sales efficiency. Questionnaire Completion: Based on your history and data, automate the completion of buyer questionnaires. Customer Relationship Management: Automate the management of customer interactions and data, enhancing relationship building and sales performance.",
    image: "https://images.unsplash.com/photo-1556742521-9713bf272865?q=80&w=1200&auto=format&fit=crop",
    icon: (
      <svg className="w-6 h-6 text-[#35d399]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    )
  },
  {
    title: "Research & Development",
    description: "Innovation Management: Use AI to identify emerging trends and technologies, driving innovation and competitive advantage. Data Analysis: Automate the analysis of research data, providing insights and accelerating the development process. Collaboration Tools: Implement AI-driven collaboration tools to enhance communication and knowledge sharing among R&D teams.",
    image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=1200&auto=format&fit=crop",
    icon: (
      <svg className="w-6 h-6 text-[#35d399]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
      </svg>
    )
  },
  {
    title: "Life Sciences",
    description: "Drug Discovery and Development: Accelerate the identification and development of new drugs through advanced data analysis and simulation. Clinical Trial Optimization: Optimize clinical trial processes by automating data collection, analysis, and compliance monitoring. Funding: Supporting the search for and securing of non-dilutive funding.",
    image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=1200&auto=format&fit=crop",
    icon: (
      <svg className="w-6 h-6 text-[#35d399]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
      </svg>
    )
  },
  {
    title: "Mergers & Acquisitions",
    description: "Due Diligence: Automate the due diligence process by analyzing financial, legal, and operational data, identifying potential risks and opportunities. Regulatory Compliance: Ensure compliance with regulatory requirements throughout the M&A process. Synergy Identification: Identify potential synergies between merging companies (analyze operational, financial, and market data to uncover opportunities for cost savings, revenue enhancement, and process improvements).",
    image: "https://images.unsplash.com/photo-1553729459-efe14ef6055d?q=80&w=1200&auto=format&fit=crop",
    icon: (
      <svg className="w-6 h-6 text-[#35d399]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
      </svg>
    )
  },
  {
    title: "Cybersecurity",
    description: "Threat Detection and Response: Automate the detection and response to cybersecurity threats, minimizing impact and improving security posture. Vulnerability Management: Identify and prioritize vulnerabilities, providing remediation steps to enhance security. Incident Analysis and Reporting: Automate the analysis of cybersecurity incidents and generate detailed reports for continuous improvement.",
    image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1200&auto=format&fit=crop",
    icon: (
      <svg className="w-6 h-6 text-[#35d399]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    )
  }
];

const benefits = [
  {
    title: "Proven Results",
    description: "Our AI agents have delivered measurable improvements across industries, from 50% reduction in processing time to 80% increase in accuracy.",
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    )
  },
  {
    title: "Industry Expertise",
    description: "25+ years of experience working with enterprises across multiple sectors, understanding unique challenges and requirements.",
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
      </svg>
    )
  },
  {
    title: "Rapid Deployment",
    description: "Pre-built agents and proven methodologies enable quick deployment, often achieving value in weeks rather than months.",
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    )
  },
  {
    title: "Scalable Solutions",
    description: "Our AI agents scale with your business, from pilot projects to enterprise-wide deployments handling millions of transactions.",
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
      </svg>
    )
  }
];

export const dynamic = 'force-static';

export default function UseCasesPage() {
  const callToActionData = {
    title: "Ready to Transform Your Business Operations?",
    description: "Discover how AI agents can revolutionize your workflows and drive measurable results across your organization.",
    subTitle: "Get Started",
    features: [
      {
        title: "Industry Expertise",
        color: "indigo" as const,
        description: "Leverage 25+ years of cross-industry experience to implement AI solutions tailored to your sector."
      },
      {
        title: "Proven ROI",
        color: "sky" as const,
        description: "Our customers report 50-80% efficiency improvements and measurable cost savings within months."
      },
      {
        title: "Rapid Implementation",
        color: "pink" as const,
        description: "Pre-built use cases and proven methodologies enable quick deployment and faster time to value."
      },
      {
        title: "Ongoing Support",
        color: "violet" as const,
        description: "Dedicated support team ensures your AI agents continue delivering value as your business evolves."
      }
    ],
    cards: [
      {
        name: "Explore Use Cases",
        subtitle: "Find Your Solution",
        description: "Browse our comprehensive library of use cases to find AI solutions tailored to your industry and business needs.",
        buttonText: "View All Use Cases",
        buttonLink: "#use-cases",
        theme: "light" as const
      },
      {
        name: "Custom Solution",
        subtitle: "Build Together",
        description: "Work with our expert team to develop custom AI agents designed specifically for your unique requirements.",
        buttonText: "Contact Us",
        buttonLink: "/contact",
        theme: "dark" as const
      }
    ]
  };

  const heroContent = {
    subtitle: {
      mobile: "Real-World AI Applications",
      desktop: "Industry-Specific AI Use Cases for Enterprise Success"
    },
    heading: "Transform your operations with proven AI solutions across industries and business functions.",
    features: [
      {
        icon: (
          <svg className="size-8 flex-none stroke-current text-gray-400" fill="none" viewBox="0 0 32 32">
            <path d="M8 16l8-8 8 8M8 24l8-8 8 8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path>
          </svg>
        ),
        label: "12+ Industries"
      },
      {
        icon: (
          <svg className="size-8 flex-none stroke-current text-gray-400" fill="none" viewBox="0 0 32 32">
            <circle cx="16" cy="16" r="12" strokeWidth="2"></circle>
            <path d="M12 16l3 3 5-5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path>
          </svg>
        ),
        label: "Proven Results"
      },
      {
        icon: (
          <svg className="size-8 flex-none stroke-current text-gray-400" fill="none" viewBox="0 0 32 32">
            <path d="M6 12l10-6 10 6M6 20l10 6 10-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path>
            <path d="M6 12v8M16 6v8M26 12v8" strokeWidth="2" strokeLinecap="round"></path>
          </svg>
        ),
        label: "Enterprise Ready"
      }
    ],
    description: "Explore real-world applications of AI agents across various industries and business functions. Each use case is backed by our 25+ years of expertise and proven track record of delivering measurable business value.",
    cta: {
      primary: {
        label: "Explore Use Cases",
        href: "#use-cases"
      },
      secondary: {
        label: "Contact Us",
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
      
      {/* Benefits Section */}
      <section className="isolate mt-40">
        <div className="line-y px-4 py-2 sm:px-2">
          <p className="text-[#35d399] font-mono text-[0.8125rem]/6 font-medium tracking-widest text-pretty uppercase lg:absolute lg:top-0 lg:-left-10 lg:origin-bottom-right lg:-translate-x-full lg:-translate-y-full lg:-rotate-90 lg:pr-2">
            Why Choose Us
          </p>
          <h2 className="max-w-3xl text-3xl font-medium tracking-tight text-pretty md:text-2.5xl/14">
            Proven Track Record Across Industries
          </h2>
          <p className="mt-4 max-w-2xl text-base/7 text-gray-600">
            We bring 25+ years of expertise and a proven methodology to help you succeed with AI agents.
          </p>
        </div>

        <div className="relative mt-12">
          <div className="pointer-events-none absolute inset-0 z-10 grid grid-cols-1 gap-10 max-sm:hidden sm:grid-cols-2 lg:grid-cols-4">
            <div className="border-r border-gray-950/5"></div>
            <div className="border-l border-gray-950/5 lg:border-x"></div>
            <div className="border-l border-gray-950/5 max-lg:hidden"></div>
            <div className="border-l border-gray-950/5 max-lg:hidden"></div>
          </div>
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit, index) => (
              <div key={index} className="flex flex-col group">
                <div className="relative p-2">
                  <div className="flex flex-col items-start gap-4">
                    <div className="text-[#35d399]">
                      {benefit.icon}
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-gray-900 group-hover:text-[#35d399] transition-colors">{benefit.title}</h3>
                      <p className="mt-2 text-sm text-gray-600">{benefit.description}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases Grid Section */}
      <section className="isolate mt-40" id="use-cases">
        <div className="line-y px-4 py-2 sm:px-2">
          <p className="text-[#35d399] font-mono text-[0.8125rem]/6 font-medium tracking-widest text-pretty uppercase lg:absolute lg:top-0 lg:-left-10 lg:origin-bottom-right lg:-translate-x-full lg:-translate-y-full lg:-rotate-90 lg:pr-2">
            Use Cases
          </p>
          <h2 className="max-w-3xl text-3xl font-medium tracking-tight text-pretty md:text-2.5xl/14">
            AI Solutions Across Industries
          </h2>
          <p className="mt-4 max-w-2xl text-base/7 text-gray-600">
            Discover how AI agents are transforming operations across various industries and business functions.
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
                Industry Applications
              </h3>
            </div>
            <ul className="grid grid-cols-1 gap-10 sm:grid-cols-2 sm:max-md:gap-x-5 lg:grid-cols-3 xl:grid-cols-4">
              {useCases.map((useCase, index) => (
                <UseCaseCard 
                  key={index}
                  {...useCase}
                />
              ))}
            </ul>
          </section>
        </div>
      </section>

      <CallToActionSection {...callToActionData} className="mt-20" />
    </div>
  );
}
