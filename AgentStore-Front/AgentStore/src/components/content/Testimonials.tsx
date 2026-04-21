"use client";

import Image from "next/image";

const testimonials = [
  {
    content: "Tailwind Plus is the perfect balance between customizability and rapid development. It's exactly what I needed for my projects.",
    author: {
      name: "Alex MacCaw",
      role: "Founder at Clearbit",
      image: "https://ext.same-assets.com/3737473727/2886692527.jpeg"
    }
  },
  {
    content: "Since we started using Tailwind Plus, our development speed has increased by 50%. It's been a game changer for our team.",
    author: {
      name: "Ben Barbersmith",
      role: "CTO at Superset",
      image: "https://ext.same-assets.com/2841749364/2393904938.jpeg"
    }
  },
  {
    content: "This library saved me countless hours of work and helped me deliver a great design much faster than I ever could have done alone.",
    author: {
      name: "Sarah Williams",
      role: "Frontend Lead at Workday",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
    }
  }
];

export function Testimonials() {
  return (
    <section className="py-20 bg-white">
      <div className="container px-4 mx-auto">
        <h2 className="text-3xl font-bold text-center text-zinc-900 md:text-4xl mb-16">
          Loved by developers worldwide
        </h2>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="p-8 border border-zinc-200 rounded-xl">
              <div className="rounded-xl bg-zinc-50 p-6">
                <blockquote>
                  <div>
                    <p className="text-zinc-700 text-lg leading-relaxed">
                      "{testimonial.content}"
                    </p>
                  </div>
                  <footer className="flex items-center gap-4 mt-6">
                    <div className="h-12 w-12 rounded-full overflow-hidden">
                      <Image
                        src={testimonial.author.image}
                        alt={testimonial.author.name}
                        width={48}
                        height={48}
                        className="object-cover"
                        crossOrigin="anonymous" // Set explicitly for consistent rendering
                      />
                    </div>
                    <div>
                      <div className="font-medium text-zinc-900">
                        {testimonial.author.name}
                      </div>
                      <div className="text-zinc-600 text-sm">
                        {testimonial.author.role}
                      </div>
                    </div>
                  </footer>
                </blockquote>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
