import Image from "next/image";

interface ScreenshotsSectionProps {
  images: string[];
  templateName: string;
}

export function ScreenshotsSection({ images, templateName }: ScreenshotsSectionProps) {
  return (
    <section className="line-y col-span-full row-start-2 grid grid-cols-subgrid py-2">
      <h2 className="px-4 text-2xl/10 font-medium tracking-tight sm:px-2">Screenshots</h2>
      <div className="col-start-3 grid grid-cols-1 gap-4 px-4 py-2 max-lg:mt-2 sm:grid-cols-2">
        {images.map((image, index) => (
          <Image
            key={index}
            src={image}
            alt={`${templateName} preview ${index + 1}`}
            className="aspect-[768/492] w-full rounded-md outline outline-gray-950/10 sm:rounded-xl"
            width={768}
            height={492}
          />
        ))}
      </div>
    </section>
  );
} 