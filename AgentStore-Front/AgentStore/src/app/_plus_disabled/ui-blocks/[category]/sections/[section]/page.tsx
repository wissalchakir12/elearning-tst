import { notFound } from 'next/navigation';
import PageHeader from '@/components/layout/PageHeader';
import Sidebar from '@/components/layout/Sidebar';
import ComponentPreview from '@/components/ui-blocks/ComponentPreview';
import { findSectionData } from '@/lib/section-utils';
import type { ComponentItem } from '@/lib/types';

interface SectionPageProps {
  params: Promise<{
    category: string;
    section: string;
  }>;
}

export default async function SectionPage({ params }: SectionPageProps) {
  const { category, section } = await params;
  
  // Find the matching section data using utility function
  const sectionData = findSectionData(category, section);

  if (!sectionData) {
    notFound();
  }

  const { sectionItem: item, categoryData } = sectionData;

  return (
    <>
      <div className="col-start-1 row-span-2 row-start-1 max-2xl:hidden">
        <Sidebar currentCategory={category} currentSection={section} />
      </div>
      <div className="col-start-3 row-start-1 max-sm:col-span-full max-sm:col-start-1">
        <div className="px-4 sm:px-6">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="py-16 sm:py-24">
              <PageHeader
                category={category}
                section={categoryData.title}
                title={item.title}
                description={item.description}
              />
              
              <div className="mt-16 grid grid-cols-1 gap-24">
                {item.items?.map((component: ComponentItem, index: number) => (
                  <section 
                    key={`${component.link}-${index}`} 
                    id={`component-${index}`} 
                    className="scroll-mt-20"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex min-w-0 items-center">
                        <h2 className="truncate text-base/7 font-medium text-gray-950">
                          <a href={`#component-${index}`}>{component.title}</a>
                        </h2>
                        <p className="ml-3 hidden rounded-lg bg-gray-100 px-2 py-0.5 text-xs/6 font-semibold whitespace-nowrap text-gray-700 lg:block">
                          Preview
                        </p>
                      </div>
                      <a 
                        className="ml-6 text-sm font-semibold whitespace-nowrap text-sky-500 hover:text-sky-600" 
                        href={component.link}
                      >
                        Get the code <span aria-hidden="true">→</span>
                      </a>
                    </div>
                    <div className="mt-4">
                      <div 
                        className="relative overflow-hidden rounded-lg ring-1 ring-gray-950/10 bg-white"
                        style={{ minHeight: '400px' }}
                      >
                        <ComponentPreview 
                          component={component}
                          section={section}
                          index={index}
                        />
                      </div>
                    </div>
                    <p className="mt-4 text-sm text-gray-500">
                      {component.description}
                    </p>
                  </section>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
} 