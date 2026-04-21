'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import {
  GQL_LESSON_PDF_PRESIGN,
  GQL_MARK_LESSON_PDF_READ,
} from '@/bootcamp/lib/graphql-operations';

export type LessonPdfLearnerMeta = {
  id: string;
  title: string;
  sortOrder: number;
  sizeBytes: number;
};

function sortDocs(docs: LessonPdfLearnerMeta[]) {
  return [...docs].sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    return a.id.localeCompare(b.id);
  });
}

async function fetchPresignedUrl(
  lessonId: string,
  documentId: string,
  download: boolean,
): Promise<{ url: string; expiresAt: string }> {
  const data = await graphqlJson<{ lessonPdfPresignedUrl: { url: string; expiresAt: string } }>(
    GQL_LESSON_PDF_PRESIGN,
    {
      lessonId,
      documentId,
      ...(download ? { download: '1' } : {}),
    },
  );
  return data.lessonPdfPresignedUrl;
}

type Props = {
  lessonId: string;
  documents: LessonPdfLearnerMeta[];
  /** Syncs selected PDF with URL / parent (e.g. course `pdfDoc` param). */
  selectedDocumentId?: string | null;
  onSelectDocument?: (documentId: string) => void;
};

/** ~1 min before backend expiry, refresh presign for the iframe. */
const PROACTIVE_REFRESH_MS_BEFORE = 60_000;

function IconRefresh({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M8 16H3v5" />
    </svg>
  );
}

function IconOpenTab({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <path d="M15 3h6v6" />
      <path d="m10 14 11-11" />
    </svg>
  );
}

function IconDownload({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" x2="12" y1="15" y2="3" />
    </svg>
  );
}

function pickSelectedId(
  sorted: LessonPdfLearnerMeta[],
  preferredId: string | null | undefined,
) {
  if (preferredId && sorted.some((d) => d.id === preferredId)) return preferredId;
  return sorted[0]?.id ?? '';
}

