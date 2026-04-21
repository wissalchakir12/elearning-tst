import React from 'react';
import type { FAQSectionProps } from '@/components/sections/FAQSection';

export const featuredUseCases = {
  title: "Real-World Applications of GenAI & AI Agents",
  subTitle: "USE CASES",
  description: "Industry-specific solutions that demonstrate the power and versatility of AI agents across different sectors.",
  useCases: [
    {
      title: "Legal & Compliance",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
          <path d="m9 11 3 3L22 4"></path>
        </svg>
      ),
      items: [
        "Contract Analysis and Management: Automate the review and management of contracts, ensuring compliance with legal standards and identifying potential risks.",
        "Regulatory Compliance Monitoring: Continuously monitor and analyze regulatory changes, providing real-time updates and ensuring organizational compliance.",
        "Regulation Matching: Compare regulations and internal policies to ensure compatibility and adjust control policies."
      ]
    },
    {
      title: "Customer Support",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z"></path>
          <path d="M21 16v2a4 4 0 0 1-4 4h-5"></path>
        </svg>
      ),
      items: [
        "Automated Response Systems: Implement AI-driven chatbots to handle common customer inquiries, providing instant responses and freeing up human agents for complex issues.",
        "Sentiment Analysis: Analyze customer feedback and interactions to gauge sentiment and improve service quality.",
        "Personalized Support: Use AI to provide personalized support recommendations based on customer history and preferences."
      ]
    },
    {
      title: "Human Resources",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
          <circle cx="9" cy="7" r="4"></circle>
          <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
          <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
        </svg>
      ),
      items: [
        "Recruitment Automation: Automate the screening and shortlisting of candidates, ensuring a faster and more efficient hiring process.",
        "Employee Onboarding: Streamline the onboarding process with automated workflows and personalized training programs.",
        "Performance Management: Use AI to analyze employee performance data and provide actionable insights for development and improvement."
      ]
    },
    {
      title: "Financial institutions",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="3" x2="21" y1="22" y2="22"></line>
          <line x1="6" x2="6" y1="18" y2="11"></line>
          <line x1="10" x2="10" y1="18" y2="11"></line>
          <line x1="14" x2="14" y1="18" y2="11"></line>
          <line x1="18" x2="18" y1="18" y2="11"></line>
          <polygon points="12 2 20 7 4 7"></polygon>
        </svg>
      ),
      items: [
        "Fraud Detection: Implement AI to detect and prevent fraudulent activities by analyzing transaction patterns and identifying anomalies.",
        "Risk Management: Use AI to assess and manage financial risks, providing real-time insights and predictive analytics.",
        "Regulatory Compliance: Ensure compliance with financial regulations and reporting requirements."
      ]
    },
    {
      title: "Procurement",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"></path>
          <path d="M15 18H9"></path>
          <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"></path>
          <circle cx="17" cy="18" r="2"></circle>
          <circle cx="7" cy="18" r="2"></circle>
        </svg>
      ),
      items: [
        "Supplier Evaluation: Automate the evaluation and selection of suppliers based on defined criteria during a RFP process or based on performance data.",
        "Spend Analysis: Analyze procurement data to identify cost-saving opportunities and optimize spending.",
        "Contract Management: Streamline the management of procurement contracts, ensuring compliance and mitigating risks."
      ]
    },
    {
      title: "IT Services",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect width="14" height="8" x="5" y="2" rx="2"></rect>
          <rect width="20" height="8" x="2" y="14" rx="2"></rect>
          <path d="M6 18h2"></path>
          <path d="M12 18h6"></path>
        </svg>
      ),
      items: [
        "Incident Management: Automate the detection and resolution of IT incidents, reducing downtime and improving service quality.",
        "Predictive Maintenance: Use AI to predict and prevent potential IT system failures, ensuring continuous operation.",
        "Knowledge Management: Maintain a centralized repository of IT knowledge and best practices."
      ]
    },
    {
      title: "Marketing Teams",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8.8 20v-4.1l1.9.2a2.3 2.3 0 0 0 2.164-2.1V8.3A5.37 5.37 0 0 0 2 8.25c0 2.8.656 3.054 1 4.55a5.77 5.77 0 0 1 .029 2.758L2 20"></path>
          <path d="M19.8 17.8a7.5 7.5 0 0 0 .003-10.603"></path>
          <path d="M17 15a3.5 3.5 0 0 0-.025-4.975"></path>
        </svg>
      ),
      items: [
        "Customer Segmentation: Use AI to segment customers based on behavior and preferences, enabling targeted marketing campaigns.",
        "Content Personalization: Automate the creation and delivery of personalized marketing content to enhance customer engagement.",
        "Campaign Performance Analysis: Analyze marketing campaign data to measure effectiveness and optimize future strategies."
      ]
    },
    {
      title: "Sales",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect width="18" height="18" x="3" y="3" rx="2"></rect>
          <path d="m15 9-6 6"></path>
          <path d="M9 9h.01"></path>
          <path d="M15 15h.01"></path>
        </svg>
      ),
      items: [
        "Lead Scoring: Use AI to score and prioritize sales leads based on their likelihood to convert, improving sales efficiency.",
        "Questionnaire Completion: Based on your history and data, automate the completion of buyer questionnaires.",
        "Customer Relationship Management: Automate the management of customer interactions and data, enhancing relationship building and sales performance."
      ]
    },
    {
      title: "Research & Development",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"></path>
          <path d="M8.5 2h7"></path>
          <path d="M7 16h10"></path>
        </svg>
      ),
      items: [
        "Innovation Management: Use AI to identify emerging trends and technologies, driving innovation and competitive advantage.",
        "Data Analysis: Automate the analysis of research data, providing insights and accelerating the development process.",
        "Collaboration Tools: Implement AI-driven collaboration tools to enhance communication and knowledge sharing among R&D teams."
      ]
    },
    {
      title: "Life Sciences",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 18h8"></path>
          <path d="M3 22h18"></path>
          <path d="M14 22a7 7 0 1 0 0-14h-1"></path>
          <path d="M9 14h2"></path>
          <path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z"></path>
          <path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3"></path>
        </svg>
      ),
      items: [
        "Drug Discovery and Development: Accelerate the identification and development of new drugs through advanced data analysis and simulation.",
        "Clinical Trial Optimization: Optimize clinical trial processes by automating data collection, analysis, and compliance monitoring.",
        "Funding: Supporting the search for and securing of non-dilutive funding."
      ]
    },
    {
      title: "Mergers & Acquisitions",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m8 6 4-4 4 4"></path>
          <path d="M12 2v10.3a4 4 0 0 1-1.172 2.872L4 22"></path>
          <path d="m20 22-5-5"></path>
        </svg>
      ),
      items: [
        "Due Diligence: Automate the due diligence process by analyzing financial, legal, and operational data, identifying potential risks and opportunities.",
        "Regulatory Compliance: Ensure compliance with regulatory requirements throughout the M&A process.",
        "Synergy Identification: Identify potential synergies between merging companies (analyze operational, financial, and market data to uncover opportunities for cost savings, revenue enhancement, and process improvements)."
      ]
    },
    {
      title: "Cybersecurity",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path>
          <path d="M12 8v4"></path>
          <path d="M12 16h.01"></path>
        </svg>
      ),
      items: [
        "Threat Detection and Response: Automate the detection and response to cybersecurity threats, minimizing impact and improving security posture.",
        "Vulnerability Management: Identify and prioritize vulnerabilities, providing remediation steps to enhance security.",
        "Incident Analysis and Reporting: Automate the analysis of cybersecurity incidents and generate detailed reports for continuous improvement."
      ]
    }
  ]
};

