'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { graphqlJson, graphqlMultipart } from '@/bootcamp/lib/graphql';
import { GQL_COURSE_IMAGE_URL, GQL_UPLOAD_COURSE_IMAGE } from '@/bootcamp/lib/graphql-operations';

type Props = {
  courseId: string;
  required?: boolean;
  onUploaded?: () => void;
};

async function loadImageToCanvas(file: File, size: number): Promise<Blob> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result));
    fr.onerror = () => reject(new Error('Failed to read image'));
    fr.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error('Failed to load image'));
    i.src = dataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');

  // Center-crop square from the source image.
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  const side = Math.min(srcW, srcH);
  const sx = Math.floor((srcW - side) / 2);
  const sy = Math.floor((srcH - side) / 2);

  ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to encode image'))),
      'image/webp',
      0.9,
    );
  });
  return blob;
}

export default function AdminCourseImagePanel({
  courseId,
  required = false,
  onUploaded,
}: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await graphqlJson<{ courseImageUrl: { url?: string | null } }>(
        GQL_COURSE_IMAGE_URL,
        { courseId },
      );
      setImageUrl(data.courseImageUrl?.url ?? null);
    } catch {
      /* ignore */
    }
  }, [courseId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const onPick = useCallback(async () => {
    const file = inputRef.current?.files?.[0] ?? null;
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      // Crop square client-side (requested).
      const cropped = await loadImageToCanvas(file, 800);
      const webpFile = new File([cropped], 'course-image.webp', { type: 'image/webp' });
      await graphqlMultipart<{ uploadCourseImage: unknown }>(
        GQL_UPLOAD_COURSE_IMAGE,
        { courseId, file: null },
        [{ paths: ['variables.file'], file: webpFile }],
      );
      await refresh();
      onUploaded?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }, [courseId, onUploaded, refresh]);

  const hasImage = !!imageUrl;
  const ctaLabel = hasImage ? 'Replace image' : 'Add image';

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-600">Course image</p>
          {required && !hasImage ? (
            <p className="mt-1 text-xs text-amber-700">
              Image required: upload an image to finalize the course.
            </p>
          ) : (
            <p className="mt-1 text-xs text-zinc-500">
              Formats: JPG/PNG/WebP (max 5MB). Square crop is applied automatically.
            </p>
          )}
        </div>
        {busy ? <span className="text-xs text-zinc-500">Upload…</span> : null}
      </div>

      {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="h-28 w-28 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
          {imageUrl ? (
            // Use <img> to avoid Next remotePatterns for presigned hosts.
            <img src={imageUrl} alt="Course image" className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full bg-[radial-gradient(320px_circle_at_30%_20%,rgba(16,185,129,0.22),transparent_55%)]" />
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="inline-flex h-10 items-center justify-center rounded-md bg-emerald-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {ctaLabel}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void refresh()}
              className="inline-flex h-10 items-center justify-center rounded-md border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-950 shadow-sm transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Refresh
            </button>
            <span className="text-xs text-zinc-500">
              Square crop + WebP export.
            </span>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={busy}
            onChange={() => void onPick()}
            className="hidden"
          />
          {required && !hasImage ? (
            <p className="text-xs text-amber-800">
              Until an image is added, the course is considered incomplete.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
