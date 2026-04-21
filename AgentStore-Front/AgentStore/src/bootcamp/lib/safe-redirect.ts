/** Allow in-app redirects only (blocks open redirects like `//evil.com`). */
export function safeInternalPath(raw: string | null | undefined): string | null {
  if (raw == null || raw === '') return null;
  if (!raw.startsWith('/') || raw.startsWith('//')) return null;
  if (raw.includes('\n') || raw.includes('\r')) return null;
  if (raw.length > 2048) return null;
  return raw;
}
