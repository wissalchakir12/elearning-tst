import { uiBlocksData } from '@/data/ui-blocks';
import { BreadcrumbItem } from '@/components/layout/Breadcrumb';

export function getBreadcrumbs(category: string, section: string): BreadcrumbItem[] {
  const breadcrumbs: BreadcrumbItem[] = [
    {
      label: 'UI BLOCKS',
      href: '/plus/ui-blocks',
      isUpperCase: true
    }
  ];

  // Find category data
  const categoryData = uiBlocksData.find(block => 
    block.label.toLowerCase() === category.toLowerCase()
  );

  if (categoryData) {
    breadcrumbs.push({
      label: categoryData.label,
      href: `/plus/ui-blocks/${categoryData.label.toLowerCase()}`,
      isUpperCase: true
    });

    // Find section data
    const sectionData = categoryData.content.categories.find(cat => 
      cat.items.some(item => 
        item.href.toLowerCase().includes(section.toLowerCase())
      )
    );

    if (sectionData) {
      breadcrumbs.push({
        label: sectionData.title,
        isUpperCase: true
      });
    }
  }

  return breadcrumbs;
} 