"use client";

import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface PricingFeature {
  title: string;
  color: string;
  description: string;
}

interface PricingPlan {
  name: string;
  description: string;
  price: string;
  features: Array<{
    title: string;
    description: string;
  }>;
  buttonText: string;
  buttonLink: string;
  theme: 'light' | 'dark';
}

interface PricingSection2Props {
  title: string;
  description: string;
  subTitle: string;
  features: PricingFeature[];
  plans: PricingPlan[];
  className?: string;
}

export function PricingSection2({ title, description, subTitle,  features, plans, className="mt-24 sm:mt-32 lg:mt-40" }: PricingSection2Props) {
  return (
    <section className={`line-y ${className}`}>
      {/* Header */}
      {(title||description) && (
        <div className=" px-4 py-2 sm:px-2">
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

      {/* Content Grid */}
      <div className="line-y mt-10 grid grid-cols-1 gap-x-10 xl:mt-15 xl:grid-cols-2">
        {/* Features */}
        <div className="grid grid-cols-1 px-4 py-12 sm:px-12 lg:max-xl:grid-cols-2 lg:max-xl:gap-x-12 lg:max-xl:py-16 xl:border-r xl:border-gray-950/5">
          {features.map((feature) => (
            <div key={feature.title} className="flex gap-4 sm:gap-8">
              <div className="flex flex-col">
                <svg className="w-20 shrink-0 sm:w-30" aria-hidden="true" fill="none" viewBox="0 0 120 72">
                  <path className="fill-white" d="M56.095 7 8.464 34.5c-.957.553-1.435 1.276-1.435 2v3c0 .724.478 1.448 1.435 2L56.095 69c1.913 1.105 5.015 1.105 6.928 0l47.632-27.5c.956-.552 1.435-1.276 1.435-2v-3c-.001-.724-.479-1.447-1.435-2L63.023 7c-1.913-1.104-5.015-1.104-6.928 0" />
                  <path stroke="currentColor" strokeOpacity="0.4" d="M112.09 36.5c-.001-.724-.479-1.447-1.435-2L63.023 7c-1.913-1.104-5.015-1.104-6.928 0L8.464 34.5c-.957.553-1.435 1.276-1.435 2m105.061 0c0 .724-.479 1.448-1.435 2L63.023 66c-1.913 1.105-5.015 1.105-6.928 0L8.464 38.5c-.957-.552-1.435-1.276-1.435-2m105.061 0v3c0 .724-.479 1.448-1.435 2L63.023 69c-1.913 1.105-5.015 1.105-6.928 0L8.464 41.5c-.957-.552-1.435-1.276-1.435-2v-3" />
                </svg>
                <div className="-my-2 grid h-full w-full flex-1 grid-cols-[1px_1fr_1px_1fr_1px] grid-rows-[1.25rem_1.25rem_1.25rem_auto_1.25rem] px-3 sm:-my-4 sm:px-4 lg:max-xl:hidden">
                  <div className="col-start-1 row-span-3 row-start-1 border-r border-gray-950/10"></div>
                  <div className="col-start-3 row-start-2 border-r border-gray-950/10"></div>
                  <div className="col-start-4 row-span-3 row-start-1 border-r border-gray-950/10"></div>
                  <div className="col-start-1 row-span-2 row-start-4 border-r border-dashed border-gray-950/10"></div>
                  <div className="col-start-3 row-span-2 row-start-3 border-r border-dashed border-gray-950/10"></div>
                  <div className="col-start-4 row-span-2 row-start-4 border-r border-dashed border-gray-950/10"></div>
                </div>
              </div>
              <div className="pb-10">
                <p className={cn("font-mono text-[0.8125rem]/6 font-medium tracking-widest text-pretty uppercase", {
                  'text-[#35d399]': feature.color === 'indigo',
                  'text-sky-500': feature.color === 'sky',
                  'text-pink-500': feature.color === 'pink',
                  'text-violet-500': feature.color === 'violet',
                })}>{feature.title}</p>
                <p className="mt-2 max-w-xl text-sm/8 text-gray-600">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 gap-2 lg:max-xl:grid-cols-2 bg-gray-950/5 py-[calc(theme(spacing.2)+1px)] max-xl:-mx-px max-xl:px-[calc(theme(spacing.2)+1px)] xl:-mr-px xl:border-l xl:border-gray-950/5 xl:pr-[calc(theme(spacing.2)+1px)] xl:pl-2">
          {plans.map((plan) => (
            <div key={plan.name} className={cn("flex items-center rounded-2xl p-6 sm:rounded-4xl sm:p-10", {
              'bg-white': plan.theme === 'light',
              'bg-gray-950': plan.theme === 'dark'
            })}>
              <div>
                <p className={cn("font-mono text-[0.8125rem]/6 font-medium tracking-widest text-pretty uppercase", {
                  'text-gray-600': plan.theme === 'light',
                  'text-gray-300': plan.theme === 'dark'
                })}>{plan.name}</p>
                <p className={cn("mt-2 text-base/6", {
                  'text-gray-900': plan.theme === 'light',
                  'text-white': plan.theme === 'dark'
                })}>{plan.description}</p>
                <div className="mt-6">
                  <div className="flex flex-wrap items-center justify-between gap-6">
                    <div className="flex items-center gap-x-4">
                      <p className={cn("text-6xl font-light *:font-medium", {
                        'text-gray-900': plan.theme === 'light',
                        'text-white': plan.theme === 'dark'
                      })}>€<span>{plan.price}</span></p>
                      <div>
                        <p className={cn("text-sm/6 font-semibold", {
                          'text-gray-900': plan.theme === 'light',
                          'text-white': plan.theme === 'dark'
                        })}>one time payment</p>
                        <p className={cn("text-sm/6", {
                          'text-gray-600': plan.theme === 'light',
                          'text-gray-300': plan.theme === 'dark'
                        })}>plus local taxes</p>
                      </div>
                    </div>
                    <Link 
                      href={plan.buttonLink} 
                      className={cn("inline-flex justify-center rounded-full px-4 py-2 text-sm/6 font-semibold", {
                        'bg-gray-950 text-white hover:bg-gray-800': plan.theme === 'light',
                        'bg-white text-gray-950 hover:bg-gray-200': plan.theme === 'dark'
                      })}
                    >
                      {plan.buttonText}
                    </Link>
                  </div>
                </div>
                {plan.features.map((feature) => (
                  <div key={feature.title} className={cn("mt-10 flex gap-4 text-sm/7", {
                    'text-gray-600': plan.theme === 'light',
                    'text-gray-300': plan.theme === 'dark'
                  })}>
                    <svg className={cn("size-12 shrink-0", {
                      'fill-gray-950': plan.theme === 'light',
                      'fill-white': plan.theme === 'dark'
                    })} aria-hidden="true" viewBox="0 0 48 48">
                      {/* Icon SVG */}
                    </svg>
                    <p>
                      <strong className={cn("font-semibold", {
                        'text-gray-950': plan.theme === 'light',
                        'text-white': plan.theme === 'dark'
                      })}>{feature.title}</strong> — {feature.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
} 