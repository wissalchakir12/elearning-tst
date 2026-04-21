"use client";

import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";

export function Hero() {
  return (
    <section className="relative py-20 overflow-hidden bg-white">
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-5xl mx-auto text-center mb-16">
          <span className="inline-block px-3 py-1 text-xs font-medium bg-zinc-100 text-zinc-600 rounded-full mb-4">
            By the makers of Tailwind CSS
          </span>
          <h1 className="text-5xl font-bold tracking-tight mb-6 text-zinc-900 md:text-6xl">
            Build your next idea even faster.
          </h1>
          <p className="text-xl text-zinc-600 max-w-3xl mx-auto mb-8">
            Beautifully designed, expertly crafted components and templates, built by the makers of Tailwind CSS. The perfect starting point for your next project.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button asChild className="bg-zinc-900 hover:bg-zinc-800 py-6 px-8 text-base">
              <Link href="/plus/templates">Explore templates</Link>
            </Button>
            <Button asChild variant="outline" className="py-6 px-8 text-base">
              <Link href="/plus/ui-blocks">Browse UI blocks</Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-12">
          <div className="bg-zinc-50 rounded-xl p-6 relative overflow-hidden">
            <h3 className="font-semibold mb-2 text-zinc-900">UI Blocks</h3>
            <p className="text-zinc-600 text-sm">
              Over 500+ professionally designed, fully responsive, expertly crafted components.
            </p>
            <div className="mt-4 h-[200px] bg-zinc-100 rounded-lg flex items-center justify-center text-zinc-400">
              UI Blocks Image Placeholder
            </div>
          </div>

          <div className="bg-zinc-50 rounded-xl p-6 relative overflow-hidden">
            <h3 className="font-semibold mb-2 text-zinc-900">Templates</h3>
            <p className="text-zinc-600 text-sm">
              Visually-stunning, easy to customize site templates built with React and Next.js.
            </p>
            <div className="mt-4 h-[200px] bg-zinc-100 rounded-lg flex items-center justify-center text-zinc-400">
              Templates Image Placeholder
            </div>
          </div>

          <div className="bg-zinc-50 rounded-xl p-6 relative overflow-hidden">
            <h3 className="font-semibold mb-2 text-zinc-900">UI Kit</h3>
            <p className="text-zinc-600 text-sm">
              A starter kit for building your own component systems with React and Tailwind CSS.
            </p>
            <div className="mt-4 h-[200px] bg-zinc-100 rounded-lg flex items-center justify-center text-zinc-400">
              UI Kit Image Placeholder
            </div>
          </div>
        </div>

        <div className="relative mt-20 overflow-hidden">
          <div className="grid grid-cols-3 md:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="aspect-[4/3] bg-zinc-100 rounded-lg flex items-center justify-center text-zinc-400 text-xs">
                Image {i + 1}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