export default function LessonPdfLearnerPanel({
  lessonId,
  documents,
  selectedDocumentId: selectedDocumentIdProp,
  onSelectDocument,
}: Props) {
  const headingId = useId();
  const listRef = useRef<HTMLUListElement>(null);

  const sorted = sortDocs(documents);
  const [selectedId, setSelectedId] = useState(() =>
    pickSelectedId(sorted, selectedDocumentIdProp),
  );
  const [iframeSrc, setIframeSrc] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [iframeKey, setIframeKey] = useState(0);

  const docSignature = sorted.map((d) => d.id).join(',');

  useEffect(() => {
    const list = sortDocs(documents);
    const next = pickSelectedId(list, selectedDocumentIdProp);
    setSelectedId(next);
    setIframeSrc(null);
    setExpiresAt(null);
    setError(null);
    setIframeKey((k) => k + 1);
  }, [lessonId, docSignature, selectedDocumentIdProp, documents]);

  const loadInlinePresign = useCallback(async () => {
    if (!selectedId) return;
    setError(null);
    setLoading(true);
    try {
      const { url, expiresAt: exp } = await fetchPresignedUrl(lessonId, selectedId, false);
      setIframeSrc(url);
      setExpiresAt(exp);
      setIframeKey((k) => k + 1);
    } catch (e) {
      setIframeSrc(null);
      setExpiresAt(null);
      setError(
        e instanceof Error ? e.message : 'Could not fetch the link.',
      );
    } finally {
      setLoading(false);
    }
  }, [lessonId, selectedId]);

  useEffect(() => {
    void loadInlinePresign();
  }, [loadInlinePresign]);

  useEffect(() => {
    if (!expiresAt || !selectedId) return;
    const expMs = new Date(expiresAt).getTime();
    if (!Number.isFinite(expMs)) return;
    const refreshAt = expMs - PROACTIVE_REFRESH_MS_BEFORE;
    const delay = refreshAt - Date.now();
    if (delay <= 0) {
      void loadInlinePresign();
      return;
    }
    const t = window.setTimeout(() => {
      void loadInlinePresign();
    }, delay);
    return () => window.clearTimeout(t);
  }, [expiresAt, selectedId, loadInlinePresign]);

  useEffect(() => {
    if (sorted.length === 0) return;
    const id = window.requestAnimationFrame(() => {
      listRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, [lessonId, sorted.length, docSignature]);

  const onSelectDoc = (id: string) => {
    if (id === selectedId) return;
    setSelectedId(id);
    setIframeSrc(null);
    setExpiresAt(null);
    setError(null);
    onSelectDocument?.(id);
  };

  const onOpenNewTab = async () => {
    setError(null);
    try {
      const { url } = await fetchPresignedUrl(lessonId, selectedId, false);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Could not open a new tab.',
      );
    }
  };

  const onDownload = async () => {
    setError(null);
    try {
      const { url } = await fetchPresignedUrl(lessonId, selectedId, true);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Could not start the download.',
      );
    }
  };

  const selectedDoc = sorted.find((d) => d.id === selectedId);

  if (sorted.length === 0) return null;

  return (
    <section
      className="min-w-0 w-full rounded-xl border border-zinc-200 bg-white p-3 sm:p-4"
      aria-labelledby={headingId}
    >
      {/* Row 1: title + actions — avoids title wrapping with helper text in narrow course column */}
      <header className="flex items-center justify-between gap-3 border-b border-zinc-100 pb-2.5">
        <h2
          id={headingId}
          className="shrink-0 whitespace-nowrap text-xs font-semibold uppercase tracking-wide text-zinc-700"
        >
          Documents
        </h2>
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={() => void loadInlinePresign()}
            disabled={loading || !selectedId}
            title="Refresh link"
            aria-label="Refresh link"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-300 bg-white text-zinc-800 shadow-sm transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 sm:h-10 sm:w-10"
          >
            <IconRefresh
              className={loading ? 'motion-safe:animate-spin' : undefined}
            />
          </button>
          <button
            type="button"
            onClick={() => void onOpenNewTab()}
            disabled={loading || !selectedId}
            title="Open PDF in a new tab"
            aria-label="Open PDF in a new tab"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-300 bg-white text-zinc-800 shadow-sm transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 sm:h-10 sm:w-10"
          >
            <IconOpenTab />
          </button>
          <button
            type="button"
            onClick={() => void onDownload()}
            disabled={loading || !selectedId}
            title="Download"
            aria-label="Download"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-primary/40 bg-primary text-zinc-950 shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50 sm:h-10 sm:w-10"
          >
            <IconDownload />
          </button>
        </div>
      </header>

      <p className="mt-2 text-[0.65rem] leading-relaxed text-zinc-500 sm:text-xs">
        PDF — empty preview: use the icons on the right, then refresh.
      </p>

      {/*
        Horizontal list above the viewer: course layout keeps a narrow main column;
        avoid left list + right iframe (viewer too narrow, titles wrap badly).
      */}
      <div className="mt-3 flex min-w-0 flex-col gap-3">
        <nav className="min-w-0" aria-label="Choose a PDF document">
          <ul
            ref={listRef}
            className="flex gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {sorted.map((doc) => {
              const selected = doc.id === selectedId;
              return (
                <li key={doc.id} className="shrink-0">
                  <button
                    type="button"
                    title={doc.title}
                    aria-current={selected ? 'true' : undefined}
                    aria-label={
                      selected
                        ? `Selected document: ${doc.title}`
                        : `Choose document: ${doc.title}`
                    }
                    onClick={() => onSelectDoc(doc.id)}
                    className={`max-w-[280px] rounded-lg px-3 py-2 text-left text-sm font-medium transition sm:max-w-[320px] ${
                      selected
                        ? 'bg-primary text-zinc-950 shadow-sm ring-1 ring-primary/25'
                        : 'bg-zinc-100 text-zinc-800 hover:bg-zinc-200'
                    }`}
                  >
                    <span className="block truncate">{doc.title}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div
          className="flex min-w-0 w-full flex-col gap-2"
          role="region"
          aria-label="PDF document preview"
        >
          {error ? (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          ) : null}

          <div
            className="relative h-[70vh] max-h-[80dvh] w-full min-w-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100"
          >
            {loading && !iframeSrc ? (
              <div
                className="flex h-full min-h-[12rem] w-full items-center justify-center text-sm text-zinc-600"
                aria-busy="true"
              >
                Preparing document…
              </div>
            ) : iframeSrc ? (
              <iframe
                key={`${selectedId}-${iframeKey}`}
                title={selectedDoc?.title ? `PDF: ${selectedDoc.title}` : 'PDF document'}
                src={iframeSrc}
                onLoad={() => {
                  void graphqlJson(GQL_MARK_LESSON_PDF_READ, {
                    lessonId,
                    documentId: selectedId,
                  })
                    .then(() => window.dispatchEvent(new Event('tp-lesson-progress')))
                    .catch(() => {});
                }}
                className="absolute inset-0 box-border block h-full w-full border-0 bg-white"
              />
            ) : (
              <div className="flex h-full min-h-[12rem] w-full items-center justify-center p-4 text-center text-sm text-zinc-600">
                No preview link. Use the refresh icon.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
