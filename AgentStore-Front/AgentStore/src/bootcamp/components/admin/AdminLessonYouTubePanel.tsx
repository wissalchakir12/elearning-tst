'use client';

import { useEffect, useMemo, useState } from 'react';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import { GQL_UPDATE_LESSON } from '@/bootcamp/lib/graphql-operations';
import {
  formatTimestampForAdmin,
  parseAdminCompletionTimestamp,
  tryParseYoutubeIdForPreview,
  youtubeEmbedUrl,
  youtubeWatchUrl,
} from '@/bootcamp/lib/youtube-admin';

export type AdminLessonYouTubeInitial = {
  youtubeUrl: string | null;
  youtubeVideoId: string | null;
  videoCompletionAtSeconds: number | null;
};

type Props = {
  lessonId: string;
  initial: AdminLessonYouTubeInitial;
  /** Called after successful save or clear (reload lesson, refresh router, etc.). */
  onUpdated: () => void | Promise<void>;
  /** Optional: surface errors to parent instead of inline only. */
  onError?: (msg: string | null) => void;
};

export default function AdminLessonYouTubePanel({
  lessonId,
  initial,
  onUpdated,
  onError,
}: Props) {
  const [url, setUrl] = useState('');
  const [timestamp, setTimestamp] = useState('');
  const [saving, setSaving] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    setLocalError(null);
    setUrl((initial.youtubeUrl ?? '').trim());
    setTimestamp(
      initial.videoCompletionAtSeconds != null &&
        Number.isFinite(initial.videoCompletionAtSeconds)
        ? formatTimestampForAdmin(initial.videoCompletionAtSeconds)
        : '',
    );
  }, [
    lessonId,
    initial.youtubeUrl,
    initial.videoCompletionAtSeconds,
    initial.youtubeVideoId,
  ]);

  const previewId = useMemo(() => {
    const fromDraft = tryParseYoutubeIdForPreview(url);
    if (fromDraft) return fromDraft;
    const stored = initial.youtubeVideoId?.trim();
    return stored || null;
  }, [url, initial.youtubeVideoId]);

  const setErr = (msg: string | null) => {
    setLocalError(msg);
    onError?.(msg);
  };

  const onSave = async () => {
    setErr(null);
    const rawUrl = url.trim();
    if (!rawUrl) {
      setErr('Paste the full YouTube URL (unlisted video recommended).');
      return;
    }
    const seconds = parseAdminCompletionTimestamp(timestamp);
    if (seconds === null) {
      setErr(
        'Enter the completion point: seconds (90), mm:ss or h:mm:ss (1:30, 1:02:05), or durations like 1h30m, 5m30s, 2h, 90min, etc.',
      );
      return;
    }

    setSaving(true);
    try {
      await graphqlJson<{ updateLesson: unknown }>(GQL_UPDATE_LESSON, {
        id: lessonId,
        youtubeUrl: rawUrl,
        videoCompletionAtSeconds: seconds,
      });
      await onUpdated();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const onClear = async () => {
    setErr(null);
    if (!initial.youtubeVideoId?.trim() && !url.trim()) {
      setErr('No video to remove.');
      return;
    }
    setClearing(true);
    try {
      await graphqlJson<{ updateLesson: unknown }>(GQL_UPDATE_LESSON, {
        id: lessonId,
        youtubeUrl: null,
      });
      setUrl('');
      setTimestamp('');
      await onUpdated();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setClearing(false);
    }
  };

  const hasStoredVideo = !!initial.youtubeVideoId?.trim();

  return (
    <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 sm:p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-zinc-600">
        YouTube video
      </p>
      <p className="mt-2 text-sm text-zinc-600">
        Use an <strong className="font-medium text-zinc-800">unlisted</strong> video on your channel. Paste the{' '}
        <strong className="font-medium text-zinc-800">full URL</strong> from the address bar or share dialog.
        The timestamp is when the video counts as watched (seconds,{' '}
        <span className="whitespace-nowrap">mm:ss</span>,{' '}
        <span className="whitespace-nowrap">h:mm:ss</span>, or durations like{' '}
        <span className="whitespace-nowrap">1h30m</span>, <span className="whitespace-nowrap">90min</span>).
      </p>

      {localError ? (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {localError}
        </p>
      ) : null}

      <div className="mt-4 space-y-3">
        <label className="block">
          <span className="text-sm font-medium text-zinc-800">URL YouTube</span>
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=…"
            className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm"
            autoComplete="off"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-zinc-800">
            Completion timestamp (flexible)
          </span>
          <input
            value={timestamp}
            onChange={(e) => setTimestamp(e.target.value)}
            placeholder="e.g. 105, 1:45, 1:10:30, 1h30m, 90min…"
            className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 font-mono text-sm"
            autoComplete="off"
          />
        </label>

        {previewId ? (
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-600">Preview</p>
            <div className="overflow-hidden rounded-lg border border-zinc-200 bg-black/5">
              <iframe
                title="YouTube preview"
                src={`${youtubeEmbedUrl(previewId)}?rel=0`}
                className="aspect-video w-full max-h-56 border-0 sm:max-h-72"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
            <a
              href={youtubeWatchUrl(previewId)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-sm font-medium text-emerald-700 underline underline-offset-2 hover:text-emerald-800"
            >
              Open on YouTube ↗
            </a>
          </div>
        ) : (
          <p className="text-xs text-zinc-500">
            Preview appears when the URL or ID is recognized.
          </p>
        )}

        <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => void onSave()}
            disabled={saving}
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-zinc-950 shadow-sm hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save video'}
          </button>
          <button
            type="button"
            onClick={() => void onClear()}
            disabled={clearing || (!hasStoredVideo && !url.trim())}
            className="inline-flex h-10 items-center justify-center rounded-md border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-950 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {clearing ? 'Removing…' : 'Remove video'}
          </button>
        </div>
      </div>
    </div>
  );
}
