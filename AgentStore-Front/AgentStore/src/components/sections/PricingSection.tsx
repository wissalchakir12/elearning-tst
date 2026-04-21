import { PricingInfo } from "@/data/ui-kit";
import { TailwindPlusPricing } from "@/components/content/TailwindPlusPricing";

interface PricingSectionProps {
  pricing: PricingInfo;
}

export function PricingSection({ pricing }: PricingSectionProps) {
  return (
    <div id="pricing" className="line-y mt-40 grid scroll-mt-20 grid-cols-1 gap-x-10 lg:grid-cols-2 lg:grid-rows-[1fr_auto]">
      <div className="col-start-1 row-start-1 flex flex-col gap-5 lg:border-r lg:border-gray-950/5 lg:pb-10">
        <div className="lg:line-b/half max-lg:line-b grid grid-cols-1 gap-y-2 px-4 py-2 sm:px-2">
          <h2 className="text-sky-500 font-mono text-[0.8125rem] leading-6 font-medium tracking-widest text-balance uppercase text-gray-600 min-[105rem]:absolute min-[105rem]:top-0 min-[105rem]:-left-10 min-[105rem]:origin-bottom-right min-[105rem]:-translate-x-full min-[105rem]:-translate-y-full min-[105rem]:-rotate-90 min-[105rem]:pr-2">
            Pricing
          </h2>
          <p className="text-[2.5rem]/none font-medium tracking-tight text-pretty">Simple, straightforward pricing.</p>
        </div>
        <div className="lg:line-y/half max-lg:line-y px-4 py-2 sm:px-2">
          <p className="max-w-2xl text-sm/7 text-gray-600">Get started with Catalyst today and build better applications faster with our modern UI components.</p>
        </div>
        <div className="lg:line-y/half max-lg:line-y px-4 py-2 sm:px-2">
          <div className="flex flex-wrap gap-10">
            <div className="flex items-center gap-3 text-sm/6 font-semibold text-gray-950">
              <svg className="size-8 flex-none stroke-current text-gray-400" fill="none">
                <ellipse cx="16" cy="16" rx="13" ry="5"></ellipse>
                <ellipse cx="16" cy="16" rx="13" ry="5" transform="rotate(60 16 16)"></ellipse>
                <ellipse rx="13" ry="5" transform="matrix(-.5 .86603 .86603 .5 16 16)"></ellipse>
                <circle cx="16" cy="16" r="2"></circle>
              </svg>
              React
            </div>
            <div className="flex items-center gap-3 text-sm/6 font-semibold text-gray-950">
              <svg className="size-8 flex-none stroke-current text-gray-400" fill="none">
                <defs>
                  <linearGradient id="next-icon-gradient-a" x1="15.125" y1="18.25" x2="24.25" y2="27.375" gradientUnits="userSpaceOnUse">
                    <stop offset=".24" stopColor="currentColor"></stop>
                    <stop offset="1" stopColor="currentColor" stopOpacity="0"></stop>
                  </linearGradient>
                  <linearGradient id="next-icon-gradient-b" x1="20.5" y1="11.25" x2="20.5" y2="18.25" gradientUnits="userSpaceOnUse">
                    <stop stopColor="currentColor"></stop>
                    <stop offset="1" stopColor="currentColor" stopOpacity="0"></stop>
                  </linearGradient>
                </defs>
                <path d="M16.25 28.5c6.765 0 12.25-5.485 12.25-12.25S23.015 4 16.25 4 4 9.485 4 16.25 9.485 28.5 16.25 28.5Z"></path>
                <path d="M12 21.5V12l12.25 14.25" stroke="url(#next-icon-gradient-a)"></path>
                <path d="M21.25 12a.75.75 0 1 0-1.5 0v8.17l1.5 1.64V12Z" fill="url(#next-icon-gradient-b)" strokeWidth="0"></path>
              </svg>
              Next.js
            </div>
          </div>
        </div>
      </div>
      <div className="max-lg:row-start-3 lg:row-start-2 bg-gray-950/5 py-[calc(--spacing(2)+1px)] max-lg:-mx-px max-lg:px-[calc(--spacing(2)+1px)] max-lg:pt-0 lg:line-t/half lg:-ml-px lg:border-r lg:border-gray-950/5 lg:pr-2 lg:pl-[calc(--spacing(2)+1px)]">
        <div className="grid grid-cols-1 gap-y-6 rounded-2xl bg-white p-6 sm:rounded-4xl sm:p-10">
          <div className="flex gap-2">
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-6 w-4 shrink-0">
              <path data-highlight="true" className="fill-gray-300" d="M10.818 4.325 11 2.5l.182 1.825a4 4 0 0 0 3.484 3.57L15.5 8l-.834.104a4 4 0 0 0-3.484 3.571L11 13.5l-.182-1.825a4 4 0 0 0-3.484-3.57L6.5 8l.834-.104a4 4 0 0 0 3.484-3.571Z"></path>
              <path fill="currentColor" d="M11 2a.5.5 0 0 1 .498.45l.182 1.825A3.5 3.5 0 0 0 14.729 7.4l.833.104a.5.5 0 0 1 0 .992l-.833.104a3.5 3.5 0 0 0-3.049 3.125l-.182 1.825a.5.5 0 0 1-.995 0l-.183-1.825A3.5 3.5 0 0 0 7.271 8.6l-.833-.104a.5.5 0 0 1 0-.992l.833-.104a3.5 3.5 0 0 0 3.049-3.125l.182-1.825A.5.5 0 0 1 11 2Zm0 3.638A4.507 4.507 0 0 1 8.751 8 4.507 4.507 0 0 1 11 10.363 4.507 4.507 0 0 1 13.249 8 4.507 4.507 0 0 1 11 5.638ZM3 0a.5.5 0 0 1 .485.379l.209.836a1.5 1.5 0 0 0 1.091 1.091l.836.209a.5.5 0 0 1 0 .97l-.836.209a1.5 1.5 0 0 0-1.091 1.091l-.209.836a.5.5 0 0 1-.97 0l-.209-.836a1.5 1.5 0 0 0-1.091-1.091l-.836-.209a.5.5 0 0 1 0-.97l.836-.209a1.5 1.5 0 0 0 1.091-1.091l.209-.836A.5.5 0 0 1 3 0Zm0 2.128A2.502 2.502 0 0 1 2.128 3c.359.213.659.513.872.872.213-.359.513-.659.872-.872A2.502 2.502 0 0 1 3 2.128ZM4 10a.5.5 0 0 1 .485.379l.209.836a1.5 1.5 0 0 0 1.091 1.091l.836.209a.5.5 0 0 1 0 .97l-.836.209a1.5 1.5 0 0 0-1.091 1.091l-.209.836a.5.5 0 0 1-.97 0l-.209-.836a1.5 1.5 0 0 0-1.091-1.091l-.836-.209a.5.5 0 0 1 0-.97l.836-.209a1.5 1.5 0 0 0 1.091-1.091l.209-.836A.5.5 0 0 1 4 10Zm0 2.128a2.502 2.502 0 0 1-.872.872c.359.213.659.513.872.872.213-.359.513-.659.872-.872A2.502 2.502 0 0 1 4 12.128Z" clipRule="evenodd" fillRule="evenodd"></path>
            </svg>
            <p className="font-mono text-[0.8125rem] leading-6 font-medium tracking-widest text-balance uppercase text-gray-600">
              {pricing.name} — {pricing.description}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-x-4">
              <p className="text-5xl font-light *:font-medium">€<span>{pricing.price}</span></p>
              <div>
                <p className="text-sm/6 font-semibold">one time payment</p>
                <p className="text-sm/6 text-gray-600">plus local taxes</p>
              </div>
            </div>
            <a className="inline-flex justify-center rounded-full px-4 py-2 text-sm/6 font-semibold text-gray-950 ring-1 ring-gray-950/10 hover:ring-gray-950/20" href="#">
              Get UI Kit
            </a>
          </div>
          <p className="max-w-2xl text-sm/7 text-gray-600">{pricing.tagline}</p>
          <hr className="border-gray-950/5" />
          <div className="@container">
            <ul className="group grid grid-cols-1 gap-x-10 gap-y-6 text-sm/7 text-gray-600 data-dark:text-gray-300 @3xl:grid-cols-2" role="list">
              {pricing.features.map((feature, index) => (
                <li key={index} className="grid max-w-2xl grid-cols-[auto_1fr] gap-6">
                  <svg aria-hidden="true" viewBox="0 0 22 22" className="h-7 w-5.5">
                    <path className="fill-sky-400/25" d="M22 11c0 6.075-4.925 11-11 11S0 17.075 0 11 4.925 0 11 0s11 4.925 11 11Z"></path>
                    <path className="fill-sky-400/25" d="M11 21c5.523 0 10-4.477 10-10S16.523 1 11 1 1 5.477 1 11s4.477 10 10 10Zm0 1c6.075 0 11-4.925 11-11S17.075 0 11 0 0 4.925 0 11s4.925 11 11 11Z" clipRule="evenodd" fillRule="evenodd"></path>
                    <path className="fill-sky-400" d="m14.684 7.82-4.079 6.992L7.293 11.5 8 10.793l2.395 2.395 3.425-5.872.864.504Z" clipRule="evenodd" fillRule="evenodd"></path>
                  </svg>
                  <p><strong className="font-semibold text-gray-950 group-data-dark:text-white">{feature.split('—')[0].trim()}</strong>{feature.includes('—') ? ' — ' + feature.split('—')[1].trim() : ''}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="col-start-2 row-start-1 row-span-2 ">
        <div className="sticky top-0 pt-4">
          <TailwindPlusPricing />
        </div>
      </div>
    </div>
  );
} 