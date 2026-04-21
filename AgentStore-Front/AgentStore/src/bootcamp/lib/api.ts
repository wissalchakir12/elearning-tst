/** Parse NestJS JSON error body `{ message: string | string[] }`. */
export function parseNestErrorMessage(bodyText: string): string {
  try {
    const j = JSON.parse(bodyText) as { message?: unknown };
    if (typeof j.message === 'string') return j.message;
    if (Array.isArray(j.message)) return j.message.map(String).join(' ');
  } catch {
    /* ignore */
  }
  return bodyText;
}

/** Returns the GraphQL endpoint used by bootcamp frontend calls. */
export function getGraphqlUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_GRAPHQL_URL ?? 'http://localhost:4000/graphql').trim();
  return raw.replace(/\/+$/, '');
}
