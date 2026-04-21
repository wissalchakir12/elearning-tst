'use client';

interface Tab {
  id: string;
  label: string;
}

interface TabNavProps {
  tabs: Tab[];
}

export default function TabNav({ tabs }: TabNavProps) {
  return (
    <nav className="sticky top-14 z-10 border-b border-gray-950/5 bg-white dark:border-white/10 dark:bg-zinc-950">
      {/* Single horizontal row with scrolling */}
      <div className="flex flex-row overflow-x-auto">
        {tabs.map((tab) => (
          <a
            key={tab.id}
            href={`#${tab.id}`}
            className="flex-shrink-0 border-r border-gray-950/5 px-4 py-3 text-zinc-900 hover:bg-gray-950/[0.04] focus-visible:outline-2 focus-visible:-outline-offset-2 dark:border-white/10 dark:text-zinc-200 dark:hover:bg-white/[0.06] sm:px-6"
          >
            <span className="block max-w-[150px] text-center font-mono text-[0.8125rem]/6 font-medium uppercase leading-normal tracking-widest">
              {tab.label}
            </span>
          </a>
        ))}
      </div>
    </nav>
  );
} 