export const homepageContent = {
  hero: {
    subtitle: {
      mobile: "Enterprise AI Agents Platform",
      desktop: "Enterprise AI Agents Platform"
    },
    heading: "AI Softwares designed custom made for each of your business process",
    features: [
      {
        icon: (
          <svg className="size-8 flex-none stroke-current text-gray-400" fill="none">
            <circle cx="16" cy="16" r="12" strokeWidth="2"></circle>
            <path d="M16 8v8m-4-4h8" strokeWidth="2" strokeLinecap="round"></path>
          </svg>
        ),
        label: "Multi-LLM"
      },
      {
        icon: (
          <svg className="size-8 flex-none stroke-current text-gray-400" fill="none">
            <rect x="4" y="4" width="24" height="24" rx="2" strokeWidth="2"></rect>
            <path d="M16 2v4M16 26v4M4 16h4M26 16h4" strokeWidth="2" strokeLinecap="round"></path>
          </svg>
        ),
        label: "Custom made"
      },
      {
        icon: (
          <svg className="size-8 flex-none stroke-current text-gray-400" fill="none">
            <path d="M8 8h16M8 16h16M8 24h16" strokeWidth="2" strokeLinecap="round"></path>
          </svg>
        ),
        label: "Enterprise Ready"
      }
    ],
    description: "Unlock the power Agentic AI tailored to your business requirements, enhanced by cross-disciplinary expertise, and powered by the most advanced LLMs. Where you're not married to any single model or provider.",
    cta: {
  
      primary: {
        label: "Test AI Agents NOW",
        href: "/agents",
        className: "btn-brand-green-hover",
        style: {
          backgroundColor: '#34d399',
        }
      }
    }
  },

  tabs: [
    {
      id: "capabilities",
      label: "Capabilities",
      title: "Empower Your Team with Cutting-Edge Capabilities",
      description: "Discover powerful AI tools and features designed to transform how your organization works with artificial intelligence.",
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
      targetPositions: [900, 750, 750, 1200],
      items: [
        {
          title: "AI Agents for Complex Chain-of-Thought Sequences",
          description: "Use agents to execute complex, multistep tasks efficiently. Users can use agents shared by others, or create their own agents by adding capabilities to LLM (like websearch, calculations, API calls...). Expert users can create and share custom agents.",
          image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=1200&auto=format&fit=crop",
          icon: "🤖"
        },
        {
          title: "Multi-LLM Chat",
          description: "Engage in conversations using multiple Large Language Models to get diverse and comprehensive responses. All the features are accessible through a web browser and API. AI Agents can also be used in the chat combined with LLM functionalities.",
          image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=1200&auto=format&fit=crop",
          icon: "💬"
        },
        {
          title: "Multi-Models RAG",
          description: "Upload your documents, websites, or link to your drives to create document collections and then utilize agents to ensure accurate information search and reliable content creation.",
          image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1200&auto=format&fit=crop",
          icon: "📚"
        },
        {
          title: "Multi-Questions Batch",
          description: "Handle multiple queries simultaneously, saving time and increasing productivity across your entire organization.",
          image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1200&auto=format&fit=crop",
          icon: "⚡"
        },
        {
          title: "Collaborate in a Click",
          description: "Share your work and insights in a click, with other users within your organization to collaborate efficiently in a drive-style portal.",
          image: "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=1200&auto=format&fit=crop",
          icon: "🤝"
        },
        {
          title: "Complex Agent Customization",
          description: "Expert users can customize complex AI to provide a perfectly specialized response to the most specific use cases, leveraging the best capabilities of generative AI, without the need to train or fine-tune a LLM.",
          image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=1200&auto=format&fit=crop",
          icon: "⚙️"
        },
        {
          title: "Multimodality",
          description: "Support for various types of data input and output, including text and images, making it versatile for different business needs.",
          image: "https://images.unsplash.com/photo-1633412802994-5c058f151b66?q=80&w=1200&auto=format&fit=crop",
          icon: "🎨"
        },
        {
          title: "Enterprise Use Cases & Agents Store",
          description: "Access a library of ready-to-use agents and use cases tailored to your organization. This populated store helps spread best practices and ensures no one runs out of ideas, fostering adoption and cultural integration.",
          image: "https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=1200&auto=format&fit=crop",
          icon: "📦"
        }
      ]
    },
    {
      id: "use-cases",
      label: "Use Cases",
      title: "Real-World Applications of GenAI & AI Agents",
      description: "Industry-specific solutions that demonstrate the power and versatility of AI agents across different sectors.",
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
      targetPositions: [900, 750, 750, 1200],
      items: [
        {
          title: "Legal & Compliance",
          description: "Contract Analysis and Management: Automate the review and management of contracts, ensuring compliance with legal standards and identifying potential risks. Regulatory Compliance Monitoring: Continuously monitor and analyze regulatory changes. Regulation Matching: Compare regulations and internal policies.",
          image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?q=80&w=1200&auto=format&fit=crop",
          icon: "⚖️"
        },
        {
          title: "Customer Support",
          description: "Automated Response Systems: Implement AI-driven chatbots to handle common customer inquiries. Sentiment Analysis: Analyze customer feedback and interactions to gauge sentiment. Personalized Support: Use AI to provide personalized support recommendations.",
          image: "https://images.unsplash.com/photo-1596524430615-b46475ddff6e?q=80&w=1200&auto=format&fit=crop",
          icon: "💁"
        },
        {
          title: "Human Resources",
          description: "Recruitment Automation: Automate the screening and shortlisting of candidates. Employee Onboarding: Streamline the onboarding process with automated workflows. Performance Management: Use AI to analyze employee performance data.",
          image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?q=80&w=1200&auto=format&fit=crop",
          icon: "👥"
        },
        {
          title: "Financial Institutions",
          description: "Fraud Detection: Implement AI to detect and prevent fraudulent activities by analyzing transaction patterns. Risk Management: Use AI to assess and manage financial risks. Regulatory Compliance: Ensure compliance with financial regulations.",
          image: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?q=80&w=1200&auto=format&fit=crop",
          icon: "💰"
        },
        {
          title: "Procurement",
          description: "Supplier Evaluation: Automate the evaluation and selection of suppliers based on defined criteria. Spend Analysis: Analyze procurement data to identify cost-saving opportunities. Contract Management: Streamline the management of procurement contracts.",
          image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=1200&auto=format&fit=crop",
          icon: "📊"
        },
        {
          title: "IT Services",
          description: "Incident Management: Automate the detection and resolution of IT incidents. Predictive Maintenance: Use AI to predict and prevent potential IT system failures. Knowledge Management: Maintain a centralized repository of IT knowledge.",
          image: "https://images.unsplash.com/photo-1551434678-e076c223a692?q=80&w=1200&auto=format&fit=crop",
          icon: "🖥️"
        },
        {
          title: "Marketing Teams",
          description: "Customer Segmentation: Use AI to segment customers based on behavior and preferences. Content Personalization: Automate the creation and delivery of personalized marketing content. Campaign Performance Analysis: Analyze marketing campaign data.",
          image: "https://images.unsplash.com/photo-1533750516457-a7f992034fec?q=80&w=1200&auto=format&fit=crop",
          icon: "📱"
        },
        {
          title: "Sales",
          description: "Lead Scoring: Use AI to score and prioritize sales leads based on their likelihood to convert. Questionnaire Completion: Based on your history and data, automate the completion of buyer questionnaires. Customer Relationship Management: Automate the management of customer interactions.",
          image: "https://images.unsplash.com/photo-1556742521-9713bf272865?q=80&w=1200&auto=format&fit=crop",
          icon: "💼"
        },
        {
          title: "Research & Development",
          description: "Innovation Management: Use AI to identify emerging trends and technologies. Data Analysis: Automate the analysis of research data. Collaboration Tools: Implement AI-driven collaboration tools to enhance communication.",
          image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=1200&auto=format&fit=crop",
          icon: "🔬"
        },
        {
          title: "Life Sciences",
          description: "Drug Discovery and Development: Accelerate the identification and development of new drugs. Clinical Trial Optimization: Optimize clinical trial processes. Funding: Supporting the search for and securing of non-dilutive funding.",
          image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=1200&auto=format&fit=crop",
          icon: "💊"
        },
        {
          title: "Mergers & Acquisitions",
          description: "Due Diligence: Automate the due diligence process by analyzing financial, legal, and operational data. Regulatory Compliance: Ensure compliance with regulatory requirements. Synergy Identification: Identify potential synergies between merging companies.",
          image: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?q=80&w=1200&auto=format&fit=crop",
          icon: "🤝"
        },
        {
          title: "Cybersecurity",
          description: "Threat Detection and Response: Automate the detection and response to cybersecurity threats. Vulnerability Management: Identify and prioritize vulnerabilities. Incident Analysis and Reporting: Automate the analysis of cybersecurity incidents.",
          image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1200&auto=format&fit=crop",
          icon: "🔒"
        }
      ]
    },
    {
      id: "features",
      label: "Features",
      title: "Experience AI Made Real",
      description: "Enterprise-grade features designed for security, scalability, and collaboration at the highest standards.",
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
      targetPositions: [900, 750, 750, 1200],
      items: [
        {
          title: "Future-Proof and Cost-Effective",
          description: "Multi-LLM support ensures you are prepared for future advancements while being cost-effective. Switch between different Large Language Models based on your specific needs and budget.",
          image: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?q=80&w=1200&auto=format&fit=crop",
          icon: "🔄"
        },
        {
          title: "Multi-Cloud Support",
          description: "Compatible with various cloud platforms, providing flexibility, scalability and security at your standards. Deploy on AWS, Azure, Google Cloud, or your private cloud infrastructure.",
          image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1200&auto=format&fit=crop",
          icon: "☁️"
        },
        {
          title: "Custom made Certified Security",
          description: "Ensures compliance with high security and information management standards. Your data is protected with enterprise-grade encryption and access controls that meet international security requirements.",
          image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=1200&auto=format&fit=crop",
          icon: "🔐"
        },
        {
          title: "Collaboration and Monitoring",
          description: "Supports team collaboration and provides real-time usage monitoring from an administrator area. Track performance, usage metrics, and team productivity with comprehensive analytics dashboards.",
          image: "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=1200&auto=format&fit=crop",
          icon: "📊"
        }
      ]
    }
  ],

  testimonials: [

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
  ],

  pricing: {
    title: "Get in touch for a tailored pricing",
    description: "Contact us to discuss your specific needs and requirements and get a personalized plan.",
    subTitle: "Pricing",
    features: [
      {
        title: "Enterprise AI Agents",
        color: "indigo",
        description: "Access to our comprehensive AI agent platform with multi-LLM support, RAG capabilities, and custom agent creation tools."
      },
      {
        title: "Guardrails",
        color: "sky",
        description: "Implement comprehensive guardrails to ensure safe, ethical, and reliable AI agent operations."
      },
      {
        title: "Multi-Cloud Deployment",
        color: "pink",
        description: "Deploy on AWS, Azure, Google Cloud, or your own private infrastructure with full flexibility and control."
      },
      {
        title: "Dedicated Support",
        color: "violet",
        description: "Priority support with SLA guarantees, onboarding assistance, training, and ongoing technical support from our expert team."
      }
    ],
    plans: [
      {
        name: "Enterprise",
        description: "For organizations ready to transform with AI.",
        price: "Custom",
        features: [
          {
            title: "Tailored to your needs",
            description: "Custom pricing based on your organization's size, usage requirements, and deployment preferences."
          }
        ],
        buttonText: "Contact Sales",
        buttonLink: "/contact",
        theme: "light" as const
      },
      {
        name: "Enterprise Plus",
        description: "For large-scale deployments.",
        price: "Custom",
        features: [
          {
            title: "White-glove service",
            description: "Includes dedicated account management, custom integrations, and priority feature development."
          }
        ],
        buttonText: "Contact Sales",
        buttonLink: "/contact",
        theme: "dark" as const
      }
    ]
  },

  callToAction: {
    title: "Ready to Transform Your Business with AI?",
    description: "Join leading enterprises who trust TalentPerformer to power their AI initiatives. Get started today.",
    subTitle: "Get Started",
    features: [
      {
        title: "Enterprise AI Agents",
        color: "indigo",
        description: "Access to our comprehensive AI agent platform with multi-LLM support, RAG capabilities, and custom agent creation tools."
      },
      {
        title: "Guardrails",
        color: "sky",
        description: "Implement comprehensive guardrails to ensure safe, ethical, and reliable AI agent operations."
      },
      {
        title: "Multi-Cloud Deployment",
        color: "pink",
        description: "Deploy on AWS, Azure, Google Cloud, or your own private infrastructure with full flexibility and control."
      },
      {
        title: "Dedicated Support",
        color: "violet",
        description: "Priority support with SLA guarantees, onboarding assistance, training, and ongoing technical support from our expert team."
      }
    ],
    cards: [
      {
        name: "Become an AI Engineer",
        subtitle: "For IT profiles",
        description: "Enroll now in our next AI Engineering bootcamp",
        buttonText: "Register",
        buttonLink: "https://app.youform.com/forms/fz1rnc9b",
        theme: "light" as const
      },
      {
        name: "Enterprise Solution",
        subtitle: "Scale with Confidence",
        description: "For large-scale AI deployments. Get dedicated support, custom integrations, and priority feature development.",
        buttonText: "Get Started",
        buttonLink: "/contact",
        theme: "dark" as const
      }
    ]
  },

  faq: {
    title: "Frequently asked questions",
    description: "Have questions? We have answers. If you can't find what you're looking for, contact our team.",
    categories: [
      {
        title: "Platform & Features",
        items: [
          {
            title: "What AI models do you support?",
            content: "We support all major Large Language Models including GPT-4, Claude, Gemini, and open-source models. You can switch between models based on your specific use case and requirements."
          },
          {
            title: "Can I create custom AI agents?",
            content: "Absolutely! Our platform allows expert users to create custom AI agents tailored to your specific business needs without requiring ML expertise or model training."
          },
          {
            title: "What kind of support do you provide?",
            content: "Enterprise customers receive dedicated support with SLA guarantees, including onboarding assistance, training, and ongoing technical support from our team of experts."
          }
        ]
      },
      {
        title: "Security & Deployment",
        items: [
          {
            title: "Is my data secure?",
            content: "Yes, we are Custom made certified and implement enterprise-grade security measures. Your data is encrypted at rest and in transit, with strict access controls and compliance with international data protection regulations."
          },
          {
            title: "Do you offer on-premise deployment?",
            content: "Yes, we support multi-cloud and on-premise deployments. You can deploy our platform on AWS, Azure, Google Cloud, or your own private infrastructure."
          },
          {
            title: "How does pricing work?",
            content: "Pricing is customized based on your organization's size, usage requirements, and deployment preferences. Contact us for a tailored quote that fits your specific needs."
          }
        ]
      }
    ]
  } as FAQSectionProps
};
