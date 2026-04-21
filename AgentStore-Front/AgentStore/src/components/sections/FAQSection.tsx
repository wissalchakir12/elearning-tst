"use client";

import React from 'react';
import { SectionReveal } from '@/components/motion/SectionReveal';

export interface FAQItem {
  title: string;
  content: string;
}

export interface FAQCategory {
  title: string;
  items: FAQItem[];
}

export interface FAQSectionProps {
  title: string;
  description: string;
  categories: FAQCategory[];
  className?: string;
}   

export function FAQSection({ title, description, categories, className="mt-40" }: FAQSectionProps) {
  return (
    <SectionReveal
      as="section"
      className={`line-y grid scroll-mt-24 grid-cols-1 gap-10 lg:grid-cols-2 ${className}`}
      id="faqs"
    >
      {/* Left Column - Header */}
      <div className="lg:border-r lg:border-app-border/80 dark:lg:border-white/[0.08]">
        <div className="lg:line-b/half max-lg:line-b grid grid-cols-1 gap-y-2 px-4 py-2 sm:px-2">
          <h2 className="min-[105rem]:absolute min-[105rem]:-left-10 min-[105rem]:top-0 min-[105rem]:-translate-x-full min-[105rem]:-translate-y-full min-[105rem]:origin-bottom-right min-[105rem]:-rotate-90 min-[105rem]:pr-2 font-mono text-[0.8125rem]/6 font-medium uppercase tracking-widest text-pretty text-app-muted dark:text-zinc-500">
            Frequently asked questions
          </h2>
          <p className="font-display text-[2.5rem]/none font-semibold tracking-tight text-pretty text-app-heading dark:text-zinc-50">
            {title}
          </p>
        </div>
      </div>

      {/* Right Column - FAQ Categories */}
      <div className="lg:border-l lg:border-app-border/80 dark:lg:border-white/[0.08]">
        <div className="grid grid-cols-1 gap-10">
          {categories.map((category, categoryIndex) => (
            <div key={categoryIndex} className="group">
              <h3 className="px-4 py-2 font-mono text-[0.8125rem]/6 font-medium uppercase tracking-widest text-pretty text-app-muted sm:px-2 dark:text-zinc-500">
                {category.title}
              </h3>
              <dl>
                {category.items.map((item, itemIndex) => (
                  <details key={itemIndex} className="group border-t border-app-border/80 px-4 py-3 sm:px-2 dark:border-white/[0.08]">
                    <summary className="flex w-full cursor-pointer justify-between gap-4 select-none group-open:text-sky-500 dark:group-open:text-sky-400 [&::-webkit-details-marker]:hidden">
                      <div className="text-left text-sm/7 font-semibold text-pretty text-app-heading dark:text-zinc-100">
                        {item.title}
                      </div>
                      <div className="relative h-7 w-4">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" data-slot="icon" className="absolute inset-0 transition-opacity duration-200 group-open:opacity-0">
                          <path d="M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z" />
                        </svg>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" data-slot="icon" className="absolute inset-0 opacity-0 transition-opacity duration-200 group-open:opacity-100">
                          <path d="M3.75 7.25a.75.75 0 0 0 0 1.5h8.5a.75.75 0 0 0 0-1.5h-8.5Z" />
                        </svg>
                      </div>
                    </summary>
                    <div className="mt-4 grid scroll-mt-35 grid-cols-1 gap-6 text-sm/7 text-app-muted sm:scroll-mt-28 [&_strong]:font-semibold [&_strong]:text-app-heading dark:text-zinc-400 dark:[&_strong]:text-zinc-100">
                      {item.content.split('\n').map((paragraph, i) => (
                        <p key={i} className="text-pretty">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </details>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </SectionReveal>
  );
} 