'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AgentCategory } from '@/data/agents';

interface AgentSidebarProps {
  currentSlug: string;
  agentsData: AgentCategory[];
}

export default function AgentSidebar({ currentSlug, agentsData }: AgentSidebarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Filter out "All Agents" category
  const filteredCategories = agentsData.filter(category => category.id !== 'all-agents');
  
  // Find the active category that contains the current agent
  const activeCategory = filteredCategories.find(category =>
    category.content.modules.some(module =>
      module.items.some(agent => agent.slug === currentSlug)
    )
  );

  // If no active category found, don't render anything
  if (!activeCategory) {
    return null;
  }

  // Find the active module that contains the current agent
  const activeModuleId = activeCategory.content.modules.find(module =>
    module.items.some(agent => agent.slug === currentSlug)
  )?.id;

  const SidebarContent = () => (
    <div className="sticky top-14 z-10 flex h-full max-h-[calc(100dvh-var(--spacing-14))] flex-col bg-white dark:bg-zinc-950">
      <div className="flex-1 overflow-y-auto px-4 py-6" data-autoscroll="true">
        {/* Back to Category Link */}
        <div className="mb-6">
          <Link
            href={`/agents/category/${activeCategory.id}`}
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-950 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to {activeCategory.label}
          </Link>
        </div>

        {/* Category Title */}
        <div className="mb-4">
          <h2 className="font-mono text-xs font-medium uppercase tracking-widest text-gray-500 dark:text-zinc-400">
            {activeCategory.label}
          </h2>
        </div>

        {/* Collapsible Modules */}
        <div className="flex flex-col">
          {activeCategory.content.modules.map((module) => (
            <details key={module.id} className="group border-t border-gray-950/5 dark:border-white/10" open={module.id === activeModuleId}>
              <summary className="flex w-full cursor-pointer select-none justify-between gap-4 py-3 group-open:text-sky-500 dark:group-open:text-sky-400 [&::-webkit-details-marker]:hidden">
                <div className="text-left font-mono text-xs font-medium uppercase tracking-widest text-zinc-800 dark:text-zinc-200">
                  {module.title}
                </div>
                <div className="relative h-5 w-4 flex-shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" data-slot="icon" className="absolute inset-0 transition-opacity duration-200 group-open:opacity-0">
                    <path d="M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z" />
                  </svg>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" data-slot="icon" className="absolute inset-0 opacity-0 transition-opacity duration-200 group-open:opacity-100">
                    <path d="M3.75 7.25a.75.75 0 0 0 0 1.5h8.5a.75.75 0 0 0 0-1.5h-8.5Z" />
                  </svg>
                </div>
              </summary>
              <div className="pb-3">
                <ul className="ml-2 flex flex-col gap-2 border-l border-gray-950/10 dark:border-white/10" role="list">
                  {module.items.map((agent) => {
                    const isActive = agent.slug === currentSlug;
                    
                    return (
                      <li key={agent.slug} className="-ml-px">
                        <Link
                          href={agent.href}
                          className={`flex items-center gap-2 border-l py-1 pl-4 text-sm/6 ${
                            isActive
                              ? 'border-gray-950 font-semibold text-gray-950 dark:border-zinc-100 dark:text-zinc-50'
                              : 'border-transparent text-gray-600 hover:border-gray-950/25 hover:text-gray-950 dark:text-zinc-400 dark:hover:border-zinc-500/40 dark:hover:text-zinc-100'
                          }`}
                        >
                          <span className="flex-1">{agent.title}</span>
                          {agent.live && (
                            <span className="flex-shrink-0 text-green-500 h-6 border border-green-500 text-[8px] font-bold px-2 py-0 rounded-md uppercase rounded-full">
                              Live
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </details>
          ))}
        </div>
      </div>

      {/* Promotional Section with Image */}
      <div className="border-t border-gray-950/5 p-3 dark:border-white/10">
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-sky-50 to-indigo-100 p-6 dark:from-zinc-800 dark:to-zinc-900">
          <div className="relative z-10">
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-sky-600 dark:text-sky-400">
              Need a custom agent?
            </p>
            <h3 className="mt-2 text-lg font-semibold tracking-tight text-gray-950 dark:text-zinc-50">
              Build tailored AI solutions
            </h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-zinc-400">
              Work with our team to develop custom AI agents for your business.
            </p>
            <Link
              href="/contact"
              className="mt-4 inline-flex w-full justify-center rounded-full bg-gray-950 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-gray-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
            >
              Contact us
            </Link>
          </div>
          {/* Decorative circles */}
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-sky-200/30 rounded-full blur-2xl"></div>
          <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-indigo-200/30 rounded-full blur-2xl"></div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Menu Button - Fixed position, outside grid */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="fixed left-4 top-20 z-50 rounded-lg border border-gray-200 bg-white p-2 shadow-lg transition-colors hover:bg-gray-50 dark:border-white/10 dark:bg-zinc-900 dark:hover:bg-zinc-800 lg:hidden"
        aria-label="Toggle menu"
      >
        <svg
          className="h-6 w-6 text-gray-950 dark:text-zinc-100"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          {isMobileMenuOpen ? (
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          )}
        </svg>
      </button>

      {/* Desktop Sidebar - Hidden on mobile, shown on desktop in grid */}
      <div className="hidden lg:block">
        <SidebarContent />
      </div>

      {/* Mobile Overlay - Fixed position */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/30 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Sidebar - Fixed position slide-in */}
      {isMobileMenuOpen && (
        <div className="animate-slide-in fixed left-0 top-0 z-50 h-full w-80 max-w-[85vw] bg-white shadow-2xl dark:bg-zinc-950 lg:hidden">
          <div className="h-full overflow-y-auto pt-4">
            <SidebarContent />
          </div>
        </div>
      )}
    </>
  );
}

