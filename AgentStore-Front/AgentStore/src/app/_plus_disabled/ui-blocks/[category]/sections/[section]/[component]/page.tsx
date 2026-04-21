import { notFound } from 'next/navigation';
import { loadComponent } from '@/lib/component-mapper';
import { findSectionData } from '@/lib/section-utils';
import { getComponentName } from '@/lib/section-config';

interface ComponentPreviewPageProps {
  params: Promise<{
    category: string;
    section: string;
    component: string;
  }>;
}

export default async function ComponentPreviewPage({ params }: ComponentPreviewPageProps) {
  const { category, section, component: componentSlug } = await params;
  
  // Find section data using utility function
  const sectionData = findSectionData(category, section);

  if (!sectionData) {
    notFound();
  }

  const { sectionItem } = sectionData;

  // Find the component index by matching the slug
  const componentIndex = sectionItem.items.findIndex(comp => 
    comp.link.includes(componentSlug)
  );

  if (componentIndex === -1) {
    notFound();
  }

  // Get the component item
  const component = sectionItem.items[componentIndex];
  
  // Load the component
  const Component = await loadComponent(component.title, section, componentIndex);

  if (!Component) {
    const expectedComponent = getComponentName(section, componentIndex);
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Component Not Found</h1>
          <p className="text-gray-600">Unable to load: {component.title}</p>
          <p className="text-sm text-gray-400 mt-2">Section: {section}, Index: {componentIndex}</p>
          {expectedComponent && (
            <p className="text-xs text-gray-400 mt-1">Expected: {expectedComponent}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Component />
    </div>
  );
}

