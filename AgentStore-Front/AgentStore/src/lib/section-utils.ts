/**
 * Utility functions for working with UI block sections
 */

import { uiBlocksData } from '@/data/ui-blocks';
import type { SectionItem, Category, BlockData } from './types';

/**
 * Find section data by category and section name
 */
export function findSectionData(
  category: string,
  section: string
): { sectionItem: SectionItem; categoryData: Category; blockData: BlockData } | null {
  // Find the matching block data
  const blockData = uiBlocksData.find(block => 
    block.label.toLowerCase() === category.toLowerCase()
  );

  if (!blockData) {
    return null;
  }

  // Find the specific category
  const categoryData = blockData.content.categories.find(cat => 
    cat.items.some(item => 
      item.href.toLowerCase().includes(section.toLowerCase())
    )
  );

  if (!categoryData) {
    return null;
  }

  // Find the specific section item
  const sectionItem = categoryData.items.find(item => 
    item.href.toLowerCase().includes(section.toLowerCase())
  ) as SectionItem | undefined;

  if (!sectionItem) {
    return null;
  }

  return {
    sectionItem,
    categoryData,
    blockData,
  };
}

/**
 * Get all sections for a category
 */
export function getSectionsForCategory(category: string): SectionItem[] {
  const blockData = uiBlocksData.find(block => 
    block.label.toLowerCase() === category.toLowerCase()
  );

  if (!blockData) {
    return [];
  }

  return blockData.content.categories.flatMap(cat => cat.items);
}

/**
 * Get all categories for a block
 */
export function getCategoriesForBlock(category: string): Category[] {
  const blockData = uiBlocksData.find(block => 
    block.label.toLowerCase() === category.toLowerCase()
  );

  if (!blockData) {
    return [];
  }

  return blockData.content.categories;
}

