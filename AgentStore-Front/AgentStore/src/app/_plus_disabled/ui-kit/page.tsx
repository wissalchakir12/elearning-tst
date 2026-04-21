import Link from 'next/link';
import { uiKitData } from '@/data/ui-kit';
import { ArrowRightIcon } from '@radix-ui/react-icons';
import HeroSection from "@/components/sections/HeroSection";
import Image from "next/image";
import { SectionLabel } from "@/components/sections/SectionLabel";
import { PricingSection } from "@/components/sections/PricingSection";
import { TestimonialSection } from "@/components/sections/TestimonialSection";
import GallerySection from "@/components/sections/GallerySection";
import { PreviewSection } from "@/components/sections/PreviewSection";

const content = {
  subtitle: {
    mobile: "By the makers of Tailwind CSS",
    desktop: "UI Kit by the makers of Tailwind CSS"
  },
  heading: "Meet Catalyst, a beautiful, UI kit built with React and Tailwind CSS",
  features: [
    {
      icon: (
        <svg className="size-8 flex-none stroke-current text-gray-400" fill="none">
          <ellipse cx="16" cy="16" rx="13" ry="5"></ellipse>
          <ellipse cx="16" cy="16" rx="13" ry="5" transform="rotate(60 16 16)"></ellipse>
          <ellipse rx="13" ry="5" transform="matrix(-.5 .86603 .86603 .5 16 16)"></ellipse>
          <circle cx="16" cy="16" r="2"></circle>
        </svg>
      ),
      label: "React"
    },
    {
      icon: (
        <svg className="size-8 flex-none stroke-current text-gray-400" fill="none">
          <path d="M3.72 12.58a6 6 0 0 1 4.867-6.95l10.832-1.91a6 6 0 0 1 6.951 4.867l1.91 10.833a6 6 0 0 1-4.867 6.95l-10.832 1.91a6 6 0 0 1-6.951-4.866L3.72 12.58Z"></path>
          <path d="M6.674 12.06a3 3 0 0 1 2.434-3.476l10.832-1.91a3 3 0 0 1 3.476 2.434l.781 4.431-16.22 5.907-1.303-7.386Z"></path>
        </svg>
      ),
      label: "Headless UI"
    }
  ],
  description: "Move as fast as you can with a UI library without compromising on your own vision with modern UI components that are part of your own codebase.",
  cta: {
    primary: {
      label: "Documentation",
      href: "https://catalyst.tailwindui.com/docs",
      external: true
    },
    secondary: {
      label: "Get UI kit",
      href: "#pricing"
    }
  },
  gridProps: {
    columns: [
      {
        images: [
          'https://tailwindcss.com/plus-assets/img/heroes/ui-kit-col-1.png'
        ]
      },
      {
        reverse: true,
        images: [
          'https://tailwindcss.com/plus-assets/img/heroes/ui-kit-col-2.png',
               'https://tailwindcss.com/plus-assets/img/heroes/ui-kit-col-2.png'
        ]
      },
      {
        images: [
          'https://tailwindcss.com/plus-assets/img/heroes/ui-kit-col-3.png',
          'https://tailwindcss.com/plus-assets/img/heroes/ui-kit-col-3.png'
        ]
      },
         {  reverse: true,
        images: [
          'https://tailwindcss.com/plus-assets/img/heroes/ui-kit-col-1.png'
        ]
      }
    ],
    targetPositions: [
      892.622,  // First column
      1000.378,  // Second column
      950.622 ,
      692.622   // Third column
    ]
  }
};

export default function UIKitPage() {
  return (
    <div className="col-start-3 row-start-1 max-sm:col-span-full max-sm:col-start-1">
      <div className="relative isolate">
        {/* Hero section */}
        <HeroSection {...content} />
        
        <PreviewSection
          title="Every pixel designed with intent"
          description="Not too trendy, not too plain — Catalyst finds the perfect middle ground, blending depth, clarity, and motion into an interface that's as intuitive as it is beautiful."
          previewUrl="https://catalyst-demo.tailwindui.com"
          imageSrc="https://tailwindcss.com/plus-assets/img/templates/catalyst/screenshot.png"
          imageAlt="Catalyst UI Kit preview"
        />

        {/* Component Gallery */}
        <GallerySection
          id="components"
          subTitle="Components"
          title="A starter kit for building your own component systems"
          description="Catalyst gives you the perfect foundation for your own component system — production-ready React components with thoughtfully designed APIs designed to be copied into your codebase and fully yours to customize."
          categories={[
            {
              title: "Components",
              items: uiKitData.components.map(component => ({
                title: component.name,
                count: "View in docs",
                href: `ui-kit/${component.href}`,
                image: {
                  src: component.image,
                  alt: `${component.name} component preview`
                }
              }))
            }
          ]}
        />

        {/* Features Section */}
        <div className="mt-16 grid grid-cols-1 gap-y-16 lg:mt-24 lg:grid-cols-[1fr_2.5rem_3fr] lg:gap-y-24 xl:grid-cols-[1fr_2.5rem_2fr]">
          <div className="col-start-2 row-span-3 row-start-1 border-x border-gray-950/5 max-lg:hidden"></div>
          <section className="line-y col-span-full row-start-1 grid grid-cols-subgrid py-2 relative">
            <SectionLabel>Built for developers</SectionLabel>
            <h2 className="px-4 text-2xl/10 font-medium tracking-tight sm:px-2">What's included</h2>
            <div className="col-start-3 px-4 max-lg:mt-2 sm:px-2">
              <div className="mt-10 grid grid-cols-1 gap-10 max-xl:max-w-2xl lg:mt-15 xl:grid-cols-2 grid grid-cols-1 gap-6 text-sm/7 text-gray-600 [&_strong]:font-semibold [&_strong]:text-gray-950">
                <p>{uiKitData.template.description}</p>
                </div>
              
              <div className="mt-10 grid grid-cols-1 gap-10 max-xl:max-w-2xl lg:mt-15 xl:grid-cols-2 grid grid-cols-1 gap-6 text-sm/7 text-gray-600 [&_strong]:font-semibold [&_strong]:text-gray-950">
                {uiKitData.features.map((feature) => (
                  <p key={feature.title}>
                    <strong className="font-semibold">{feature.title}</strong> — {feature.description}
                  </p>
                ))}
              </div>
            </div>
          </section>

      

          {/* Technology Section */}
          <section className="line-y col-span-full row-start-3 grid grid-cols-subgrid py-2">
            <h2 className="px-4 text-2xl/10 font-medium tracking-tight sm:px-2">The technology</h2>
            <div className="col-start-3 px-4 max-lg:mt-2 sm:px-2">
              <div className="max-w-2xl grid grid-cols-1 gap-6 text-sm/7 text-gray-600">
                <p>Our templates are thoughtfully crafted with the latest and greatest versions of the tools we love so that they are easy to maintain, and actually fun to work on.</p>
              </div>
              <ul className="mt-10 grid grid-cols-2 gap-5 text-sm/7 lg:gap-10">
                {uiKitData.technologies.map((tech) => (
                  <li key={tech.name}>
                    <strong className="font-semibold">{tech.name}</strong> {tech.version}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
        {/* Pricing Section */}
        <PricingSection pricing={uiKitData.pricing} />

        {/* Testimonials section */}
        <TestimonialSection testimonials={uiKitData.testimonials} />
      </div>
    </div>
  );
} 