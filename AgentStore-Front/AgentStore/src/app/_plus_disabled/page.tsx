import Link from 'next/link';
import Image from 'next/image';
import ListSection from '@/components/sections/ListSection';
import SimpleHeroSection from "@/components/sections/SimpleHeroSection";
import { TabSection } from "@/components/sections/TabSection";
import { TestimonialSection } from "@/components/sections/TestimonialSection";
import { TabGridSection } from "@/components/sections/TabGridSection";
import { PricingSection2 } from "@/components/sections/PricingSection2";
import { FAQSection } from "@/components/sections/FAQSection";
import { homePageData } from "@/data/homepage";
import { gridTabs } from "@/data/homepage";
import GallerySection from "@/components/sections/GallerySection";

export default function HomePage() {
  return (
    <div className="col-start-3 row-start-1 max-sm:col-span-full max-sm:col-start-1">
      <div className="relative">
        <SimpleHeroSection {...homePageData.hero} />
        <TabSection tabs={gridTabs} className="mt-20" />
        <TestimonialSection testimonials={homePageData.testimonials} className="mt-20" />
      
        <TabGridSection title={homePageData.listSection.title} subTitle={homePageData.listSection.subTitle} description={homePageData.listSection.description} categories={homePageData.categories} className="mt-2 0" />
        

  {/* Templates Section */}
  <GallerySection id="Templates" {...homePageData.templates} className="mt-20" />


        {/* Component Gallery */}
        <GallerySection id="Components" {...homePageData.components} className="mt-20" />

      
        <PricingSection2 {...homePageData.pricing} className="mt-20" />
        <FAQSection {...homePageData.faq} className="mt-20" />
        <TestimonialSection testimonials={homePageData.testimonials} className="mt-20"  />
      </div>
    </div>
  );
}
