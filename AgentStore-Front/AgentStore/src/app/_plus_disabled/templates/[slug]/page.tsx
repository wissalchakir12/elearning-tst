import { templates } from "@/data/templates";
import { notFound } from "next/navigation";
import { SectionLabel } from "@/components/sections/SectionLabel";

import SimpleHeroSection from "@/components/sections/SimpleHeroSection";
import { PricingSection } from "@/components/sections/PricingSection";
import { TestimonialSection } from "@/components/sections/TestimonialSection";
import { FeaturesSection } from "@/components/sections/FeaturesSection";
import { TechnoSection } from "@/components/sections/TechnoSection";
import { ScreenshotsSection } from "@/components/sections/ScreenshotsSection";
import { PreviewSection } from "@/components/sections/PreviewSection";

type Props = {
  params: {
    slug: string;
  };
};

export default function TemplatePage({ params }: Props) {
  const template = templates.find((t) => t.slug === params.slug);

  if (!template) {
    notFound();
  }

  return (
    <div className="col-start-3 row-start-1 max-sm:col-span-full max-sm:col-start-1">
    <div className="relative">
        <SimpleHeroSection 
          name={template.name}
          category={template.category}
          tagline={template.tagline}
        />

        <PreviewSection
          title={`${template.name} Template`}
          description={template.description}
          previewUrl={template.demoUrl}
          imageSrc={template.cover}
          imageAlt={`${template.name} template preview`}
        />

      <div className="mt-16 grid grid-cols-1 gap-y-16 lg:mt-24 lg:grid-cols-[1fr_2.5rem_3fr] lg:gap-y-24 xl:grid-cols-[1fr_2.5rem_2fr]">
        <div className="col-start-2 row-span-3 row-start-1 border-x border-gray-950/5 max-lg:hidden"></div>

          <FeaturesSection 
            description={template.description}
            features={template.features}
          />

          <ScreenshotsSection 
            images={template.images}
            templateName={template.name}
          />

          <TechnoSection technologies={template.technologies} />
        </div>

        {/* Pricing Section */}
        <div id="pricing" className="col-span-full">
          <PricingSection pricing={{
            name: template.name,
            description: template.description,
            price: template.price,
            tagline: template.tagline,
            features: [
              "Unlimited projects — buy once and use this template for as many projects as you need, both personal and commercial.",
              "Free updates — any updates we make to this template are included with your original purchase.",
              "Simple .zip file — the template is delivered as a simple archive you can unzip and start playing with right away."
            ]
          }} />
        </div>

        <TestimonialSection testimonials={template.testimonials} />
    </div>  
    </div>
  );
}

export function generateStaticParams() {
  return templates.map((template) => ({
    slug: template.slug,
  }));
} 