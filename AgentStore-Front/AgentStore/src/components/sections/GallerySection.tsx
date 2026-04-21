'use client';

import { SectionReveal } from '@/components/motion/SectionReveal';
import { GalleryGridItem } from '@/components/sections/GalleryGridItem';

interface MarketingItem {
  title: string;
  description?: string;
  count: string;
  href: string;
  live?: boolean;
  isComingSoon?: boolean;
  image: {
    src: string;
    alt: string;
  };
}

interface MarketingCategory {
  title: string;
  items: MarketingItem[];
}

interface MarketingSectionProps {
  id:string;
  title: string;  
  subTitle: string;
  description: string;
  categories: MarketingCategory[];  
  className?: string;
}

export default function GallerySection({ title,subTitle, description, categories , id, className="mt-14 sm:mt-20 lg:mt-24" }: MarketingSectionProps) {
  return (
    <SectionReveal className={`isolate py-6 sm:py-10 lg:py-12 ${className}`} id={id}>
         {(title||subTitle||description) && (
        <div className="relative line-y px-4 py-2 sm:px-2">
          {subTitle && (
            <p className="mb-2 text-pretty font-mono text-[0.8125rem]/6 font-medium uppercase tracking-widest text-pink-500 dark:text-pink-400 lg:mb-0 lg:absolute lg:top-0 lg:-left-10 lg:origin-bottom-right lg:-translate-x-full lg:-translate-y-full lg:-rotate-90 lg:pr-2">
              {subTitle}
            </p>
          )}
          {title && (
            <h2 className="max-w-3xl font-display text-3xl font-semibold tracking-tight text-pretty text-app-heading md:text-2.5xl/14 dark:text-zinc-50">
              {title}
            </h2>
          )}
          {description && (
            <p className="mt-4 max-w-2xl text-base/7 text-app-muted dark:text-zinc-400">
              {description}
            </p>
          )}
        </div>
      )}
      <div className="relative">
        <div className="pointer-events-none absolute inset-0 z-10 grid grid-cols-1 gap-10 max-sm:hidden sm:grid-cols-2 sm:max-md:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          <div className="border-r border-app-border/60 dark:border-white/[0.06]" />
          <div className="border-l border-app-border/60 lg:border-x dark:border-white/[0.06]" />
          <div className="border-l border-app-border/60 max-lg:hidden xl:border-x dark:border-white/[0.06]" />
          <div className="border-l border-app-border/60 max-xl:hidden dark:border-white/[0.06]" />
        </div>
        {categories.map((category, categoryIndex) => (
          <section key={categoryIndex} className="relative mt-12" id={`product-marketing-${category.title.toLowerCase()}`}>
            <div className="lg:line-y lg:mx-4 lg:mb-6 lg:py-2 lg:sm:mx-2">
              <h3 className="mb-6 font-mono text-[0.8125rem]/6 font-medium uppercase tracking-widest text-pretty text-app-muted min-[105rem]:mb-0 min-[105rem]:absolute min-[105rem]:-left-10 min-[105rem]:top-0 min-[105rem]:-translate-x-full min-[105rem]:-translate-y-full min-[105rem]:origin-bottom-right min-[105rem]:-rotate-90 min-[105rem]:pr-2 dark:text-zinc-500">
                {category.title}
              </h3>
            </div>
            <ul className="grid grid-cols-1 gap-10 sm:grid-cols-2 sm:max-md:gap-x-5 lg:grid-cols-3 xl:grid-cols-4">
              {category.items.map((item, itemIndex) => (
                <GalleryGridItem key={itemIndex} item={item} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </SectionReveal>
  );
} 