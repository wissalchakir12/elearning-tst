"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Link from "next/link";

const blocks = [
  { name: "Hero Sections", count: 12, href: "/plus/ui-blocks/marketing/sections/heroes" },
  { name: "CTA Sections", count: 11, href: "/plus/ui-blocks/marketing/sections/cta" },
  { name: "Pricing Sections", count: 14, href: "/plus/ui-blocks/marketing/sections/pricing" },
  { name: "Stats", count: 10, href: "/plus/ui-blocks/marketing/sections/stats" },
  { name: "Testimonials", count: 9, href: "/plus/ui-blocks/marketing/sections/testimonials" },
  { name: "Team Sections", count: 9, href: "/plus/ui-blocks/marketing/sections/team" },
  { name: "Forms", count: 12, href: "/plus/ui-blocks/application/sections/forms" },
  { name: "Navigation", count: 9, href: "/plus/ui-blocks/application/sections/navigation" },
  { name: "Product Lists", count: 9, href: "/plus/ui-blocks/ecommerce/sections/product-lists" },
  { name: "Dashboards", count: 8, href: "/plus/ui-blocks/application/sections/dashboards" },
  { name: "Checkout Forms", count: 6, href: "/plus/ui-blocks/ecommerce/sections/checkout" },
  { name: "Product Detail", count: 8, href: "/plus/ui-blocks/ecommerce/sections/product-detail" }
];

export function UIBlocks() {
  return (
    <section className="py-20 bg-zinc-50">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900 md:text-4xl mb-4">
            Beautiful UI components, built for real-world projects.
          </h2>
          <p className="text-lg text-zinc-600 mb-8">
            A library of 500+ professionally designed, expertly crafted component examples you can drop into your Tailwind projects and customize to your heart's content.
          </p>

          <div className="flex justify-center space-x-2 mb-12">
            <Button asChild variant="outline" className="rounded-full px-6">
              <Link href="/plus/ui-blocks/marketing">Marketing</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full px-6">
              <Link href="/plus/ui-blocks/application">Application UI</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full px-6">
              <Link href="/plus/ui-blocks/ecommerce">Ecommerce</Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {blocks.map((block, index) => (
            <Card key={index} className="border-zinc-200 overflow-hidden hover:shadow-md transition-shadow">
              <Link href={block.href} className="flex flex-col h-full">
                <div className="aspect-[4/3] bg-zinc-100 flex items-center justify-center text-zinc-400">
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
          <Button asChild variant="outline" className="rounded-full px-6">
            <Link href="/plus/ui-blocks">See more</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
