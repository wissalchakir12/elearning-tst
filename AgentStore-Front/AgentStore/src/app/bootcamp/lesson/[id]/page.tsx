'use client';

import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import { GQL_COURSE_MODULES, GQL_LESSON } from '@/bootcamp/lib/graphql-operations';
import LessonContent, { type LessonContentData } from '@/bootcamp/components/LessonContent';
import {
  buildCourseLessonUrl,
  buildLessonPageUrl,
  normalizeLessonFocus,
} from '@/bootcamp/lib/lesson-segments';

type CourseModule = {
  id: string;
  title: string;
  order: number;
  lessons: Array<{ id: string; title: string }>;
};

async function fetchModules(courseId: string): Promise<CourseModule[]> {
  const data = await graphqlJson<{ courseModules: CourseModule[] }>(GQL_COURSE_MODULES, {
    courseId,
  });
  return data.courseModules;
}

function getOrderedLessonIds(modules: CourseModule[]): string[] {
  return modules
    .slice()
    .sort((a, b) => a.order - b.order)
    .flatMap((m) => m.lessons)
    .map((l) => l.id);
}

function getNextLessonId(modules: CourseModule[], currentLessonId: string): string | null {
  const flat = getOrderedLessonIds(modules);
  const idx = flat.indexOf(currentLessonId);
  if (idx < 0) return null;
  return flat[idx + 1] ?? null;
}

function getPrevLessonId(modules: CourseModule[], currentLessonId: string): string | null {
  const flat = getOrderedLessonIds(modules);
  const idx = flat.indexOf(currentLessonId);
  if (idx < 0) return null;
  return flat[idx - 1] ?? null;
}

export default function LessonDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const id = params.id;
  const partQs = searchParams.get('part');
  const pdfDocQs = searchParams.get('pdfDoc');

  const [lesson, setLesson] = useState<LessonContentData | null>(null);
  const [modules, setModules] = useState<CourseModule[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    window.setTimeout(() => {
      if (cancelled) return;
      setLoading(true);
      setError(null);
      setLesson(null);
      setModules(null);
    }, 0);

    graphqlJson<{ lesson: LessonContentData | null }>(GQL_LESSON, { id })
      .then(async (payload) => {
        const l = payload.lesson;
        if (cancelled) return;
        if (!l) {
          setLesson(null);
          return;
        }
        setLesson(l);
        if (l.module?.courseId) {
          const m = await fetchModules(l.module.courseId);
          if (!cancelled) setModules(m);
        }
      })
      .catch((e) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : 'Something went wrong');
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!lesson) return;
    const focus = normalizeLessonFocus(lesson, partQs, pdfDocQs);
    const urlOk =
      partQs === focus.segment &&
      (focus.segment !== 'pdf' || pdfDocQs === focus.pdfDocId);
    if (urlOk) return;
    startTransition(() => {
      router.replace(
        buildLessonPageUrl(lesson.id, focus.segment, focus.pdfDocId),
        { scroll: false },
      );
    });
  }, [lesson, partQs, pdfDocQs, router, startTransition]);

  if (loading) {
    return (
      <div className="relative mx-auto w-full max-w-6xl px-4 py-2 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-x-0 -top-10 h-64 overflow-hidden">
          <div className="absolute left-1/2 top-0 h-64 w-[1000px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(16,185,129,0.16),transparent_70%)]" />
          <div className="absolute -left-32 top-12 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.12),transparent_70%)] blur-2xl" />
          <div className="absolute -right-32 top-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.12),transparent_70%)] blur-2xl" />
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white/90 p-6 shadow-sm backdrop-blur">
          <p className="text-sm text-zinc-600">Loading…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="relative mx-auto w-full max-w-6xl px-4 py-2 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-x-0 -top-10 h-64 overflow-hidden">
          <div className="absolute left-1/2 top-0 h-64 w-[1000px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(239,68,68,0.12),transparent_70%)]" />
          <div className="absolute -left-32 top-12 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.10),transparent_70%)] blur-2xl" />
          <div className="absolute -right-32 top-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.10),transparent_70%)] blur-2xl" />
        </div>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 shadow-sm">
          <p className="text-sm text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => router.push('/bootcamp/courses')}
            className="mt-3 text-sm font-medium text-red-900 underline"
          >
            Back to courses
          </button>
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="relative mx-auto w-full max-w-6xl px-4 py-2 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-x-0 -top-10 h-64 overflow-hidden">
          <div className="absolute left-1/2 top-0 h-64 w-[1000px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(16,185,129,0.14),transparent_70%)]" />
          <div className="absolute -left-32 top-12 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.10),transparent_70%)] blur-2xl" />
          <div className="absolute -right-32 top-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.10),transparent_70%)] blur-2xl" />
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-zinc-600">Lesson not found.</p>
          <Link href="/bootcamp/courses" className="mt-3 inline-block text-sm text-primary underline">
            Back to courses
          </Link>
        </div>
      </div>
    );
  }

  const lessonFocus = normalizeLessonFocus(lesson, partQs, pdfDocQs);

  const backHref = lesson.module
    ? buildCourseLessonUrl(
        lesson.module.courseId,
        lesson.id,
        lessonFocus.segment,
        lessonFocus.pdfDocId,
      )
    : '/bootcamp/courses';

  const nextId = modules ? getNextLessonId(modules, lesson.id) : null;
  const prevId = modules ? getPrevLessonId(modules, lesson.id) : null;
  const nextHref = nextId ? `/bootcamp/lesson/${nextId}` : null;
  const prevHref = prevId ? `/bootcamp/lesson/${prevId}` : null;

  return (
    <div className="relative mx-auto w-full max-w-6xl px-4 py-2 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-x-0 -top-10 h-64 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-64 w-[1000px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(16,185,129,0.16),transparent_70%)]" />
        <div className="absolute -left-32 top-12 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.12),transparent_70%)] blur-2xl" />
        <div className="absolute -right-32 top-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.12),transparent_70%)] blur-2xl" />
      </div>

      <Link
        href={backHref}
        className="mb-4 inline-flex items-center gap-2 text-sm text-zinc-600 underline decoration-zinc-300 underline-offset-2 hover:text-zinc-950 sm:mb-6"
      >
        ← Back to courses
      </Link>

      <LessonContent
        lesson={lesson}
        prevHref={prevHref}
        nextHref={nextHref}
        activeSegment={lessonFocus.segment}
        activePdfDocumentId={lessonFocus.pdfDocId}
        showSegmentSwitcher
        buildSegmentHref={(segment, pdfDocId) =>
          buildLessonPageUrl(lesson.id, segment, pdfDocId)
        }
        onSelectPdfDocument={(documentId) => {
          startTransition(() => {
            router.replace(
              buildLessonPageUrl(lesson.id, 'pdf', documentId),
              { scroll: false },
            );
          });
        }}
      />
    </div>
  );
}
