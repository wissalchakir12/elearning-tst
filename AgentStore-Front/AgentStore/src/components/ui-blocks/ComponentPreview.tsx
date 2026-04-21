'use client';

import { useState, useEffect } from 'react';
import { loadComponent } from '@/lib/component-mapper';
import { getComponentName, getComponentPrefix } from '@/lib/section-config';
import type { ComponentItem } from '@/lib/types';

interface ComponentPreviewProps {
  component: ComponentItem;
  section: string;
  index: number;
}

export default function ComponentPreview({ 
  component, 
  section, 
  index 
}: ComponentPreviewProps) {
  const [Component, setComponent] = useState<React.ComponentType<Record<string, unknown>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    
    loadComponent(component.title, section, index)
      .then((LoadedComponent) => {
        if (mounted) {
          if (LoadedComponent) {
            setComponent(LoadedComponent);
            setLoading(false);
          } else {
            const componentName = getComponentName(section, index);
            setError(componentName ? `Component not found: ${componentName}` : 'Invalid section or index');
            setLoading(false);
          }
        }
      })
      .catch((err) => {
        if (mounted) {
          const errorMessage = err instanceof Error ? err.message : String(err);
          console.error(`[ComponentPreview] Failed to load component:`, {
            title: component.title,
            section,
            index,
            error: errorMessage,
            stack: err instanceof Error ? err.stack : undefined,
          });
          setError(errorMessage);
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [component.title, section, index]);

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-400">
        <p>Loading component...</p>
      </div>
    );
  }

  if (error || !Component) {
    const expectedComponent = getComponentName(section, index);
    const prefix = getComponentPrefix(section);
    
    return (
      <div className="p-8 text-center text-gray-500">
        <p>Component not available: {component.title}</p>
        {error && (
          <div className="mt-2 text-sm">
            <p className="text-red-400 font-semibold">Error:</p>
            <p className="text-red-300">{error}</p>
          </div>
        )}
        <p className="text-xs mt-2 text-gray-400">Section: {section}, Index: {index}</p>
        {expectedComponent && (
          <p className="text-xs mt-1 text-gray-400">
            Expected component: {expectedComponent}
          </p>
        )}
        <details className="mt-4 text-left">
          <summary className="text-xs text-gray-400 cursor-pointer">Debug info</summary>
          <pre className="mt-2 text-xs bg-gray-100 p-2 rounded overflow-auto">
            {JSON.stringify({ 
              title: component.title, 
              section, 
              index, 
              expectedComponent,
              prefix,
              error 
            }, null, 2)}
          </pre>
        </details>
      </div>
    );
  }

  try {
    return (
      <div className="w-full">
        <Component />
      </div>
    );
  } catch (renderError) {
    return (
      <div className="p-8 text-center text-red-500">
        <p>Error rendering component: {component.title}</p>
        <p className="text-sm mt-2 text-gray-500">
          {renderError instanceof Error ? renderError.message : 'Unknown error'}
        </p>
        <details className="mt-4 text-left">
          <summary className="text-xs text-gray-400 cursor-pointer">Error details</summary>
          <pre className="mt-2 text-xs bg-red-50 p-2 rounded overflow-auto">
            {renderError instanceof Error ? renderError.stack : String(renderError)}
          </pre>
        </details>
      </div>
    );
  }
}

