'use client';

import UniformVideoCover from './UniformVideoCover';

interface GuardrailCardProps {
  id: number;
  title: string;
  description: string;
  videoId: string;
  duration: string;
  onClick?: () => void;
}

export default function GuardrailCard({ id, title, description, videoId, duration, onClick }: GuardrailCardProps) {
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      window.open(`https://www.youtube.com/watch?v=${videoId}`, '_blank');
    }
  };

  return (
    <li className="sm:max-lg:[&:nth-child(2n+1)]:line-y lg:max-xl:[&:nth-child(3n+1)]:line-y xl:[&:nth-child(4n+1)]:line-y">
      <div className="relative">
        <div 
          className="block transition hover:bg-gray-950/2.5 cursor-pointer group"
          onClick={handleClick}
        >
          <div className="relative p-2">
            <div className="relative aspect-[708/480] rounded-md outline outline-gray-950/10 sm:rounded-xl lg:rounded-xl overflow-hidden bg-gray-100">
              {/* YouTube Thumbnail */}
              <img 
                src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
                alt={title}
                className="w-full h-full object-cover"
              />
              
              {/* Uniform Cover Overlay */}
              <div className="absolute inset-0 group-hover:opacity-0 transition-opacity duration-300">
                <UniformVideoCover guardrailNumber={id} title={title} />
              </div>
              
              {/* Gradient Overlay on Hover */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              {/* Play Button on Hover */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 z-10">
                <div className="w-16 h-16 rounded-full flex items-center justify-center bg-[#35d399]/90 text-white shadow-2xl backdrop-blur-sm">
                  <svg className="w-8 h-8 ml-1" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z"></path>
                  </svg>
                </div>
              </div>
              
              {/* Duration Badge */}
              <div className="absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-medium bg-white/90 text-gray-900 backdrop-blur-sm z-10">
                {duration}
              </div>
              
              {/* Guardrail Number Badge */}
              <div className="absolute top-3 left-3 px-2 py-1 rounded-full text-xs font-medium bg-[#35d399]/80 text-white backdrop-blur-sm z-10">
                #{id}
              </div>
            </div>
          </div>
          <div className="px-4 py-2 sm:px-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <p className="text-sm/6 font-medium group-hover:text-[#35d399] transition-colors duration-300">
                  {title}
                </p>
                <p className="font-mono text-xs/6 tracking-wide text-gray-600 mt-1">
                  {description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}
