'use client';

import { notFound } from 'next/navigation';
import { uiKitData } from '@/data/ui-kit';
import { useEffect } from 'react';

interface ComponentPageProps {
  params: {
    component: string;
  };
}

export default function ComponentPage({ params }: ComponentPageProps) {
  const { component } = params;
  
  // Find the matching component data
  const componentData = uiKitData.components.find(comp => 
    comp.name.toLowerCase().replace(/\s+/g, '-') === component
  );

  if (!componentData) {
    notFound();
  }

  // Remove footer from parent layout
  useEffect(() => {
    const footer = document.querySelector('footer');
    if (footer) {
      footer.style.display = 'none';
    }
    return () => {
      if (footer) {
        footer.style.display = '';
      }
    };
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full">
      <iframe
        className="w-full h-full"
        id="docs-preview"
        title="Component documentation"
        aria-label="Component documentation"
        src={`http://localhost:3333/docs/components/${componentData.name.toLowerCase().replace(/\s+/g, '-')}`}
        style={{ border: 'none' }}
      />
    </div>
  );
} 