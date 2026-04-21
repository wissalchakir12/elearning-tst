"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Link from "next/link";

const templates = [
  { name: "Spotlight", description: "Personal website template" },
  { name: "Radiant", description: "SaaS marketing template" },
  { name: "Studio", description: "Agency template" },
  { name: "Salient", description: "SaaS marketing template" },
  { name: "Protocol", description: "API reference template" },
  { name: "Primer", description: "Info product template" },
  { name: "Commit", description: "Changelog template" },
  { name: "Transmit", description: "Podcast template" },
  { name: "Pocket", description: "App marketing template" },
  { name: "Syntax", description: "Documentation template" },
  { name: "Keynote", description: "Conference template" }
];

export function Templates() {
  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900 md:text-4xl mb-4">
            Modern website templates, ready for your next launch.
          </h2>
          <p className="text-lg text-zinc-600 mb-8">
            Visually-stunning, customizable site templates built with React and Next.js. Your perfect starting point and the ultimate resource for learning expert Tailwind CSS techniques.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {templates.slice(0, 9).map((template, index) => (
            <Card key={index} className="border-zinc-200 overflow-hidden">
              <div className="flex flex-col h-full">
                <div className="aspect-video bg-zinc-100 flex items-center justify-center text-zinc-400">
                  {template.name} Preview
                </div>
                <div className="p-4">
                  <h3 className="font-medium text-zinc-900">{template.name}</h3>
                  <p className="text-sm text-zinc-600">{template.description}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Button asChild variant="outline" className="rounded-full px-6">
            <Link href="#">Learn more about templates</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
