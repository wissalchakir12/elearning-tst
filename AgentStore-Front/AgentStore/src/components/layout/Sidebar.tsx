import Link from 'next/link';
import { uiBlocksData } from '@/data/ui-blocks';

interface SidebarProps {
  currentCategory: string;
  currentSection: string;
}

export default function Sidebar({ currentCategory, currentSection }: SidebarProps) {
  // Find current category data
  const categoryData = uiBlocksData.find(block => 
    block.label.toLowerCase() === currentCategory.toLowerCase()
  );

  return (

      <div className="min-w-[288px] sticky top-14 z-10 flex h-full max-h-[calc(100dvh---spacing(14))] flex-col bg-white">
        <div className="flex-1 overflow-y-auto p-6" data-autoscroll="true">
          <ul className="flex flex-col gap-8" role="list">
            {/* Main Categories */}
            <li>
              <ul className="flex flex-col gap-2" role="list">
                {uiBlocksData.map((block) => (
                  <li key={block.id}>
                    <Link
                      href={`/plus/ui-blocks/${block.label.toLowerCase()}`}
                      className={`inline-flex items-center gap-3 text-base/8 sm:text-sm/7 ${
                        block.label.toLowerCase() === currentCategory.toLowerCase()
                          ? 'font-semibold text-gray-950'
                          : 'text-gray-600 hover:text-gray-950'
                      }`}
                    >
                      {block.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>

            {/* Category Sections */}
            {categoryData?.content.categories.map((category) => (
              <li key={category.title} className="-ml-px flex flex-col items-start gap-2">
                <h3 className="font-mono text-sm/6 font-medium tracking-widest text-gray-500 uppercase sm:text-xs/6">
                  {category.title}
                </h3>
                <ul className="flex flex-col gap-2 border-l border-[color-mix(in_oklab,_var(--color-gray-950),white_90%)]" role="list">
                  {category.items.map((item) => (
                    <li key={item.title} className="-ml-px flex flex-col items-start gap-2">
                      <Link
                        href={item.href}
                        className={`inline-block border-l pl-5 sm:pl-4 text-base/8 sm:text-sm/6 ${
                          item.href.includes(currentSection)
                            ? 'border-gray-950 font-semibold text-gray-950'
                            : 'border-transparent text-gray-600 hover:border-gray-950/25 hover:text-gray-950'
                        }`}
                      >
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>

        {/* Promotional Section */}
        <div className="border-t border-gray-950/5 px-3 py-2">
          <div className="relative aspect-[272/320] overflow-clip rounded-2xl bg-gray-950 bg-[url(/plus-assets/img/changelog/build-uis-that-dont-suck.jpg)] bg-cover">
            <div className="relative flex h-full flex-col justify-end px-4 pb-4">
              <p className="text-sky-300 font-mono text-[0.8125rem]/6 font-medium tracking-widest text-pretty uppercase">
                5-day Mini-Course
              </p>
              <h3 className="mt-2 text-xl/5 tracking-tight text-white">
                Build UIs that don't suck.
              </h3>
              <p className="mt-2 text-[0.8125rem]/5 font-medium text-white/75">
                <strong className="text-white">Short, tactical video lessons</strong> from the creator of Tailwind CSS, delivered directly to your inbox{' '}
                <strong className="text-white">every day for a week</strong>.
              </p>
              <p>
                <a
                  href="https://tailwindcss.com/build-uis-that-dont-suck"
                  className="mt-4 inline-flex justify-center rounded-full px-4 py-2 text-sm/6 font-semibold bg-white text-gray-950 hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  target="_blank"
                >
                  <span className="absolute inset-0"></span>
                  Get the free course
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
  
  );
} 