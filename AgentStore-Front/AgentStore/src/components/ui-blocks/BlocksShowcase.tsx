"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import React from "react";

// Mock data for different hero section designs
const heroBlocks = [
  {
    id: "hero-1",
    name: "Centered with background image",
    preview: (
      <div className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-md p-10 flex flex-col items-center justify-center text-center h-full">
        <div className="text-sm mb-3 uppercase tracking-wide font-medium opacity-75">Introducing</div>
        <h2 className="text-2xl sm:text-3xl font-bold mb-4">A beautiful way to showcase your product</h2>
        <p className="text-sm opacity-80 mb-6 max-w-md">Get started with our intuitive platform and transform your business today.</p>
        <div className="flex flex-wrap gap-3 justify-center">
          <div className="bg-white text-indigo-600 px-4 py-2 rounded-md font-medium text-sm">Get started</div>
          <div className="bg-transparent border border-white px-4 py-2 rounded-md font-medium text-sm">Learn more</div>
        </div>
      </div>
    )
  },
  {
    id: "hero-2",
    name: "Split with image",
    preview: (
      <div className="rounded-md overflow-hidden flex flex-col md:flex-row h-full">
        <div className="bg-zinc-100 p-8 flex flex-col justify-center md:w-1/2">
          <h2 className="text-2xl font-bold text-zinc-900 mb-4">Transform your workflow</h2>
          <p className="text-sm text-zinc-600 mb-6">Streamline your process and boost productivity with our comprehensive suite of tools.</p>
          <div className="flex flex-wrap gap-3">
            <div className="bg-zinc-900 text-white px-4 py-2 rounded-md font-medium text-sm">Get started</div>
            <div className="bg-white border border-zinc-300 px-4 py-2 rounded-md font-medium text-sm text-zinc-700">View demo</div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-blue-100 to-indigo-200 md:w-1/2 p-6 flex items-center justify-center">
          <div className="w-full h-full bg-white/30 backdrop-blur-sm rounded-lg flex items-center justify-center">
            IMAGE PREVIEW
          </div>
        </div>
      </div>
    )
  },
  {
    id: "hero-3",
    name: "With video background",
    preview: (
      <div className="relative rounded-md overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-900/80 to-zinc-900/40 z-10"></div>
        <div className="bg-zinc-800 absolute inset-0 flex items-center justify-center text-zinc-500">
          VIDEO BACKGROUND
        </div>
        <div className="relative z-20 p-10 text-white">
          <h2 className="text-3xl font-bold mb-4">Captivate your audience</h2>
          <p className="text-sm opacity-80 mb-6 max-w-md">Engage visitors with stunning motion backgrounds that make your site unforgettable.</p>
          <div className="flex flex-wrap gap-3">
            <div className="bg-white text-zinc-900 px-4 py-2 rounded-md font-medium text-sm">Join now</div>
            <div className="bg-transparent border border-white px-4 py-2 rounded-md font-medium text-sm">Learn more</div>
          </div>
        </div>
      </div>
    )
  }
];

// Example CTA section blocks
const ctaBlocks = [
  {
    id: "cta-1",
    name: "Simple centered",
    preview: (
      <div className="bg-zinc-900 text-white rounded-md p-10 flex flex-col items-center justify-center text-center h-full">
        <h2 className="text-2xl sm:text-3xl font-bold mb-4">Ready to get started?</h2>
        <p className="text-sm opacity-80 mb-6 max-w-md">Join thousands of satisfied customers already using our platform.</p>
        <div className="flex flex-wrap gap-3 justify-center">
          <div className="bg-white text-zinc-900 px-4 py-2 rounded-md font-medium text-sm">Sign up now</div>
          <div className="bg-transparent border border-white px-4 py-2 rounded-md font-medium text-sm">Contact sales</div>
        </div>
      </div>
    )
  },
  {
    id: "cta-2",
    name: "With background pattern",
    preview: (
      <div className="relative bg-indigo-600 text-white rounded-md p-10 flex flex-col items-center justify-center text-center h-full overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full rotate-12 transform grid grid-cols-6">
            {Array(36).fill(0).map((_, i) => (
              <div key={i} className="border border-white/20"></div>
            ))}
          </div>
        </div>
        <div className="relative z-10">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">Take your business to the next level</h2>
          <p className="text-sm opacity-80 mb-6 max-w-md">Get started today and see the difference our platform can make.</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <div className="bg-white text-indigo-600 px-4 py-2 rounded-md font-medium text-sm">Get started</div>
            <div className="bg-transparent border border-white px-4 py-2 rounded-md font-medium text-sm">Learn more</div>
          </div>
        </div>
      </div>
    )
  }
];

