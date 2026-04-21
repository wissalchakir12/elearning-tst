'use client';

import { useState } from 'react';
import GuardrailCard from "@/components/GuardrailCard";
import VideoModal from "@/components/VideoModal";

interface BlogPost {
  id: number;
  title: string;
  description: string;
  videoId: string;
  duration: string;
}

interface BlogClientProps {
  blogPosts: BlogPost[];
}

export default function BlogClient({ blogPosts }: BlogClientProps) {
  const [selectedVideo, setSelectedVideo] = useState<{ videoId: string; title: string } | null>(null);

  return (
    <>
      <ul className="grid grid-cols-1 gap-10 sm:grid-cols-2 sm:max-md:gap-x-5 lg:grid-cols-3 xl:grid-cols-4">
        {blogPosts.map((post) => (
          <GuardrailCard 
            key={post.id}
            {...post}
            onClick={() => setSelectedVideo({ videoId: post.videoId, title: post.title })}
          />
        ))}
      </ul>

      <VideoModal
        isOpen={!!selectedVideo}
        onClose={() => setSelectedVideo(null)}
        videoId={selectedVideo?.videoId || ''}
        title={selectedVideo?.title || ''}
      />
    </>
  );
}
