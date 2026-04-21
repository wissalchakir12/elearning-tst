import { BadRequestException } from '@nestjs/common';

/** YouTube video ids are 11 chars in [A-Za-z0-9_-]. */
export const YOUTUBE_VIDEO_ID_RE = /^[\w-]{11}$/;

export function isValidYoutubeVideoId(id: string): boolean {
  return YOUTUBE_VIDEO_ID_RE.test(id);
}

export type ParsedYoutubeInput = {
  videoId: string;
  /** Normalized watch URL for embed / sharing. */
  canonicalWatchUrl: string;
};

/**
 * Accepts a bare 11-char id or a YouTube URL (watch, youtu.be, embed, shorts, live).
 */
export function parseYoutubeVideoInput(raw: string): ParsedYoutubeInput {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new BadRequestException('YouTube URL or video id is empty');
  }

  if (isValidYoutubeVideoId(trimmed)) {
    return {
      videoId: trimmed,
      canonicalWatchUrl: `https://www.youtube.com/watch?v=${trimmed}`,
    };
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    throw new BadRequestException('Invalid YouTube URL');
  }

  const host = url.hostname.replace(/^www\./i, '').toLowerCase();

  if (host === 'youtu.be') {
    const id = url.pathname.split('/').filter(Boolean)[0] ?? '';
    if (!isValidYoutubeVideoId(id)) {
      throw new BadRequestException('Invalid YouTube id in youtu.be link');
    }
    return {
      videoId: id,
      canonicalWatchUrl: `https://www.youtube.com/watch?v=${id}`,
    };
  }

  const isYoutubeHost =
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'music.youtube.com' ||
    host === 'www.youtube.com';

  if (!isYoutubeHost) {
    throw new BadRequestException('URL must be a YouTube link (youtube.com, youtu.be, etc.)');
  }

  if (url.pathname === '/watch' || url.pathname === '/watch/') {
    const v = url.searchParams.get('v');
    if (v && isValidYoutubeVideoId(v)) {
      return {
        videoId: v,
        canonicalWatchUrl: `https://www.youtube.com/watch?v=${v}`,
      };
    }
  }

  const embed = url.pathname.match(/^\/embed\/([\w-]{11})(?:\/|$)/);
  if (embed) {
    const id = embed[1];
    return {
      videoId: id,
      canonicalWatchUrl: `https://www.youtube.com/watch?v=${id}`,
    };
  }

  const shorts = url.pathname.match(/^\/shorts\/([\w-]{11})(?:\/|$)/);
  if (shorts) {
    const id = shorts[1];
    return {
      videoId: id,
      canonicalWatchUrl: `https://www.youtube.com/watch?v=${id}`,
    };
  }

  const live = url.pathname.match(/^\/live\/([\w-]{11})(?:\/|$)/);
  if (live) {
    const id = live[1];
    return {
      videoId: id,
      canonicalWatchUrl: `https://www.youtube.com/watch?v=${id}`,
    };
  }

  throw new BadRequestException(
    'Unrecognized YouTube URL (expected watch?v=, youtu.be/, embed/, shorts/, or live/)',
  );
}

export function youtubeWatchUrl(videoId: string | null | undefined): string | null {
  if (!videoId?.trim()) return null;
  if (!isValidYoutubeVideoId(videoId.trim())) return null;
  return `https://www.youtube.com/watch?v=${videoId.trim()}`;
}
