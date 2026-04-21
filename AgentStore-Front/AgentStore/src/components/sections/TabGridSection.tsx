"use client";

import { useState } from 'react';
import GallerySection from './GallerySection';
import { cn } from '@/lib/utils';

interface TabGridSectionProps {   
  title: string;
  subTitle: string;
  description: string;
  categories: {
    id: string;
    title: string;
    subTitle: string;
    description: string;
    categories: {
      title: string;
      items: Array<{
        title: string;
        count: string;
        href: string;
        image: {
          src: string;
          alt: string;
        };
      }>;
      }[];
  }[];
  className?: string;
}

export function TabGridSection({  title, subTitle, description, categories, className="mt-40" }: TabGridSectionProps) {
  const [activeTab, setActiveTab] = useState(categories[0].id);

  return (  
    <div className={`line-y  ${className}`}> 
      {/* Header */}
      <div className=" px-4 py-2 sm:px-2">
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

      {/* Tabs */}
      <div className="mt-16 lg:mt-20">
      <div className="line-y">
        <div className="flex whitespace-nowrap">
     
         
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setActiveTab(category.id)}
                  className={cn('',
                     activeTab === category.id 
                      ?  'border-r border-gray-950/5 p-3 hover:bg-gray-950/5 focus:not-data-focus:outline-none bg-gray-950/5 sm:px-6'
                  
                      : 'border-r border-gray-950/5 p-3 hover:bg-gray-950/5 focus:not-data-focus:outline-none bg-white sm:px-6'
                  )}
                >
                  {category.subTitle}
                </button>
              ))}
          
       
        </div>
      </div>

      {/* Content */}
      <div className="">
        <div className="">
          {categories.map((category) => (
            <div
              key={category.id}
              className={cn(
                'transition-opacity duration-200',
                activeTab === category.id ? 'block opacity-100' : 'hidden opacity-0'
              )}
            >
              <GallerySection
                id={category.id}
               
                categories={category.categories}
              />
            </div>
          ))}
        </div>
      </div></div>
    </div>
  );
} 