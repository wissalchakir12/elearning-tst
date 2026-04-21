'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { graphqlJson, graphqlMultipart } from '@/bootcamp/lib/graphql';
import {
  GQL_CREATE_LESSON_PDF,
  GQL_DELETE_LESSON_PDF,
  GQL_UPDATE_LESSON_PDF,
  GQL_UPDATE_LESSON_PDF_META,
} from '@/bootcamp/lib/graphql-operations';
import { useConfirm } from '@/bootcamp/components/ConfirmDialogProvider';

const PDF_MAX_BYTES = 25 * 1024 * 1024;
const ACCEPT_PDF = 'application/pdf,.pdf';

export type PdfDocumentRow = {
  id: string;
  title: string;
  sortOrder: number;
  sizeBytes: number;
};

type Props = {
  lessonId: string;
  documents: PdfDocumentRow[];
  onRefresh: () => Promise<void>;
  parentBusy?: boolean;
};

function formatBytes(n: number): string {
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  if (n >= 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${n} B`;
}

function sortDocs(rows: PdfDocumentRow[]): PdfDocumentRow[] {
  return [...rows].sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    return a.id.localeCompare(b.id);
  });
}

function validatePdfFile(file: File): string | null {
  if (file.size === 0) return 'File is empty.';
  if (file.size > PDF_MAX_BYTES) {
    return `File exceeds the maximum size (${PDF_MAX_BYTES / (1024 * 1024)} MB).`;
  }
  const name = file.name.toLowerCase();
  if (!name.endsWith('.pdf')) return 'Only .pdf files are accepted.';
  const type = file.type.toLowerCase().split(';')[0].trim();
  if (type && type !== 'application/pdf') {
    return 'File must be PDF (application/pdf).';
  }
  return null;
}

export default function LessonPdfDocumentsSection({
  lessonId,
  documents,
  onRefresh,
  parentBusy = false,
}: Props) {
  const confirm = useConfirm();
  const [localDocs, setLocalDocs] = useState<PdfDocumentRow[]>(() =>
    sortDocs(documents),
  );
  const [sectionError, setSectionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [replaceForId, setReplaceForId] = useState<string | null>(null);

  const uploadInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setLocalDocs(sortDocs(documents));
  }, [documents]);

  const locked = busy || parentBusy;

  const run = useCallback(
    async (fn: () => Promise<void>) => {
      setSectionError(null);
      setBusy(true);
      try {
        await fn();
      } catch (e) {
        setSectionError(
          e instanceof Error ? e.message : 'Something went wrong.',
        );
      } finally {
        setBusy(false);
        setUploadProgress(null);
      }
    },
    [],
  );

  const patchMeta = async (
    documentId: string,
    body: { title?: string; sortOrder?: number },
  ) => {
    await graphqlJson<{ updateLessonPdf: unknown }>(GQL_UPDATE_LESSON_PDF_META, {
      lessonId,
      documentId,
      ...(body.title !== undefined ? { title: body.title } : {}),
      ...(body.sortOrder !== undefined ? { sortOrder: body.sortOrder } : {}),
    });
  };

  const swapOrder = async (doc: PdfDocumentRow, direction: 'up' | 'down') => {
    const sorted = sortDocs(localDocs);
    const i = sorted.findIndex((d) => d.id === doc.id);
    if (i < 0) return;
    const j = direction === 'up' ? i - 1 : i + 1;
    if (j < 0 || j >= sorted.length) return;
    const other = sorted[j];
    await run(async () => {
      await patchMeta(doc.id, { sortOrder: other.sortOrder });
      await patchMeta(other.id, { sortOrder: doc.sortOrder });
      await onRefresh();
    });
  };

  const startRename = (doc: PdfDocumentRow) => {
    setSectionError(null);
    setRenamingId(doc.id);
    setRenameDraft(doc.title);
  };

  const cancelRename = () => {
    setRenamingId(null);
    setRenameDraft('');
  };

  const saveRename = async () => {
    if (!renamingId) return;
    const t = renameDraft.trim();
    if (!t) {
      setSectionError('Title cannot be empty.');
      return;
    }
    await run(async () => {
      await patchMeta(renamingId, { title: t });
      await onRefresh();
      cancelRename();
    });
  };

  const onDelete = async (doc: PdfDocumentRow) => {
    const ok = await confirm({
      title: 'Delete this document?',
      description: (
        <>
          PDF file <span className="font-semibold text-zinc-800">“{doc.title}”</span> will be removed from the
          course. This cannot be undone.
        </>
      ),
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      tone: 'danger',
    });
    if (!ok) return;
    await run(async () => {
      await graphqlJson<{ deleteLessonPdf: unknown }>(GQL_DELETE_LESSON_PDF, {
        lessonId,
        documentId: doc.id,
      });
      await onRefresh();
    });
  };

  const triggerUpload = () => {
    setSectionError(null);
    uploadInputRef.current?.click();
  };

  const onUploadFileSelected = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const err = validatePdfFile(file);
    if (err) {
      setSectionError(err);
      return;
    }
    await run(async () => {
      setUploadProgress(0);
      await graphqlMultipart<{ createLessonPdf: unknown }>(
        GQL_CREATE_LESSON_PDF,
        { lessonId, file: null },
        [{ paths: ['variables.file'], file }],
        { onUploadProgress: setUploadProgress },
      );
      await onRefresh();
    });
  };

  const startReplace = (documentId: string) => {
    setSectionError(null);
    setReplaceForId(documentId);
    replaceInputRef.current?.click();
  };

  const onReplaceFileSelected = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    const targetId = replaceForId;
    setReplaceForId(null);
    if (!file || !targetId) return;
    const err = validatePdfFile(file);
    if (err) {
      setSectionError(err);
      return;
    }
    await run(async () => {
      setUploadProgress(0);
      await graphqlMultipart<{ updateLessonPdf: unknown }>(
        GQL_UPDATE_LESSON_PDF,
        { lessonId, documentId: targetId, file: null },
        [{ paths: ['variables.file'], file }],
        { onUploadProgress: setUploadProgress },
      );
      await onRefresh();
    });
  };

  const sorted = sortDocs(localDocs);

  return (
    <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
      <p className="text-xs font-medium uppercase tracking-wide text-zinc-600">
        Documents PDF
      </p>
      <p className="mt-1 text-xs text-zinc-500">
        PDF only, max 25 MB. Order is shown to learners.
      </p>

      {sectionError ? (
        <p className="mt-2 text-sm text-red-600">{sectionError}</p>
      ) : null}

      {uploadProgress !== null && busy ? (
        <div className="mt-3">
          <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200">
            <div
              className="h-full bg-primary transition-all duration-150"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-zinc-600">{uploadProgress}%</p>
        </div>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input
          ref={uploadInputRef}
          type="file"
          accept={ACCEPT_PDF}
          className="hidden"
          onChange={(e) => void onUploadFileSelected(e)}
        />
        <button
          type="button"
          onClick={triggerUpload}
          disabled={locked}
          className="inline-flex h-9 items-center justify-center rounded-md border border-zinc-300 bg-white px-3 text-sm font-medium text-zinc-950 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy && uploadProgress !== null ? 'Uploading…' : 'Add PDF'}
        </button>
      </div>

      <input
        ref={replaceInputRef}
        type="file"
        accept={ACCEPT_PDF}
        className="hidden"
        onChange={(e) => void onReplaceFileSelected(e)}
      />

      {sorted.length === 0 ? (
        <p className="mt-3 text-sm text-zinc-600">No documents yet.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {sorted.map((doc, index) => (
            <li
              key={doc.id}
              className="rounded-md border border-zinc-200 bg-white px-3 py-2"
            >
              {renamingId === doc.id ? (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    value={renameDraft}
                    onChange={(e) => setRenameDraft(e.target.value)}
                    className="min-w-0 flex-1 rounded border border-zinc-300 px-2 py-1.5 text-sm"
                    disabled={locked}
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void saveRename()}
                      disabled={locked}
                      className="rounded bg-primary px-2 py-1 text-xs font-semibold text-zinc-950 disabled:opacity-60"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={cancelRename}
                      disabled={locked}
                      className="rounded border border-zinc-300 px-2 py-1 text-xs disabled:opacity-60"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-zinc-900">{doc.title}</p>
                      <p className="text-xs text-zinc-500">
                        {formatBytes(doc.sizeBytes)} · order {doc.sortOrder}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        title="Move up"
                        aria-label="Move up"
                        onClick={() => void swapOrder(doc, 'up')}
                        disabled={locked || index === 0}
                        className="rounded border border-zinc-300 bg-white px-2 py-1 text-sm disabled:opacity-40"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        title="Move down"
                        aria-label="Move down"
                        onClick={() => void swapOrder(doc, 'down')}
                        disabled={locked || index === sorted.length - 1}
                        className="rounded border border-zinc-300 bg-white px-2 py-1 text-sm disabled:opacity-40"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => startRename(doc)}
                        disabled={locked}
                        className="rounded border border-zinc-300 bg-white px-2 py-1 text-xs disabled:opacity-60"
                      >
                        Rename
                      </button>
                      <button
                        type="button"
                        onClick={() => startReplace(doc.id)}
                        disabled={locked}
                        className="rounded border border-zinc-300 bg-white px-2 py-1 text-xs disabled:opacity-60"
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => void onDelete(doc)}
                        disabled={locked}
                        className="rounded border border-red-200 bg-red-50 px-2 py-1 text-xs text-red-800 disabled:opacity-60"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
