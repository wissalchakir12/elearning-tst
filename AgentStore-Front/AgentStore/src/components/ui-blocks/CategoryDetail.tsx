"use client";

import { Card } from "@/components/ui/card";
import Link from "next/link";

// Define types for better type safety
type Block = {
  name: string;
  count: number;
  path: string;
};

type CategoryType = {
  title: string;
  description: string;
  blocks: Block[];
};

type CategoryKey = "marketing" | "application" | "ecommerce";

type Categories = {
  [K in CategoryKey]: CategoryType;
};

const categoryData: Categories = {
  marketing: {
    title: "Marketing UI Components",
    description: "Beautiful UI components for marketing websites and landing pages.",
    blocks: [
      { name: "Hero Sections", count: 12, path: "/plus/ui-blocks/marketing/sections/heroes" },
      { name: "CTA Sections", count: 11, path: "/plus/ui-blocks/marketing/sections/cta" },
      { name: "Pricing Sections", count: 14, path: "/plus/ui-blocks/marketing/sections/pricing" },
      { name: "Stats", count: 10, path: "/plus/ui-blocks/marketing/sections/stats" },
      { name: "Testimonials", count: 9, path: "/plus/ui-blocks/marketing/sections/testimonials" },
      { name: "Team Sections", count: 9, path: "/plus/ui-blocks/marketing/sections/team" },
      { name: "FAQs", count: 10, path: "/plus/ui-blocks/marketing/sections/faqs" },
      { name: "Footers", count: 14, path: "/plus/ui-blocks/marketing/sections/footers" },
      { name: "Newsletter", count: 8, path: "/plus/ui-blocks/marketing/sections/newsletter" },
      { name: "Headers", count: 11, path: "/plus/ui-blocks/marketing/sections/headers" },
      { name: "Feature Sections", count: 13, path: "/plus/ui-blocks/marketing/sections/features" },
      { name: "Contact Forms", count: 7, path: "/plus/ui-blocks/marketing/sections/contact" }
    ]
  },
  application: {
    title: "Application UI Components",
    description: "UI components for application interfaces and dashboards.",
    blocks: [
      { name: "Dashboards", count: 8, path: "/plus/ui-blocks/application/sections/dashboards" },
      { name: "Data Tables", count: 9, path: "/plus/ui-blocks/application/sections/tables" },
      { name: "Forms", count: 12, path: "/plus/ui-blocks/application/sections/forms" },
      { name: "Lists", count: 10, path: "/plus/ui-blocks/application/sections/lists" },
      { name: "Cards", count: 11, path: "/plus/ui-blocks/application/sections/cards" },
      { name: "Navigation", count: 9, path: "/plus/ui-blocks/application/sections/navigation" },
      { name: "Modals", count: 7, path: "/plus/ui-blocks/application/sections/modals" },
      { name: "Dropdowns", count: 6, path: "/plus/ui-blocks/application/sections/dropdowns" },
      { name: "Sidebars", count: 8, path: "/plus/ui-blocks/application/sections/sidebars" },
      { name: "Alerts", count: 7, path: "/plus/ui-blocks/application/sections/alerts" },
      { name: "Tabs", count: 6, path: "/plus/ui-blocks/application/sections/tabs" },
      { name: "Settings Screens", count: 5, path: "/plus/ui-blocks/application/sections/settings" }
    ]
  },
  ecommerce: {
    title: "Ecommerce UI Components",
    description: "UI components for online stores and ecommerce websites.",
    blocks: [
      { name: "Product Lists", count: 9, path: "/plus/ui-blocks/ecommerce/sections/product-lists" },
      { name: "Product Detail", count: 8, path: "/plus/ui-blocks/ecommerce/sections/product-detail" },
      { name: "Shopping Carts", count: 7, path: "/plus/ui-blocks/ecommerce/sections/shopping-carts" },
      { name: "Checkout Forms", count: 6, path: "/plus/ui-blocks/ecommerce/sections/checkout" },
      { name: "Product Categories", count: 5, path: "/plus/ui-blocks/ecommerce/sections/product-categories" },
      { name: "Order History", count: 4, path: "/plus/ui-blocks/ecommerce/sections/order-history" },
      { name: "Reviews", count: 6, path: "/plus/ui-blocks/ecommerce/sections/reviews" },
      { name: "Product Filters", count: 5, path: "/plus/ui-blocks/ecommerce/sections/filters" },
      { name: "Product Galleries", count: 7, path: "/plus/ui-blocks/ecommerce/sections/galleries" },
      { name: "Order Confirmation", count: 4, path: "/plus/ui-blocks/ecommerce/sections/confirmation" },
      { name: "Wishlists", count: 3, path: "/plus/ui-blocks/ecommerce/sections/wishlists" },
      { name: "Product Comparison", count: 3, path: "/plus/ui-blocks/ecommerce/sections/comparison" }
    ]
  }
};

export function CategoryDetail({ category }: { category: CategoryKey }) {
  const data = categoryData[category];

  return (
    <section className="py-16 bg-zinc-50">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 md:text-4xl mb-4">
            {data.title}
          </h1>
          <p className="text-lg text-zinc-600">
            {data.description}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {data.blocks.map((block, index) => (
            <Card key={index} className="border-zinc-200 overflow-hidden hover:shadow-md transition-shadow">
              <Link href={block.path} className="flex flex-col h-full">
                <div className="aspect-[4/3] bg-gradient-to-br from-zinc-100 to-zinc-200 flex items-center justify-center text-zinc-400">
                  {block.name} Preview
                </div>
                <div className="p-4">
                  <h3 className="font-medium text-zinc-900">{block.name}</h3>
                  <p className="text-sm text-zinc-600">{block.count} components</p>
                </div>
              </Link>
            </Card>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/plus/ui-blocks"
            className="inline-flex items-center text-sm font-medium text-zinc-900 hover:text-zinc-700"
          >
            ← Back to UI Blocks
          </Link>
        </div>
      </div>
    </section>
  );
}
