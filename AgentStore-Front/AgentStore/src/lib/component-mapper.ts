/**
 * Maps component titles/links to actual component imports from @bnd/marketing
 * Uses lazy imports to avoid loading all components at once
 */

import React from 'react';
import { getComponentName, getSectionConfig } from './section-config';

// Component cache
const componentCache: Record<string, React.ComponentType<Record<string, unknown>> | null> = {};

/**
 * Lazy import function - imports components on demand
 */
async function getComponent(componentName: string): Promise<React.ComponentType<Record<string, unknown>> | null> {
  try {
    // Dynamic import from @bnd/marketing
    // Use webpackIgnore to prevent build-time dependency analysis
    // The webpack alias should resolve it to the dist folder
    const module = await import(/* webpackIgnore: true */ '@bnd/marketing');
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`[ComponentMapper] Successfully imported module, looking for ${componentName}`);
      const allKeys = Object.keys(module);
      const matchingPrefix = componentName.replace(/\d+$/, '');
      const matchingKeys = allKeys.filter(k => k.startsWith(matchingPrefix));
      console.log(`[ComponentMapper] Available ${matchingPrefix} components:`, matchingKeys.slice(0, 5));
      console.log(`[ComponentMapper] All exports (first 20):`, allKeys.slice(0, 20));
    }
    
    // @ts-expect-error - Dynamic property access
    const Component = module[componentName];
    
    if (!Component) {
      if (process.env.NODE_ENV === 'development') {
        const allKeys = Object.keys(module);
        const matchingKeys = allKeys.filter(k => k.toLowerCase() === componentName.toLowerCase());
        const matchingPrefix = componentName.replace(/\d+$/, '');
        console.warn(`[ComponentMapper] ${componentName} not found in module.`, {
          expected: componentName,
          matching: matchingKeys,
          availableWithPrefix: allKeys.filter(k => k.startsWith(matchingPrefix)),
          allKeys: allKeys.slice(0, 30),
        });
      }
      return null;
    }
    
    return Component;
  } catch (error) {
    console.error(`[ComponentMapper] Failed to import ${componentName}:`, error);
    if (error instanceof Error) {
      console.error(`[ComponentMapper] Error details:`, {
        message: error.message,
        stack: error.stack,
        name: error.name,
      });
    }
    return null;
  }
}

/**
 * Get component by title and section - synchronous version
 * Returns null immediately, component loads asynchronously
 * @deprecated Use loadComponent instead for async loading
 */
export function getComponentByTitle(
  title: string, 
  section: string, 
  itemIndex: number
): React.ComponentType<Record<string, unknown>> | null {
  const componentName = getComponentName(section, itemIndex);
  if (!componentName) {
    return null;
  }
  
  // Return cached component if available
  if (componentCache[componentName]) {
    return componentCache[componentName];
  }
  
  // Return null - component will be loaded asynchronously
  return null;
}

/**
 * Async function to load a component
 */
export async function loadComponent(
  title: string, 
  section: string, 
  itemIndex: number
): Promise<React.ComponentType<Record<string, unknown>> | null> {
  const componentName = getComponentName(section, itemIndex);
  if (!componentName) {
    return null;
  }
  
  // Check cache
  if (componentCache[componentName] !== undefined) {
    return componentCache[componentName];
  }
  
  // Load component
  const Component = await getComponent(componentName);
  componentCache[componentName] = Component;
  
  if (process.env.NODE_ENV === 'development' && Component) {
    console.log(`[ComponentMapper] Loaded ${componentName} successfully`);
  }
  
  return Component;
}
