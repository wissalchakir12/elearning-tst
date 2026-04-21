import { SectionLabel } from "./SectionLabel";

interface FeaturesSectionProps {
  description: string;
  features: {
    title: string;
    description: string;
  }[];
}

export function FeaturesSection({ description, features }: FeaturesSectionProps) {
  return (
    <section className="line-y col-span-full row-start-1 grid grid-cols-subgrid py-2 relative">
      <SectionLabel>Built for developers</SectionLabel>
      <h2 className="px-4 text-2xl/10 font-medium tracking-tight text-gray-950 dark:text-zinc-50 sm:px-2">Purpose</h2>
      <div className="col-start-3 px-4 max-lg:mt-2 sm:px-2">
        <div className="grid max-w-2xl grid-cols-1 gap-6 text-sm/7 text-gray-600 dark:text-zinc-300 [&_strong]:font-semibold [&_strong]:text-gray-950 dark:[&_strong]:text-zinc-100 [&_h2]:text-base/7 [&_h2]:font-semibold [&_h2]:text-gray-950 dark:[&_h2]:text-zinc-100 [&_h3]:font-semibold [&_h3]:text-gray-950 dark:[&_h3]:text-zinc-100 [&_a]:font-semibold [&_a]:text-gray-950 [&_a]:underline [&_a]:decoration-sky-400 [&_a]:underline-offset-4 [&_a]:hover:text-sky-500 dark:[&_a]:text-sky-300 dark:[&_a]:hover:text-sky-200 [&_li]:relative [&_li]:before:absolute [&_li]:before:-left-6 [&_li]:before:-top-0.5 [&_li]:before:text-gray-300 [&_li]:before:content-['▪'] dark:[&_li]:before:text-zinc-600 [&_ul]:pl-9 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:border-4 [&_pre]:border-gray-950 [&_pre]:bg-gray-900 [&_pre]:p-4 [&_pre]:text-white [&_pre]:outline-1 [&_pre]:-outline-offset-5 [&_pre]:outline-white/10 [&_pre_code]:bg-gray-900 [&_code]:not-in-[pre]:font-medium [&_code]:not-in-[pre]:text-gray-950 dark:[&_code]:not-in-[pre]:text-zinc-200 [&_code]:not-in-[pre]:before:content-['`'] [&_code]:not-in-[pre]:after:content-['`']">
          <p>{description}</p>
         </div>
        
        <div className="mt-10 grid max-w-2xl grid-cols-1 gap-6 gap-y-10 text-sm/7 text-gray-600 dark:text-zinc-300 max-xl:max-w-2xl lg:mt-15 xl:grid-cols-2 [&_strong]:font-semibold [&_strong]:text-gray-950 dark:[&_strong]:text-zinc-100 [&_h2]:text-base/7 [&_h2]:font-semibold [&_h2]:text-gray-950 dark:[&_h2]:text-zinc-100 [&_h3]:font-semibold [&_h3]:text-gray-950 dark:[&_h3]:text-zinc-100 [&_a]:font-semibold [&_a]:text-gray-950 [&_a]:underline [&_a]:decoration-sky-400 [&_a]:underline-offset-4 [&_a]:hover:text-sky-500 dark:[&_a]:text-sky-300 dark:[&_a]:hover:text-sky-200 [&_li]:relative [&_li]:before:absolute [&_li]:before:-left-6 [&_li]:before:-top-0.5 [&_li]:before:text-gray-300 dark:[&_li]:before:text-zinc-600 [&_li]:before:content-[] [&_ul]:pl-9 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:border-4 [&_pre]:border-gray-950 [&_pre]:bg-gray-900 [&_pre]:p-4 [&_pre]:text-white [&_pre]:outline-1 [&_pre]:-outline-offset-5 [&_pre]:outline-white/10 [&_pre_code]:bg-gray-900 [&_code]:not-in-[pre]:font-medium [&_code]:not-in-[pre]:text-gray-950 dark:[&_code]:not-in-[pre]:text-zinc-200 [&_code]:not-in-[pre]:before:content-[] [&_code]:not-in-[pre]:after:content-[]">
          {features.map((feature, index) => (
            <p key={index}>
              <strong>{feature.title}</strong> — {feature.description}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
} 