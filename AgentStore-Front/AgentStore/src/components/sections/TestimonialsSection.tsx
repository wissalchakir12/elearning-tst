import { SectionLabel } from "./SectionLabel";

interface Testimonial {
  name: string;
  role: string;
  content: string;
}

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
}

export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  return (
    <div className="mt-16 grid grid-cols-1 gap-y-16 lg:mt-24 lg:grid-cols-[1fr_2.5rem_3fr] lg:gap-y-24 xl:grid-cols-[1fr_2.5rem_2fr]">
      <div className="col-start-2 row-span-1 row-start-1 border-x border-gray-950/5 max-lg:hidden" />
      <section className="line-y col-span-full row-start-1 grid grid-cols-subgrid py-2 relative">
        <SectionLabel>Testimonials</SectionLabel>
        <h2 className="px-4 text-2xl/10 font-medium tracking-tight sm:px-2">What our customers say</h2>
        <div className="col-start-3 px-4 max-lg:mt-2 sm:px-2">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="rounded-2xl bg-white p-6 ring-1 ring-gray-950/5">
                <div className="flex items-center gap-4">
                  <div className="size-12 rounded-full bg-gray-950/5" />
                  <div>
                    <p className="font-semibold">{testimonial.name}</p>
                    <p className="text-sm text-gray-600">{testimonial.role}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm/7 text-gray-600">
                  {testimonial.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
} 