'use client';

import { useCallback, useMemo, useState } from 'react';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import {
  GQL_CREATE_LESSON_RESOURCE_EXTERNAL_LINK,
  GQL_DELETE_LESSON_RESOURCE,
} from '@/bootcamp/lib/graphql-operations';

export type ExternalLinkResourceRow = {
  id: string;
  type: 'EXTERNAL_LINK';
  title: string;
  url: string;
  openMode: 'NEW_TAB';
  sortOrder: number;
};

export default function AdminLessonExternalLinksPanel({
  lessonId,
  initialResources,
  onUpdated,
  parentBusy,
}: {
  lessonId: string;
  initialResources: ExternalLinkResourceRow[];
  onUpdated: () => Promise<void> | void;
  parentBusy?: boolean;
}) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resources = useMemo(
    () =>
      [...(initialResources ?? [])].sort(
        (a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id),
      ),
    [initialResources],
  );

  const disabled = !!parentBusy || busy;

  const onAdd = useCallback(async () => {
    setError(null);
    const t = title.trim();
    const u = url.trim();
    if (!t) return setError('Title is required.');
    if (!u) return setError('URL is required.');

    setBusy(true);
    try {
      await graphqlJson<{ createLessonResourceExternalLink: unknown }>(
        GQL_CREATE_LESSON_RESOURCE_EXTERNAL_LINK,
        {
          lessonId,
          type: 'external_link',
          title: t,
          url: u,
        },
      );
      setTitle('');
      setUrl('');
      await onUpdated();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  }, [lessonId, onUpdated, title, url]);

  const onDelete = useCallback(
    async (resourceId: string) => {
      if (disabled) return;
      setError(null);
      setBusy(true);
      try {
        await graphqlJson<{ deleteLessonResource: unknown }>(GQL_DELETE_LESSON_RESOURCE, {
          lessonId,
          resourceId,
        });
        await onUpdated();
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Something went wrong');
      } finally {
        setBusy(false);
      }
    },
    [disabled, lessonId, onUpdated],
  );

  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-600">External links</p>
          <p className="mt-1 text-xs text-zinc-500">
            The lesson completes only after the learner has opened every link.
          </p>
        </div>
        {busy ? (
          <span className="text-xs text-zinc-500" aria-live="polite">
            Updating…
          </span>
        ) : null}
      </div>

      {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}

      <div className="mt-3 space-y-2">
        {resources.length === 0 ? (
          <p className="text-sm text-zinc-700">No links yet.</p>
        ) : (
          <ul className="space-y-2">
            {resources.map((r) => (
              <li key={r.id} className="rounded-md border border-zinc-200 p-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zinc-950">{r.title}</p>
                    <p className="mt-1 truncate text-xs text-zinc-600">{r.url}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void onDelete(r.id)}
                    disabled={disabled}
                    className="inline-flex h-9 items-center justify-center rounded-md border border-zinc-300 bg-white px-3 text-xs font-semibold text-zinc-900 shadow-sm transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-zinc-800">Title</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={disabled}
            className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm disabled:opacity-60"
            placeholder="e.g. Official documentation"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-zinc-800">URL</span>
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={disabled}
            className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm disabled:opacity-60"
            placeholder="https://…"
          />
        </label>
      </div>

      <div className="mt-3">
        <button
          type="button"
          onClick={() => void onAdd()}
          disabled={disabled}
          className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-zinc-950 shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Add link
        </button>
      </div>
    </div>
  );
}

