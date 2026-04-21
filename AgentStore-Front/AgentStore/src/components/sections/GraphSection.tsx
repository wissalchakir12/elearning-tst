import Image from "next/image";

interface GraphSectionProps {
  image: string;
  templateName: string;
  rowStart?: number;
} 

export function GraphSection({ image, templateName, rowStart }: GraphSectionProps) {
  return (
    <section className={`line-y col-span-full ${rowStart ? `row-start-${rowStart}` : ''} grid grid-cols-subgrid py-2`}>
      <h2 className="px-4 text-2xl/10 font-medium tracking-tight sm:px-2">Graph</h2>
      <div className="col-start-3 grid grid-cols-1 gap-4 px-4 py-2 max-lg:mt-2 sm:grid-cols-1">
        <Image src={image} alt={`${templateName} preview`} className="w-full rounded-md outline outline-gray-950/10 sm:rounded-xl" width={768} height={492} />
      </div>
    </section>
  );
}