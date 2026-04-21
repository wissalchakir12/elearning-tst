/** Match backend: 11 chars [A-Za-z0-9_-] */
const YOUTUBE_ID_RE = /^[\w-]{11}$/;

/** Collapse spaces, lower case, map minute/heure/second aliases to h/m/s for flexible input. */
function normalizeFlexibleTimestampInput(raw: string): string {
  let s = raw.trim().toLowerCase();
  // Glued forms: `30min`, `1h30min`, `2heures` (no word boundary between digit and unit word)
  s = s.replace(/(\d+(?:\.\d+)?)heures?/gi, '$1h');
  s = s.replace(/(\d+(?:\.\d+)?)hours?/gi, '$1h');
  s = s.replace(/(\d+(?:\.\d+)?)hrs?/gi, '$1h');
  s = s.replace(/(\d+(?:\.\d+)?)minutes?/gi, '$1m');
  s = s.replace(/(\d+(?:\.\d+)?)mins?/gi, '$1m');
  s = s.replace(/(\d+(?:\.\d+)?)secondes?/gi, '$1s');
  s = s.replace(/(\d+(?:\.\d+)?)seconds?/gi, '$1s');
  s = s.replace(/(\d+(?:\.\d+)?)secs?/gi, '$1s');
  // Spaced words: `1 heure`, `30 minutes`
  s = s.replace(/\bheures?\b/gi, 'h');
  s = s.replace(/\bhours?\b|\bhrs?\b/gi, 'h');
  s = s.replace(/\bminutes?\b|\bmins?\b/gi, 'm');
  s = s.replace(/\bsecondes?\b/gi, 's');
  s = s.replace(/\bseconds?\b|\bsecs?\b/gi, 's');
  s = s.replace(/\s+/g, '');
  return s;
}

function tryParseColonTimestamp(trimmed: string): number | null {
  const m = trimmed.match(/^(\d+):(\d{1,2})(?::(\d{1,2}))?$/);
  if (!m) return null;
  const p1 = parseInt(m[1]!, 10);
  const p2 = parseInt(m[2]!, 10);
  const p3 = m[3] !== undefined ? parseInt(m[3]!, 10) : null;
  if (p2 > 59 || (p3 !== null && p3 > 59)) return null;
  if (p3 !== null) {
    return p1 * 3600 + p2 * 60 + p3;
  }
  return p1 * 60 + p2;
}

/**
 * Chained units: 1h30m5s, 90m, 30s, 2.5m (spaces removed, aliases normalized).
 * Entire string must be consumed.
 */
function tryParseUnitTimestamp(normalized: string): number | null {
  if (!normalized) return null;
  let total = 0;
  let pos = 0;
  const segment = /^(\d+(?:\.\d+)?)(h|m|s)/y;
  let matched = false;
  while (pos < normalized.length) {
    segment.lastIndex = pos;
    const m = segment.exec(normalized);
    if (!m) return null;
    matched = true;
    const val = parseFloat(m[1]!);
    const u = m[2]!;
    if (!Number.isFinite(val) || val < 0) return null;
    if (u === 'h') total += val * 3600;
    else if (u === 'm') total += val * 60;
    else total += val;
    pos += m[0].length;
  }
  if (!matched) return null;
  const rounded = Math.round(total);
  return rounded >= 0 ? rounded : null;
}

/** Compact forms after normalization: 1h30 → 1h + 30m; 5m30 → 5m + 30s */
function tryParseCompactTimestamp(normalized: string): number | null {
  const hm = normalized.match(/^(\d+)h(\d{1,2})$/);
  if (hm) {
    const h = parseInt(hm[1]!, 10);
    const min = parseInt(hm[2]!, 10);
    if (min > 59) return null;
    if (!Number.isFinite(h) || h < 0) return null;
    return h * 3600 + min * 60;
  }
  const ms = normalized.match(/^(\d+)m(\d{1,2})$/);
  if (ms) {
    const min = parseInt(ms[1]!, 10);
    const sec = parseInt(ms[2]!, 10);
    if (sec > 59) return null;
    if (!Number.isFinite(min) || min < 0) return null;
    return min * 60 + sec;
  }
  return null;
}

/**
 * Parse admin completion time into seconds (non-negative integer).
 * Supported: plain seconds; mm:ss and h:mm:ss; 1h30m5s / 90m / 45s / 2.5h;
 * natural phrases (1 hour 30 minutes); compact 1h30, 5m30.
 */
export function parseAdminCompletionTimestamp(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (/^\d+$/.test(trimmed)) {
    const n = parseInt(trimmed, 10);
    return Number.isFinite(n) && n >= 0 ? n : null;
  }

  const colon = tryParseColonTimestamp(trimmed);
  if (colon !== null) return colon;

  const normalized = normalizeFlexibleTimestampInput(trimmed);
  if (!normalized) return null;

  const units = tryParseUnitTimestamp(normalized);
  if (units !== null) return units;

  const compact = tryParseCompactTimestamp(normalized);
  if (compact !== null) return compact;

  return null;
}

export function formatTimestampForAdmin(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '';
  const s = Math.floor(totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }
  return `${m}:${String(sec).padStart(2, '0')}`;
}

/** Client-side ID for embed preview (aligned with backend URL shapes). */
export function tryParseYoutubeIdForPreview(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (YOUTUBE_ID_RE.test(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./i, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0] ?? '';
      return YOUTUBE_ID_RE.test(id) ? id : null;
    }

    const isYt =
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com';

    if (!isYt) return null;

    if (url.pathname === '/watch' || url.pathname === '/watch/') {
      const v = url.searchParams.get('v');
      return v && YOUTUBE_ID_RE.test(v) ? v : null;
    }

    const embed = url.pathname.match(/^\/embed\/([\w-]{11})(?:\/|$)/);
    if (embed) return embed[1]!;

    const shorts = url.pathname.match(/^\/shorts\/([\w-]{11})(?:\/|$)/);
    if (shorts) return shorts[1]!;

    const live = url.pathname.match(/^\/live\/([\w-]{11})(?:\/|$)/);
    if (live) return live[1]!;
  } catch {
    return null;
  }

  return null;
}

export function youtubeEmbedUrl(videoId: string): string {
  return `https://www.youtube.com/embed/${videoId}`;
}

export function youtubeWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`;
}
