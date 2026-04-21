import type { Metadata } from "next";
import { fontBody, fontDisplay } from "@/lib/fonts";
import "./globals.css";
import { ThemeShell } from "./ThemeShell";

export const metadata: Metadata = {
  metadataBase: new URL('https://talentperformers-agentstore.s3-website.eu-north-1.amazonaws.com'),
  title: {
    default: "TalentPerformers - Enterprise AI Agents Platform | GenAI Solutions",
    template: "%s | TalentPerformers"
  },
  description: "Transform your operations with proven AI agents across industries. 25+ years of expertise in GenAI & AI agents delivering measurable business results. Custom made certified, multi-cloud deployment.",
  keywords: [
    "AI agents",
    "GenAI",
    "artificial intelligence",
    "enterprise AI",
    "machine learning",
    "automation",
    "AI platform",
    "business intelligence",
    "RAG",
    "LLM",
    "GPT-4",
    "Claude",
    "AI solutions",
    "digital transformation",
    "AI consulting",
    "contract analysis",
    "regulatory compliance",
    "customer support AI",
    "HR automation",
    "financial AI",
    "cybersecurity AI",
    "Custom made"
  ],
  authors: [{ name: "TalentPerformers" }],
  creator: "TalentPerformers",
  publisher: "TalentPerformers",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://talentperformers-agentstore.s3-website.eu-north-1.amazonaws.com",
    siteName: "TalentPerformers",
    title: "TalentPerformers - Enterprise AI Agents Platform",
    description: "Transform your operations with proven AI agents across industries. 25+ years of expertise delivering measurable business results.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "TalentPerformers - Enterprise AI Agents Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TalentPerformers - Enterprise AI Agents Platform",
    description: "Transform your operations with proven AI agents across industries. 25+ years of expertise delivering measurable business results.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    // google: "your-google-verification-code", // Add when you have it
    // yandex: "your-yandex-verification-code", // Add when you have it
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "TalentPerformers",
    "url": "https://talentperformers-agentstore.s3-website.eu-north-1.amazonaws.com",
    "logo": "https://talentperformers-agentstore.s3-website.eu-north-1.amazonaws.com/tp.webp",
    "description": "Enterprise AI Agents Platform with 25+ years of expertise delivering measurable business results across industries.",
    "foundingDate": "2000",
    "sameAs": [
      // Add your social media profiles here when available
    ],
    "offers": {
      "@type": "Offer",
      "itemOffered": {
        "@type": "Service",
        "name": "Enterprise AI Agents Platform",
        "description": "Pre-built and customizable AI agents for enterprise automation across industries"
      }
    },
    "areaServed": "Worldwide",
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "AI Agents",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Legal & Compliance AI Agents",
            "description": "Contract analysis, regulatory compliance monitoring, and regulation matching"
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Financial AI Agents",
            "description": "Fraud detection, risk management, and regulatory compliance"
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "HR Automation Agents",
            "description": "Recruitment automation, employee onboarding, and performance management"
          }
        }
      ]
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "Sales",
      "url": "https://talentperformers-agentstore.s3-website.eu-north-1.amazonaws.com/contact"
    }
  };

  return (
    <html
      lang="en"
      className={`scroll-smooth ${fontDisplay.variable} ${fontBody.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="font-sans bg-app-bg text-app-text antialiased [overflow-anchor:none] selection:bg-app-primary-soft selection:text-app-heading dark:selection:bg-emerald-900/40 dark:selection:text-emerald-50">
        <ThemeShell>{children}</ThemeShell>
      </body>
    </html>
  );
}
