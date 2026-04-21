"use client";

import React from 'react';

interface UseCase {
  title: string;
  icon?: React.ReactNode | null;
  items: string[];
  live?: boolean;
}

interface FeaturedUseCasesSectionProps {
  title: string;
  subTitle?: string;
  description?: string;
  useCases: UseCase[];
  className?: string;
}

export function FeaturedUseCasesSection({ 
  title, 
  subTitle,
  description,
  useCases, 
  className = "mt-40" 
}: FeaturedUseCasesSectionProps) {
  return (
    <section className={`line-y ${className}`}>
      {/* Header */}
      <div className="px-4 py-2 sm:px-2">
        {subTitle && (
          <p className="text-pink-500 font-mono text-[0.8125rem]/6 font-medium tracking-widest text-pretty uppercase lg:absolute lg:top-0 lg:-left-10 lg:origin-bottom-right lg:-translate-x-full lg:-translate-y-full lg:-rotate-90 lg:pr-2">
            {subTitle}
          </p>
        )}
        {title && (
          <h2 className="max-w-3xl text-3xl font-medium tracking-tight text-pretty md:text-2.5xl/14">
            {title}
          </h2>
        )}
        {description && (
          <p className="mt-4 max-w-2xl text-base/7 text-gray-600">
            {description}
          </p>
        )}
      </div>

      {/* Grid Content */}
      <div className="relative mt-12">
        {/* Background grid lines */}
        <div className="pointer-events-none absolute inset-0 z-10 grid grid-cols-1 gap-10 max-sm:hidden sm:grid-cols-2 sm:max-md:gap-5 lg:grid-cols-3">
          <div className="border-r border-gray-950/5"></div>
          <div className="border-l border-gray-950/5 lg:border-x"></div>
          <div className="border-l border-gray-950/5 max-lg:hidden"></div>
        </div>

        {/* Use Cases Grid */}
        <ul className="grid grid-cols-1 gap-10 sm:grid-cols-2 sm:max-md:gap-x-5 lg:grid-cols-3">
          {useCases.map((useCase, index) => (
            <li 
              key={index} 
              className="sm:max-lg:[&:nth-child(2n+1)]:line-y lg:[&:nth-child(3n+1)]:line-y"
            >
              <div className="block transition hover:bg-gray-950/2.5 p-4 sm:p-6 relative">
                {/* LIVE Badge */}
                {useCase.live && (
                  <span className="absolute top-4 right-4 px-2 py-1 bg-green-500 text-white text-xs font-semibold rounded uppercase">
                    Live
                  </span>
                )}
                
                {/* Icon */}
                {useCase.icon && (
                  <div className="mb-6 text-[#34d399]">
                    {useCase.icon}
                  </div>
                )}
                
                {/* Title */}
                <h3 className="text-base/6 font-semibold mb-4 text-gray-950">
                  {useCase.title}
                </h3>
                
                {/* Items */}
                <ul className="space-y-3 text-base/7 text-gray-600">
                  {useCase.items.map((item, itemIndex) => (
                    <li key={itemIndex} className="flex gap-2">
                      <span className="mt-1.5 flex h-1 w-1 shrink-0 rounded-full bg-sky-600" />
                      <span className="flex-1">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default FeaturedUseCasesSection;

