"use client";

import React from 'react';
import Link from 'next/link';

interface AgentItem {
  title: string;
  description: string;
  href: string;
  live?: boolean;
  type?: string;
  toolsCount?: number;
  teamMembersCount?: number;
  capabilities?: {
    hasMemory?: boolean;
    hasStorage?: boolean;
    hasKnowledge?: boolean;
    hasLearning?: boolean;
    hasTools?: boolean;
    memoryType?: string | null;
    storageType?: string | null;
    knowledgeType?: string | null;
    learningType?: string | null;
  };
}

interface AgentGridProps {
  title: string;
  subTitle?: string;
  description?: string;
  agents: AgentItem[];
  className?: string;
}

export function AgentGrid({ 
  title, 
  subTitle,
  description,
  agents, 
  className = "mt-40" 
}: AgentGridProps) {
  return (
    <section className={`line-y ${className}`}>
      {/* Header */}
      <div className="px-4 py-2 sm:px-2">
        {subTitle && (
          <p className="text-pretty font-mono text-[0.8125rem]/6 font-medium uppercase tracking-widest text-pink-500 dark:text-pink-400 lg:absolute lg:top-0 lg:-left-10 lg:origin-bottom-right lg:-translate-x-full lg:-translate-y-full lg:-rotate-90 lg:pr-2">
            {subTitle}
          </p>
        )}
        {title && (
          <h2 className="max-w-3xl text-pretty text-3xl font-medium tracking-tight text-gray-950 dark:text-zinc-50 md:text-2.5xl/14">
            {title}
          </h2>
        )}
        {description && (
          <p className="mt-4 max-w-2xl text-base/7 text-gray-600 dark:text-zinc-400">
            {description}
          </p>
        )}
      </div>

      {/* Grid Content */}
      <div className="relative mt-12">
        {/* Background grid lines */}
        <div className="pointer-events-none absolute inset-0 z-10 grid grid-cols-1 gap-10 max-sm:hidden sm:grid-cols-2 sm:max-md:gap-5 lg:grid-cols-3">
          <div className="border-r border-gray-950/5 dark:border-white/10"></div>
          <div className="border-l border-gray-950/5 dark:border-white/10 lg:border-x"></div>
          <div className="border-l border-gray-950/5 dark:border-white/10 max-lg:hidden"></div>
        </div>

        {/* Agents Grid */}
        <ul className="grid grid-cols-1 gap-10 sm:grid-cols-2 sm:max-md:gap-x-5 lg:grid-cols-3">
          {agents.map((agent, index) => (
            <li 
              key={index} 
              className="sm:max-lg:[&:nth-child(2n+1)]:line-y lg:[&:nth-child(3n+1)]:line-y"
            >
              <Link 
                href={agent.href}
                className="group relative block p-4 transition hover:bg-gray-950/[0.025] sm:p-6 dark:hover:bg-white/[0.04]"
              >
                {/* LIVE Badge */}
                {agent.live && (
                  <span className="absolute top-4 right-4 px-2 py-1 bg-green-500 text-white text-xs font-semibold rounded uppercase">
                    Live
                  </span>
                )}
                
                {/* Type Badge and Team Members Count */}
                {(agent.type || (typeof agent.teamMembersCount === 'number' && agent.teamMembersCount > 0)) && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {agent.type && (
                      <span className="inline-block rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium capitalize text-gray-700 dark:bg-zinc-800 dark:text-zinc-200">
                        {agent.type}
                      </span>
                    )}
                    {typeof agent.teamMembersCount === 'number' && agent.teamMembersCount > 0 && (agent.type === 'team' || agent.type === 'workflow') && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#35d399]/10 text-[#35d399] text-xs font-medium rounded-full">
                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        {agent.teamMembersCount} {agent.teamMembersCount === 1 ? 'Member' : 'Members'}
                      </span>
                    )}
                  </div>
                )}
                
                {/* Title */}
                <h3 className="mb-2 text-base/6 font-semibold text-gray-950 transition-colors group-hover:text-gray-700 dark:text-zinc-100 dark:group-hover:text-white">
                  {agent.title}
                </h3>
                
                {/* Capabilities Badges */}
                {agent.capabilities && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {agent.capabilities.hasMemory && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 dark:bg-blue-950/50 dark:text-blue-200">
                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Memory
                      </span>
                    )}
                    {agent.capabilities.hasStorage && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700 dark:bg-emerald-950/40 dark:text-emerald-200">
                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                        </svg>
                        Storage
                      </span>
                    )}
                    {agent.capabilities.hasKnowledge && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2 py-1 text-xs font-medium text-purple-700 dark:bg-purple-950/40 dark:text-purple-200">
                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                        Knowledge
                      </span>
                    )}
                    {agent.capabilities.hasLearning && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2 py-1 text-xs font-medium text-orange-700 dark:bg-orange-950/40 dark:text-orange-200">
                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                        Learning
                      </span>
                    )}
                    {typeof agent.toolsCount === 'number' && agent.toolsCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700 dark:bg-zinc-800 dark:text-zinc-200">
                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {agent.toolsCount} {agent.toolsCount === 1 ? 'Tool' : 'Tools'}
                      </span>
                    )}
                  </div>
                )}
                
                {/* Description */}
                <p className="line-clamp-4 text-base/7 text-gray-600 dark:text-zinc-400">
                  {agent.description}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default AgentGrid;

