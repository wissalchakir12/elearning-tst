"use client";

import { useState } from 'react';
import { AnimatedImageGrid } from './AnimatedImageGrid';

interface TabSectionProps {
  tabs: {
    id: string;
    title: string;
    description: string;
    columns: {
      images: string[];
      reverse?: boolean;
    }[];
    targetPositions: number[];
  }[];
  className?: string;
}

export function TabSection({ tabs, className="mt-24 sm:mt-32 lg:mt-40" }: TabSectionProps) {
  const [activeTab, setActiveTab] = useState(tabs[0].id);

  const activeTabData = tabs.find(tab => tab.id === activeTab);

  return (
    <section className={` ${className}`} >
      <div className="line-y ">
        <div className="grid grid-cols-3 gap-0">
          {tabs.map((tab) => (
            <div 
              key={tab.id}
              className={`cursor-pointer p-6  border-r border-gray-950/10 transition-colors ${
                activeTab === tab.id 
                  ? 'bg-gray-950/5'
                  : 'hover:bg-gray-950/[2.5%]'
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              <h3 className="text-sm font-semibold ">
                {tab.title}
              </h3>
              <p className="mt-2 text-sm text-gray-600">
                {tab.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="relative  h-[40rem] overflow-hidden">
        {activeTabData && (
          <AnimatedImageGrid
            columns={activeTabData.columns}
            targetPositions={activeTabData.targetPositions}
            gap={32}
            gridCols={4}
            rotateX={55}
            rotateY={0}
            rotateZ={-45}
            top="30%"
            right="54%"
          />
        )}
      </div>
    </section>
  );
} 