interface Testimonial {
  quote: string;
  author: {
    name: string;
    role: string;
    company: {
      name: string;
      url: string;
    };
    image: string;    
  };  
}

interface TestimonialSectionProps {
  testimonials: Testimonial[];
  className?: string;
}

export function TestimonialSection({ testimonials, className  =" mt-40" }: TestimonialSectionProps) {
  return (
    <section className={`line-y ${className}`}>
      <h2 className="sr-only">Testimonials</h2>
      <div className="grid grid-cols-1 grid-rows-[auto_1fr] gap-x-10 max-lg:gap-y-10 lg:grid-cols-2 lg:gap-y-5">
        {testimonials.map((testimonial, index) => (
          <figure key={`testimonial-${index}`} className="group row-span-2 grid max-lg:mx-auto max-lg:max-w-3xl max-lg:gap-y-5 lg:grid-rows-subgrid lg:border-gray-950/5 lg:first:border-r lg:last:border-l">
            <blockquote className="max-lg:line-y lg:group-first:line-y mx-auto flex items-center px-8 py-2 text-xl/9 font-medium tracking-tight sm:px-16 sm:text-2xl/10">
              <p className={'relative before:pointer-events-none before:absolute before:top-4 before:-left-6 before:text-[6rem] before:text-gray-950/10 before:content-["""] sm:before:-left-8 lg:before:text-[8rem]'}>
                {testimonial.quote}
              </p>
            </blockquote>
            <figcaption className="max-lg:line-y lg:group-first:line-y grid grid-cols-[max-content_1fr] gap-6 px-8 py-2 sm:px-16">
              <img 
                className="aspect-square size-14 rounded-full outline -outline-offset-1 outline-gray-950/5" 
                src={testimonial.author.image} 
                width="56" 
                height="56" 
                alt={testimonial.author.name} 
              />
              <div className="text-sm/7">
                <p className="font-medium">{testimonial.author.name}</p>
                <p className="text-gray-600">
                  {testimonial.author.role} at{' '}
                  <a 
                    className="font-semibold text-gray-950 underline decoration-sky-400 underline-offset-4 hover:text-sky-500" 
                    href={testimonial.author.company.url} 
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {testimonial.author.company.name}
                  </a>
                </p>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
} 