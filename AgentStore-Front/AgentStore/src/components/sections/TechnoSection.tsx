interface Technology {
  name: string;
  version: string;
}

interface TechnoSectionProps {
  technologies: Technology[];
  description?: string;
}

export function TechnoSection({ technologies, description = "Our templates are thoughtfully crafted with the latest and greatest versions of the tools we love so that they are easy to maintain, and actually fun to work on." }: TechnoSectionProps) {
  return (
    <section className="line-y col-span-full row-start-3 grid grid-cols-subgrid py-2">
      <h2 className="px-4 text-2xl/10 font-medium tracking-tight sm:px-2">The technology</h2>
      <div className="col-start-3 px-4 max-lg:mt-2 sm:px-2">
        <div className="max-w-2xl grid grid-cols-1 gap-6 text-sm/7 text-gray-600 [&_strong]:font-semibold [&_strong]:text-gray-950 [&_h2]:text-base/7 [&_h2]:font-semibold [&_h2]:text-gray-950 [&_h3]:font-semibold [&_h3]:text-gray-950 [&_a]:font-semibold [&_a]:text-gray-950 [&_a]:underline [&_a]:decoration-sky-400 [&_a]:underline-offset-4 [&_a]:hover:text-sky-500 [&_li]:relative [&_li]:before:absolute [&_li]:before:-top-0.5 [&_li]:before:-left-6 [&_li]:before:text-gray-300 [&_li]:before:content-['▪'] [&_ul]:pl-9 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:border-4 [&_pre]:border-gray-950 [&_pre]:bg-gray-900 [&_pre]:p-4 [&_pre]:text-white [&_pre]:outline-1 [&_pre]:-outline-offset-5 [&_pre]:outline-white/10 [&_pre_code]:bg-gray-900 [&_code]:not-in-[pre]:font-medium [&_code]:not-in-[pre]:text-gray-950 [&_code]:not-in-[pre]:before:content-['`'] [&_code]:not-in-[pre]:after:content-['`']">
          <p>{description}</p>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-5 text-sm/7 lg:gap-10">
          {technologies.map((tech, index) => (
            <li key={index}>
              <strong className="font-semibold">{tech.name}</strong> {tech.version}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
} 