"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

const uiKitComponents = [
  {
    name: "Button",
    icon: "⚡"
  },
  {
    name: "Input",
    icon: "📝"
  },
  {
    name: "Table",
    icon: "🔢"
  },
  {
    name: "Sidebar",
    icon: "🔍"
  },
  {
    name: "Checkbox",
    icon: "✓"
  },
  {
    name: "Radio groups",
    icon: "⚪"
  },
  {
    name: "Switch",
    icon: "🔄"
  },
  {
    name: "Description list",
    icon: "📋"
  },
  {
    name: "Badge",
    icon: "🏷️"
  },
  {
    name: "Listbox",
    icon: "📑"
  },
  {
    name: "Pagination",
    icon: "📄"
  },
  {
    name: "Dropdown",
    icon: "🔽"
  }
];

export function UIKit() {
  return (
    <section className="py-20 bg-zinc-50">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900 md:text-4xl mb-4">
            Meet Catalyst, a professional-grade UI kit for React applications.
          </h2>
          <p className="text-lg text-zinc-600 mb-8">
            A collection of beautiful, production-ready UI components to drop into your projects alongside your own code — yours to customize, adapt, and make your own.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 mb-16">
          <div>
            <div className="aspect-video bg-zinc-100 rounded-lg mb-6 flex items-center justify-center text-zinc-400 overflow-hidden relative">
              <div className="absolute inset-0 flex flex-col">
                <div className="h-12 bg-zinc-200 flex items-center px-4">
                  <div className="w-3 h-3 rounded-full bg-red-400 mr-2"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-400 mr-2"></div>
                  <div className="w-3 h-3 rounded-full bg-green-400 mr-2"></div>
                  <div className="flex-1"></div>
                </div>
                <div className="flex-1 bg-white p-4">
                  <div className="h-8 w-32 bg-blue-100 rounded mb-4"></div>
                  <div className="flex flex-wrap gap-2 mb-4">
                    <div className="h-10 w-24 bg-zinc-100 rounded flex items-center justify-center text-xs text-zinc-500">Button</div>
                    <div className="h-10 w-28 bg-zinc-800 rounded flex items-center justify-center text-xs text-white">Primary</div>
                    <div className="h-10 w-24 bg-blue-500 rounded flex items-center justify-center text-xs text-white">Action</div>
                  </div>
                  <div className="h-12 bg-zinc-100 rounded mb-4"></div>
                  <div className="h-24 bg-zinc-100 rounded mb-4"></div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {uiKitComponents.map((component, index) => (
                <div key={index} className="flex items-center p-3 bg-white rounded-lg border border-zinc-200 shadow-sm">
                  <div className="w-8 h-8 bg-blue-50 rounded-md flex items-center justify-center text-lg mr-3">
                    {component.icon}
                  </div>
                  <span className="text-sm font-medium text-zinc-700">{component.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="text-center">
          <Button asChild variant="outline" className="rounded-full px-6">
            <Link href="#">See more</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
