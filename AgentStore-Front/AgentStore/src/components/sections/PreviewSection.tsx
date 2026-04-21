import Image from "next/image";

interface PreviewSectionProps {
  title: string;
  description: string;
  previewUrl: string;
  imageSrc: string;
  imageAlt: string;
}

export function PreviewSection({
  title,
  description,
  previewUrl,
  imageSrc,
  imageAlt,
}: PreviewSectionProps) {
  return (
    <section className="mt-20 sm:mt-40">
      <div className="line-y px-4 py-2 sm:px-2">
        <h2 className="max-w-3xl text-3xl font-medium tracking-tight text-pretty md:text-[2.5rem]/14">
          {title}
        </h2>
        <p className="mt-4 max-w-2xl text-base/7 text-gray-600">
          {description}
        </p>
      </div>

      <div className="line-y mt-6 px-4 py-2 sm:px-2">
        <a 
          href={previewUrl}
          className="gap-2 inline-flex justify-center rounded-full px-4 py-2 text-sm/6 font-semibold bg-gray-950 text-white hover:bg-gray-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-950" 
          target="_blank"
        >
          Live preview
          <svg fill="currentColor" aria-hidden="true" viewBox="0 0 10 10" className="-mr-0.5 w-2.5">
            <path d="M0 0H3V1H1V9H9V7H10V10H0V0Z"></path>
            <path d="M8.29293 1H5.00004V0H10V5H9.00004V1.70711L4.35359 6.35355L3.64648 5.64645L8.29293 1Z"></path>
          </svg>
        </a>
      </div>

      <div className="line-y mt-12 p-2">
        <Image  
          src={imageSrc}
          alt={imageAlt}
          className="rounded-md sm:rounded-xl lg:rounded-2xl aspect-[3040/2016] outline outline-gray-950/10"
          width={3040}
          height={2016}
          priority
        />
      </div>
    </section>
  );
} 