// Pricing section blocks
const pricingBlocks = [
  {
    id: "pricing-1",
    name: "Simple three-tier",
    preview: (
      <div className="bg-white rounded-md p-8 h-full">
        <h2 className="text-xl font-bold text-zinc-900 text-center mb-6">Pricing Plans</h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="border border-zinc-200 rounded-md p-4">
            <div className="text-sm font-medium text-zinc-900 mb-2">Basic</div>
            <div className="text-2xl font-bold text-zinc-900 mb-4">$9<span className="text-sm font-normal text-zinc-500">/month</span></div>
            <ul className="text-xs space-y-2 mb-4">
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                <span>Core features</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                <span>5 projects</span>
              </li>
            </ul>
            <div className="bg-zinc-100 text-zinc-900 text-xs font-medium p-2 rounded text-center">Choose plan</div>
          </div>
          <div className="border-2 border-zinc-900 rounded-md p-4 relative">
            <div className="absolute top-0 right-0 transform translate-y-[-50%] bg-zinc-900 text-white text-xs py-1 px-2 rounded-full">Popular</div>
            <div className="text-sm font-medium text-zinc-900 mb-2">Pro</div>
            <div className="text-2xl font-bold text-zinc-900 mb-4">$29<span className="text-sm font-normal text-zinc-500">/month</span></div>
            <ul className="text-xs space-y-2 mb-4">
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                <span>All Basic features</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                <span>20 projects</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                <span>Priority support</span>
              </li>
            </ul>
            <div className="bg-zinc-900 text-white text-xs font-medium p-2 rounded text-center">Choose plan</div>
          </div>
          <div className="border border-zinc-200 rounded-md p-4">
            <div className="text-sm font-medium text-zinc-900 mb-2">Enterprise</div>
            <div className="text-2xl font-bold text-zinc-900 mb-4">$99<span className="text-sm font-normal text-zinc-500">/month</span></div>
            <ul className="text-xs space-y-2 mb-4">
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                <span>All Pro features</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                <span>Unlimited projects</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                <span>Dedicated support</span>
              </li>
            </ul>
            <div className="bg-zinc-100 text-zinc-900 text-xs font-medium p-2 rounded text-center">Choose plan</div>
          </div>
        </div>
      </div>
    )
  }
];

interface Block {
  id: string;
  name: string;
  preview: React.ReactNode;
}

// Mapping of section types to blocks
const sectionsMap: Record<string, Record<string, Block[]>> = {
  "marketing": {
    "heroes": heroBlocks,
    "cta": ctaBlocks,
    "pricing": pricingBlocks,
    "testimonials": [],
    "stats": [],
    "team": [],
    "faqs": [],
    "footers": [],
    "newsletter": [],
    "headers": [],
    "features": [],
    "contact": []
  },
  "application": {
    "dashboards": [],
    "tables": [],
    "forms": [],
    "lists": [],
    "cards": [],
    "navigation": [],
    "modals": [],
    "dropdowns": [],
    "sidebars": [],
    "alerts": [],
    "tabs": [],
    "settings": []
  },
  "ecommerce": {
    "product-lists": [],
    "product-detail": [],
    "shopping-carts": [],
    "checkout": [],
    "product-categories": [],
    "order-history": [],
    "reviews": [],
    "filters": [],
    "galleries": [],
    "confirmation": [],
    "wishlists": [],
    "comparison": []
  }
};

type BlocksShowcaseProps = {
  category: "marketing" | "application" | "ecommerce";
  section: string;
  title: string;
  description: string;
};

export function BlocksShowcase({ category, section, title, description }: BlocksShowcaseProps) {
  // Add proper type checking
  const categoryData = sectionsMap[category] || {};
  const blocks = categoryData[section] || [];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <section className="bg-zinc-50 py-12 border-b border-zinc-200">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="mb-6">
              <Button asChild variant="ghost" size="sm" className="mb-4">
                <Link href={`/plus/ui-blocks/${category}`} className="flex items-center gap-1">
                  <ChevronLeft className="h-4 w-4" />
                  <span>Back to {category.charAt(0).toUpperCase() + category.slice(1)} UI</span>
                </Link>
              </Button>
              <h1 className="text-3xl font-bold tracking-tight text-zinc-900 mb-4">
                {title}
              </h1>
              <p className="text-lg text-zinc-600">
                {description}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Blocks display */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="space-y-16">
            {blocks.length > 0 ? (
              blocks.map((block, index) => (
                <div key={block.id} className="space-y-8">
                  <div className="border-b border-zinc-200 pb-4">
                    <h2 className="text-xl font-semibold text-zinc-900">{block.name}</h2>
                  </div>

                  <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-6 h-[500px] overflow-hidden">
                    <div className="bg-white rounded-lg border border-zinc-200 shadow-sm h-full overflow-auto">
                      {block.preview}
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        View code
                      </Button>
                      <Button variant="outline" size="sm">
                        Copy HTML
                      </Button>
                    </div>

                    <div>
                      <Button variant="outline" size="sm">
                        Customize
                      </Button>
                    </div>
                  </div>

                  {index < blocks.length - 1 && (
                    <div className="border-t border-zinc-200 my-16"></div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-16">
                <h3 className="text-xl font-medium text-zinc-800 mb-2">No components available</h3>
                <p className="text-zinc-600">This section doesn't have any components yet.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA banner */}
      <section className="py-16 bg-zinc-50 border-t border-zinc-200">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900 mb-4">
              Ready to use these components?
            </h2>
            <p className="text-lg text-zinc-600 mb-8">
              Get lifetime access to all UI blocks, templates, and components with a one-time purchase.
            </p>
            <Button className="bg-zinc-900 hover:bg-zinc-800 py-6 px-8 text-base">
              Get Tailwind Plus
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
