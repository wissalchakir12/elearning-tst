/**
 * Shared type definitions for UI blocks
 */

export interface ComponentItem {
  link: string;
  title: string;
  description: string;
  iframeLink?: string;
}

export interface SectionItem {
  description: string;
  title: string;
  count: string;
  href: string;
  image: {
    src: string;
    alt: string;
  };
  items: ComponentItem[];
}

export interface Category {
  title: string;
  items: SectionItem[];
}

export interface BlockData {
  id: string;
  label: string;
  content: {
    title: string;
    subtitle?: string;
    categories: Category[];
  };
}

