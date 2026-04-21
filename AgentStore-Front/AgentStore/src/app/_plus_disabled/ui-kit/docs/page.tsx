import { uiKitData } from '@/data/ui-kit';
import UIKitSidebar from '@/components/ui-blocks/UIKitSidebar';
import Link from 'next/link';

export default function UIKitDocsPage() {
  return (
    <>
      <div className="col-start-1 row-span-2 row-start-1 max-2xl:hidden">
        <UIKitSidebar currentComponent="" />
      </div>
      <div className="col-start-3 row-start-1 max-sm:col-span-full max-sm:col-start-1">
        <div className="relative isolate">
          <div className="line-y px-4 py-2 sm:px-2">
            <h1 className="text-3xl font-medium tracking-tight">Components</h1>
            <p className="mt-4 max-w-2xl text-base/7 text-gray-600">
              {uiKitData.template.description}
            </p>
          </div>

          <div className="line-y mt-12 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:gap-x-8">
            {uiKitData.components.map((component) => (
              <Link
                key={component.name}
                href={`/plus/ui-kit/docs/${component.name.toLowerCase().replace(/\s+/g, '-')}`}
                className="group relative"
              >
                <div className="aspect-[2/1] w-full overflow-hidden rounded-lg bg-gray-100">
                  <img
                    src={component.image}
                    alt={`${component.name} preview`}
                    className="h-full w-full object-cover object-center"
                  />
                </div>
                <h3 className="mt-4 text-sm font-medium text-gray-900">{component.name}</h3>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
} 