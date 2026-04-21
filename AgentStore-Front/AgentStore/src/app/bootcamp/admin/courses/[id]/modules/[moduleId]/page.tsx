'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import { GQL_COURSE, GQL_COURSE_MODULES, GQL_DELETE_LESSON } from '@/bootcamp/lib/graphql-operations';
import DropdownMenu from '@/bootcamp/components/DropdownMenu';
import Breadcrumbs from '@/bootcamp/components/Breadcrumbs';
import { useConfirm } from '@/bootcamp/components/ConfirmDialogProvider';

type Course = { id: string; title: string; description: string | null };
type Lesson = {
  id: string;
  title: string;
  youtubeVideoId?: string | null;
  videoPlaybackId?: string | null;
};
type Module = { id: string; title: string; order: number; lessons: Lesson[] };

export default function AdminLessonsPage() {
  const confirm = useConfirm();
  const params = useParams<{ id: string; moduleId: string }>();
  const courseId = params.id;
  const moduleId = params.moduleId;

  const [course, setCourse] = useState<Course | null>(null);
  const [mod, setMod] = useState<Module | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingLessonId, setDeletingLessonId] = useState<string | null>(null);
  const [q, setQ] = useState('');

  const load = useCallback(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([
      graphqlJson<{ course: Course | null }>(GQL_COURSE, { id: courseId }),
      graphqlJson<{ courseModules: Module[] }>(GQL_COURSE_MODULES, { courseId }),
    ])
      .then(([cData, mData]) => {
        const c = cData.course;
        if (!c) throw new Error('Course not found');
        const modules = mData.courseModules ?? [];
        const found = modules.find((m) => m.id === moduleId) ?? null;
        return { c, found };
      })
      .then(({ c, found }) => {
        if (cancelled) return;
        setCourse(c);
        setMod(found);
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
  }, [courseId, moduleId]);

  useEffect(() => {
    return load();
  }, [load]);

  const onDeleteLesson = async (lesson: Lesson) => {
    const ok = await confirm({
      title: 'Delete this lesson?',
      description: (
        <>
          Remove <span className="font-semibold text-zinc-800">{lesson.title}</span>? Its quiz, learner
          progress, and attached media references will be deleted.
        </>
      ),
      confirmLabel: 'Delete lesson',
      tone: 'danger',
    });
    if (!ok) return;

    setDeletingLessonId(lesson.id);
    setError(null);
    try {
      await graphqlJson<{ deleteLesson: unknown }>(GQL_DELETE_LESSON, { id: lesson.id });
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setDeletingLessonId(null);
    }
  };

  const filteredLessons = useMemo(() => {
    if (!mod) return [];
    const s = q.trim().toLowerCase();
    if (!s) return mod.lessons;
    return mod.lessons.filter((l) => l.title.toLowerCase().includes(s) || l.id.toLowerCase().includes(s));
  }, [mod, q]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-2 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-zinc-600">Loading…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-2 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 shadow-sm">
          <p className="text-sm font-medium text-red-900">{error}</p>
          <Link
            href={`/bootcamp/admin/courses/${courseId}`}
            className="mt-3 inline-block text-sm text-primary underline"
          >
            Back
          </Link>
        </div>
      </div>
    );
  }

  if (!course || !mod) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-2 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-zinc-600">Not found.</p>
          <Link
            href={`/bootcamp/admin/courses/${courseId}`}
            className="mt-3 inline-block text-sm text-primary underline"
          >
            Back
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto w-full max-w-6xl px-4 py-2 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-x-0 -top-10 h-64 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-64 w-[900px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(16,185,129,0.18),transparent_70%)]" />
        <div className="absolute -left-32 top-10 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.12),transparent_70%)] blur-2xl" />
        <div className="absolute -right-32 top-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.12),transparent_70%)] blur-2xl" />
      </div>

      <div className="relative mb-6 space-y-3">
        <Breadcrumbs
          items={[
            { label: 'Courses', href: '/bootcamp/admin/courses' },
            { label: course.title, href: `/bootcamp/admin/courses/${courseId}` },
            { label: mod.title, href: `/bootcamp/admin/courses/${courseId}/modules/${moduleId}` },
          ]}
        />
        <Link
          href={`/bootcamp/admin/courses/${courseId}`}
          className="inline-flex items-center gap-2 text-sm text-zinc-600 underline"
        >
          ← Back to modules
        </Link>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary/90">
            Lessons
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
            {mod.order}. {mod.title}
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            Course: <span className="font-medium text-zinc-900">{course.title}</span>
          </p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="block w-full sm:max-w-md">
              <span className="text-xs font-medium uppercase tracking-wide text-zinc-600">
                Search
              </span>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search lessons by title or id…"
                className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
              />
            </label>
            <div className="text-sm text-zinc-600">
              <span className="font-semibold text-zinc-900">{filteredLessons.length}</span>{' '}
              {filteredLessons.length === 1 ? 'lesson' : 'lessons'}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
        {mod.lessons.length === 0 ? (
          <div className="p-6">
            <p className="text-sm font-medium text-zinc-950">No lessons yet.</p>
            <p className="mt-2 text-sm text-zinc-600">
              Create lessons from the <Link className="font-medium text-primary underline" href="/bootcamp/admin">Manage content</Link> page.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-zinc-200/80">
            {filteredLessons.map((l) => (
              <li key={l.id}>
                <Link
                  href={`/bootcamp/admin/lessons/${l.id}/edit`}
                  className="group flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-zinc-50/70"
                >
                  <div>
                    <p className="text-sm font-semibold text-zinc-950">{l.title}</p>
                    <p className="mt-1 text-xs font-mono text-zinc-500">{l.id}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={[
                        'text-xs',
                        l.youtubeVideoId?.trim() || l.videoPlaybackId?.trim()
                          ? 'text-emerald-700'
                          : 'text-zinc-500',
                      ].join(' ')}
                    >
                      {l.youtubeVideoId?.trim() || l.videoPlaybackId?.trim()
                        ? 'video attached'
                        : 'no video'}
                    </span>
                    <div
                      className="shrink-0"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                    >
                      <DropdownMenu
                        onEdit={() => {
                          window.location.href = `/bootcamp/admin/lessons/${l.id}/edit`;
                        }}
                        onDelete={() => {
                          void onDeleteLesson(l);
                        }}
                        disabled={deletingLessonId === l.id}
                      />
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

