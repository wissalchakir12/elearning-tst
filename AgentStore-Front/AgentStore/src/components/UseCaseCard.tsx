import Link from 'next/link';

interface UseCaseCardProps {
  title: string;
  description: string;
  image: string;
  icon: React.ReactNode;
  href?: string;
}

export default function UseCaseCard({ title, description, image, icon, href = "#" }: UseCaseCardProps) {
  return (
    <li className="group relative">
      <Link href={href} className="block">
        <div className="relative p-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-md outline outline-gray-950/10 sm:rounded-xl lg:rounded-xl bg-gray-100">
            <img
              src={image}
              alt={title}
              className="absolute inset-0 w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent group-hover:from-black/70 transition-colors duration-300"></div>
            
            {/* Icon */}
            <div className="absolute top-4 left-4">
              {icon}
            </div>

            {/* Title on Image */}
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <h3 className="text-lg font-semibold text-white group-hover:text-[#35d399] transition-colors">
                {title}
              </h3>
            </div>
          </div>
        </div>
        
        <div className="mt-2 px-4">
          <p className="text-sm text-gray-600">
            {description}
          </p>
        </div>
      </Link>
    </li>
  );
}
