import Link from 'next/link';
import Image from 'next/image';

interface ListItem {
  name: string;
  slug: string;
  description: string;
  tagline: string;
  price: number;
  images: string[];
}

interface ListSectionProps {
  title?: string;
  description?: string;
  subTitle?: string;
  items: ListItem[];
  showHeader?: boolean;
}

export default function ListSection({ title, description, subTitle, items, showHeader = true }: ListSectionProps) {
  return (
    <section className="mt-20 sm:mt-40">
      {true && (
        <div className="line-y px-4 py-2 sm:px-2">
          {subTitle && (
            <p className="text-pink-500 font-mono text-[0.8125rem]/6 font-medium tracking-widest text-pretty uppercase lg:absolute lg:top-0 lg:-left-10 lg:origin-bottom-right lg:-translate-x-full lg:-translate-y-full lg:-rotate-90 lg:pr-2">
              {subTitle}
            </p>
          )}
          {title && (
            <h2 className="max-w-3xl text-3xl font-medium tracking-tight text-pretty md:text-2.5xl/14">
              {title}
            </h2>
          )}
          {description && (
            <p className="mt-4 max-w-2xl text-base/7 text-gray-600">
              {description}
            </p>
          )}
        </div>
      )}

      <div className="col-start-3 row-start-4 grid grid-cols-1 gap-24 max-sm:col-span-full max-sm:col-start-1">
        {items.map((item) => (
          <section key={item.slug} className="border-y border-gray-950/5 relative grid grid-cols-1 gap-y-6 gap-x-10 xl:gap-x-6 2xl:gap-x-10 md:grid-cols-[minmax(300px,1fr)_minmax(0,340px)] lg:grid-cols-[minmax(300px,1fr)_repeat(2,minmax(0,340px))] xl:grid-cols-[minmax(300px,1fr)_repeat(3,minmax(0,340px))]">
            <div className="grid grid-rows-[1fr_auto] md:border-r md:border-gray-950/5">
              <div className="grid grid-cols-1 items-center">
                <div className="px-4 py-2 sm:px-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base/7 font-semibold">
                      <Link href={`/plus/templates/${item.slug}`}>
                        <div className="absolute inset-0"></div>
                        {item.name}
                      </Link>
                    </h3>
                  </div>
                  <p className="font-mono text-xs/6 font-medium tracking-wide text-gray-500">
                    {item.description}
                  </p>
                  <p className="mt-4 text-sm/6 text-gray-600 md:max-w-2xs">
                    {item.tagline}
                  </p>
                </div>
              </div>
              <div className="border-t border-gray-950/5 px-4 py-2 max-md:border-y sm:px-2">
                <p className="text-sm/6 text-gray-600">
                  <span className="font-semibold text-gray-950">€{item.price}</span> or included with all-access
                </p>
              </div>
            </div>
            {item.images.map((image, index) => (
              <div key={index} className="border-x border-gray-950/5 p-2 max-md:border-t max-xl:last:hidden max-lg:nth-[3]:hidden last:border-r-0 max-xl:nth-[3]:border-r-0 max-lg:nth-[2]:border-r-0">
                <Image
                  src={image}
                  alt={`${item.name} preview ${index + 1}`}
                  width={560}
                  height={380}
                  className="aspect-[560/380] w-full rounded-xl"
                />
              </div>
            ))}
          </section>
        ))}
      </div>
    </section>
  );
} 