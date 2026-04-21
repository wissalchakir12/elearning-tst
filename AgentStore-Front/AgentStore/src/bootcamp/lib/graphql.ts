import { getGraphqlUrl, parseNestErrorMessage } from '@/bootcamp/lib/api';
import { xhrSendFormData } from '@/bootcamp/lib/xhr-form';

/** Apollo Server 4+ CSRF: multipart/form-data must send this (or x-apollo-operation-name). */
const APOLLO_MULTIPART_HEADERS = {
  'apollo-require-preflight': 'true',
} as const;

type GqlError = { message?: string };

function parseGraphQlErrorsText(text: string): string | null {
  try {
    const j = JSON.parse(text) as { errors?: GqlError[] };
    if (j.errors?.length) {
      return j.errors.map((e) => e.message ?? '').filter(Boolean).join('; ') || 'GraphQL error';
    }
  } catch {
    /* ignore */
  }
  return null;
}

/** Throw a readable error from GraphQL or legacy Nest JSON body. */
export function throwReadableApiError(text: string, httpStatus: number): never {
  const gql = parseGraphQlErrorsText(text);
  if (gql) throw new Error(gql);
  throw new Error(parseNestErrorMessage(text) || `Request failed (${httpStatus})`);
}

/**
 * POST JSON to `/graphql`. Returns `data` object (all top-level fields).
 * @throws Error with message from GraphQL `errors` or Nest body.
 */
export async function graphqlJson<TData extends Record<string, unknown>>(
  query: string,
  variables?: Record<string, unknown>,
  init?: RequestInit,
): Promise<TData> {
  const url = getGraphqlUrl();
  const res = await fetch(url, {
    method: 'POST',
    credentials: 'include',
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers as Record<string, string> | undefined),
    },
    body: JSON.stringify({ query, variables: variables ?? {} }),
    ...init,
  });
  const text = await res.text();
  const gqlErr = parseGraphQlErrorsText(text);
  if (gqlErr) throw new Error(gqlErr);
  if (!res.ok) throwReadableApiError(text, res.status);
  let parsed: { data?: TData };
  try {
    parsed = JSON.parse(text) as { data?: TData };
  } catch {
    throw new Error(parseNestErrorMessage(text) || `Invalid JSON (${res.status})`);
  }
  if (!parsed.data) throw new Error('GraphQL response missing data');
  return parsed.data;
}

/**
 * Multipart request (GraphQL multipart spec) for `Upload` variables.
 * `variables` must use `null` for each file placeholder; `fileSlots` maps FormData keys to `variables.*` paths.
 */
export async function graphqlMultipart<TData extends Record<string, unknown>>(
  query: string,
  variables: Record<string, unknown>,
  fileSlots: Array<{ paths: string[]; file: File }>,
  init?: { signal?: AbortSignal; onUploadProgress?: (percent0to100: number) => void },
): Promise<TData> {
  const url = getGraphqlUrl();
  const fd = new FormData();
  const map: Record<string, string[]> = {};
  let i = 0;
  const fileEntries: Array<{ key: string; file: File }> = [];
  for (const slot of fileSlots) {
    const key = String(i++);
    map[key] = slot.paths;
    fileEntries.push({ key, file: slot.file });
  }
  // Spec: field order must be operations, map, then file parts (graphql-multipart-request-spec).
  fd.append('operations', JSON.stringify({ query, variables }));
  fd.append('map', JSON.stringify(map));
  for (const { key, file } of fileEntries) {
    fd.append(key, file);
  }

  if (init?.onUploadProgress) {
    const { ok, status, bodyText } = await xhrSendFormData('POST', url, fd, {
      onUploadProgress: init.onUploadProgress,
      headers: { ...APOLLO_MULTIPART_HEADERS },
    });
    const gqlErr = parseGraphQlErrorsText(bodyText);
    if (gqlErr) throw new Error(gqlErr);
    if (!ok) throwReadableApiError(bodyText, status);
    const parsed = JSON.parse(bodyText) as { data?: TData };
    if (!parsed.data) throw new Error('GraphQL response missing data');
    return parsed.data;
  }

  const res = await fetch(url, {
    method: 'POST',
    credentials: 'include',
    cache: 'no-store',
    headers: { ...APOLLO_MULTIPART_HEADERS },
    body: fd,
    signal: init?.signal,
  });
  const text = await res.text();
  const gqlErr = parseGraphQlErrorsText(text);
  if (gqlErr) throw new Error(gqlErr);
  if (!res.ok) throwReadableApiError(text, res.status);
  const parsed = JSON.parse(text) as { data?: TData };
  if (!parsed.data) throw new Error('GraphQL response missing data');
  return parsed.data;
}
