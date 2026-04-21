'use client';

import Image from 'next/image';
import { useState } from 'react';

export type GalleryGridItemData = {
  title: string;
  description?: string;
  count: string;
  href: string;
  live?: boolean;
  isComingSoon?: boolean;
  image: { src: string; alt: string };
};

export function GalleryGridItem({ item }: { item: GalleryGridItemData }) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <li
      className="sm:max-lg:[&:nth-child(2n+1)]:line-y
  lg:max-xl:[&:nth-child(3n+1)]:line-y
  xl:[&:nth-child(4n+1)]:line-y"
    >
      <div className="relative">
        <a
          className={`group/card block transition ${
            item.isComingSoon ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:bg-app-primary-soft/30 dark:hover:bg-white/[0.04]'
          }`}
          href={item.isComingSoon ? undefined : item.href}
          onClick={(e) => item.isComingSoon && e.preventDefault()}
        >
          <div className="relative overflow-hidden rounded-2xl p-2 sm:rounded-[var(--radius-card,1.125rem)]">
            <div className="relative aspect-[708/480] overflow-hidden rounded-xl shadow-lg ring-1 ring-app-border/80 transition duration-500 ease-out group-hover/card:shadow-xl group-hover/card:ring-app-primary/25 dark:ring-white/10">
              <Image
                src={item.image.src}
                className="h-full w-full object-cover transition duration-700 ease-out group-hover/card:scale-[1.03]"
                width={708}
                height={480}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                alt={item.image.alt}
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent opacity-80 transition group-hover/card:opacity-90"
                aria-hidden
              />
            </div>
            {item.live && (
              <div className="absolute right-6 top-6 rounded-md bg-emerald-500 px-2 py-1 text-xs font-semibold text-white shadow-lg">
                LIVE
              </div>
            )}
          </div>
          <div className="px-4 py-2 sm:px-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <p className="text-sm/6 font-medium text-app-heading dark:text-zinc-100">{item.title}</p>
                <p
                  className={`font-mono text-xs/6 tracking-wide ${
                    item.isComingSoon ? 'font-semibold text-brand-green' : 'text-app-muted dark:text-zinc-400'
                  }`}
                >
                  {item.count}
                </p>
              </div>
              {item.description && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setShowTooltip(!showTooltip);
                    }}
                    onMouseEnter={() => setShowTooltip(true)}
                    onMouseLeave={() => setShowTooltip(false)}
                    className="inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-app-surface text-app-muted shadow-sm transition hover:bg-app-bg-subtle hover:text-app-heading dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                    aria-label="Show description"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </button>
                  {showTooltip && (
                    <div className="pointer-events-none absolute bottom-full right-0 z-50 mb-2 w-64 rounded-xl border border-app-border bg-zinc-900 p-3 text-xs text-white shadow-xl dark:border-white/10 dark:bg-zinc-950">
                      <div className="absolute -bottom-1 right-4 h-2 w-2 rotate-45 bg-zinc-900 dark:bg-zinc-950" />
                      {item.description}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </a>
      </div>
    </li>
  );
}
