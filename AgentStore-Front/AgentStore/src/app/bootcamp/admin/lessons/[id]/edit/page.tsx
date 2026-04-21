'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import { GQL_LESSON, GQL_UPDATE_LESSON } from '@/bootcamp/lib/graphql-operations';
import Breadcrumbs from '@/bootcamp/components/Breadcrumbs';
import LessonPdfDocumentsSection, {
  type PdfDocumentRow,
} from '@/bootcamp/components/admin/LessonPdfDocumentsSection';
import AdminLessonYouTubePanel from '@/bootcamp/components/admin/AdminLessonYouTubePanel';
import AdminLessonExternalLinksPanel, {
  type ExternalLinkResourceRow,
} from '@/bootcamp/components/admin/AdminLessonExternalLinksPanel';

type LessonResponse = {
  id: string;
  title: string;
  youtubeVideoId: string | null;
  youtubeUrl: string | null;
  videoCompletionAtSeconds: number | null;
  module: { id: string; title: string; courseId: string } | null;
  quiz: { id: string } | null;
  pdfDocuments?: PdfDocumentRow[];
  resources?: ExternalLinkResourceRow[];
};

export default function AdminEditLessonPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const lessonId = params.id;

  const [lesson, setLesson] = useState<LessonResponse | null>(null);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadLesson = useCallback(async () => {
    setError(null);
    try {
      const data = await graphqlJson<{ lesson: LessonResponse | null }>(GQL_LESSON, {
        id: lessonId,
      });
      const l = data.lesson;
      if (!l) {
        setLesson(null);
        return;
      }
      setLesson(l);
      setTitle(l.title ?? '');
    } catch (e) {
      throw e instanceof Error ? e : new Error('Failed to load lesson');
    }
  }, [lessonId]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    void loadLesson()
      .catch((e) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : 'Something went wrong');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [loadLesson]);

  const onRefreshPdfs = useCallback(async () => {
    await loadLesson();
    router.refresh();
  }, [loadLesson, router]);

  const backHref = lesson?.module?.courseId
    ? `/bootcamp/admin/courses/${lesson.module.courseId}`
    : '/bootcamp/admin/courses';

  const onSave = async () => {
    setError(null);
    const t = title.trim();
    if (!t) return setError('Title is required.');

    setSaving(true);
    try {
      await graphqlJson<{ updateLesson: unknown }>(GQL_UPDATE_LESSON, {
        id: lessonId,
        title: t,
      });

      await loadLesson();
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-2 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-zinc-600">Loading…</p>
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-2 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-zinc-600">Lesson not found.</p>
          <Link href="/bootcamp/admin/courses" className="mt-3 inline-block text-sm text-primary underline">
            Back
          </Link>
        </div>
      </div>
    );
  }

  const courseId = lesson.module?.courseId ?? null;
  const moduleTitle = lesson.module?.title ?? null;

  return (
    <div className="relative mx-auto w-full max-w-3xl px-4 py-2 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-x-0 -top-10 h-64 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-64 w-[900px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(16,185,129,0.18),transparent_70%)]" />
        <div className="absolute -left-32 top-10 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.12),transparent_70%)] blur-2xl" />
        <div className="absolute -right-32 top-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.12),transparent_70%)] blur-2xl" />
      </div>

      <div className="mb-6">
        <Breadcrumbs
          items={[
            { label: 'Courses', href: '/bootcamp/admin/courses' },
            { label: 'Course', href: courseId ? `/bootcamp/admin/courses/${courseId}` : '/bootcamp/admin/courses' },
            { label: moduleTitle ?? 'Module', href: courseId ? `/bootcamp/admin/courses/${courseId}` : '/bootcamp/admin/courses' },
            { label: lesson.title, href: `/bootcamp/admin/lessons/${lesson.id}/edit` },
          ]}
        />
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 text-sm text-zinc-600 underline"
        >
          ← Back
        </Link>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary/90">
          Edit lesson
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
          {lesson.title}
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Update the lesson title, video, PDFs, external links, and quiz settings.
        </p>

        {lesson.module ? (
          <p className="mt-2 text-sm text-zinc-600">
            Module: <span className="font-medium text-zinc-900">{lesson.module.title}</span>
          </p>
        ) : null}

        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}

        <div className="mt-6 space-y-5">
          <label className="block">
            <span className="text-sm font-medium text-zinc-800">Title</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
            />
          </label>

          <div className="rounded-2xl border border-zinc-200 bg-gradient-to-b from-zinc-50 to-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-600">
              YouTube video
            </p>
            <p className="mt-1 text-sm text-zinc-600">
              Attach a YouTube URL and set a completion timestamp.
            </p>
            <div className="mt-3">
              <AdminLessonYouTubePanel
                lessonId={lessonId}
                initial={{
                  youtubeUrl: lesson.youtubeUrl,
                  youtubeVideoId: lesson.youtubeVideoId,
                  videoCompletionAtSeconds: lesson.videoCompletionAtSeconds,
                }}
                onUpdated={async () => {
                  await loadLesson();
                  router.refresh();
                }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-gradient-to-b from-zinc-50 to-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-600">PDFs</p>
            <p className="mt-1 text-sm text-zinc-600">
              Add or remove PDFs required for lesson completion.
            </p>
            <div className="mt-3">
              <LessonPdfDocumentsSection
                lessonId={lessonId}
                documents={lesson.pdfDocuments ?? []}
                onRefresh={onRefreshPdfs}
                parentBusy={saving}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-gradient-to-b from-zinc-50 to-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-600">
              External links
            </p>
            <p className="mt-1 text-sm text-zinc-600">
              Learners must click all links to complete the lesson (when links exist).
            </p>
            <div className="mt-3">
              <AdminLessonExternalLinksPanel
                lessonId={lessonId}
                initialResources={(lesson.resources ?? []).filter(
                  (r) => r.type === 'EXTERNAL_LINK',
                )}
                parentBusy={saving}
                onUpdated={async () => {
                  await loadLesson();
                  router.refresh();
                }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-600">Quiz</p>
            <p className="mt-2 text-sm text-zinc-700">
              {lesson.quiz ? 'Quiz exists' : 'No quiz yet'}
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <Link
                href={`/bootcamp/admin/quizzes/${lesson.id}/edit`}
                className="text-sm text-primary underline decoration-primary/40 underline-offset-2"
              >
                Edit quiz →
              </Link>
              {!lesson.quiz ? (
                <span className="text-xs text-zinc-500">
                  You can create it from the quiz editor.
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => void onSave()}
              disabled={saving}
              className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-zinc-950 shadow-sm transition hover:-translate-y-0.5 hover:brightness-95 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save title'}
            </button>

            <Link
              href={`/bootcamp/lesson/${lesson.id}`}
              className="text-sm text-zinc-600 underline decoration-zinc-300 underline-offset-2 hover:text-zinc-950"
            >
              Open lesson page →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
