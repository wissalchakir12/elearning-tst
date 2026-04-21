'use client';
/* eslint-disable react-hooks/rules-of-hooks */

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import {
  GQL_COURSE,
  GQL_COURSE_IMAGE_URL,
  GQL_COURSE_MODULES,
  GQL_DELETE_COURSE_MODULE,
} from '@/bootcamp/lib/graphql-operations';
import DropdownMenu from '@/bootcamp/components/DropdownMenu';
import Breadcrumbs from '@/bootcamp/components/Breadcrumbs';
import { useConfirm } from '@/bootcamp/components/ConfirmDialogProvider';

type Course = { id: string; title: string; description: string | null };
type Module = { id: string; title: string; order: number; lessons: Array<{ id: string }> };

export default function AdminModulesPage() {
  const confirm = useConfirm();
  const params = useParams<{ id: string }>();
  const courseId = params.id;

  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cData, mData] = await Promise.all([
        graphqlJson<{ course: Course | null }>(GQL_COURSE, { id: courseId }),
        graphqlJson<{ courseModules: Module[] }>(GQL_COURSE_MODULES, { courseId }),
      ]);
      const c = cData.course;
      if (!c) {
        setCourse(null);
        setModules([]);
        return;
      }
      setCourse(c);
      setModules(mData.courseModules ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    let cancelled = false;
    window.setTimeout(() => {
      if (!cancelled) setImageUrl(null);
    }, 0);
    graphqlJson<{ courseImageUrl: { url?: string | null } }>(GQL_COURSE_IMAGE_URL, {
      courseId,
    })
      .then((data) => {
        if (!cancelled) setImageUrl(data.courseImageUrl?.url ?? null);
      })
      .catch(() => {
        if (!cancelled) setImageUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [courseId]);

  const onDelete = async (mod: Module) => {
    const ok = await confirm({
      title: 'Delete this module?',
      description: (
        <>
          Remove <span className="font-semibold text-zinc-800">{mod.title}</span>? All lessons, quizzes,
          and learner progress in this module will be deleted.
        </>
      ),
      confirmLabel: 'Delete module',
      tone: 'danger',
    });
    if (!ok) return;

    setDeletingId(mod.id);
    setError(null);
    try {
      await graphqlJson<{ deleteCourseModule: unknown }>(GQL_DELETE_COURSE_MODULE, {
        courseId,
        moduleId: mod.id,
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-2 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-zinc-600">Loading…</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-2 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-zinc-600">Course not found.</p>
          <Link href="/bootcamp/admin/courses" className="mt-3 inline-block text-sm text-primary underline">
            Back to courses
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto w-full max-w-6xl px-4 py-2 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-x-0 -top-10 h-64 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-64 w-[900px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(16,185,129,0.20),transparent_70%)]" />
        <div className="absolute -left-32 top-10 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.14),transparent_70%)] blur-2xl" />
        <div className="absolute -right-32 top-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.14),transparent_70%)] blur-2xl" />
      </div>

      <div className="relative mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Breadcrumbs
            items={[
              { label: 'Courses', href: '/bootcamp/admin/courses' },
              { label: course.title, href: `/bootcamp/admin/courses/${courseId}` },
            ]}
          />
          <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-primary/90">
            Modules
          </p>
          <div className="mt-3 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
            <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-[160px_1fr] sm:items-center">
              <div className="h-24 w-full overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 sm:h-24">
                {imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imageUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full bg-[radial-gradient(420px_circle_at_25%_25%,rgba(16,185,129,0.22),transparent_55%)]" />
                )}
              </div>
              <div className="min-w-0">
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
                  {course.title}
                </h1>
                {course.description ? (
                  <p className="mt-2 max-w-3xl text-sm text-zinc-600">{course.description}</p>
                ) : (
                  <p className="mt-2 text-sm text-zinc-500">No description.</p>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Link
                    href="/bootcamp/admin/courses"
                    className="inline-flex h-9 items-center justify-center rounded-md border border-zinc-200 bg-white px-3 text-sm font-semibold text-zinc-950 shadow-sm transition hover:-translate-y-0.5 hover:bg-zinc-50 active:translate-y-0"
                  >
                    Back to courses
                  </Link>
                  <Link
                    href={`/bootcamp/admin/courses/${courseId}/edit`}
                    className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3 text-sm font-semibold text-zinc-950 shadow-sm transition hover:-translate-y-0.5 hover:brightness-95 active:translate-y-0"
                  >
                    Edit course
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {error ? (
        <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900 shadow-sm">
          {error}
        </div>
      ) : null}

      {modules.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-zinc-950">No modules yet.</p>
          <p className="mt-2 text-sm text-zinc-600">
            Create modules from the <Link className="font-medium text-primary underline" href="/bootcamp/admin">Manage content</Link> page.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
          <ul className="divide-y divide-zinc-200/80">
            {modules.map((m) => (
              <li key={m.id}>
                <div className="group flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-zinc-50/70">
                  <Link
                    href={`/bootcamp/admin/courses/${courseId}/modules/${m.id}/edit`}
                    className="min-w-0 flex-1 outline-none focus-visible:rounded-lg focus-visible:ring-2 focus-visible:ring-primary/35"
                  >
                    <p className="truncate text-sm font-semibold text-zinc-950">
                      {m.order}. {m.title}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">{m.lessons.length} lessons</p>
                  </Link>
                  <Link
                    href={`/bootcamp/admin/courses/${courseId}/modules/${m.id}`}
                    className="shrink-0 text-xs font-medium text-primary underline decoration-primary/30 underline-offset-2 hover:decoration-primary"
                  >
                    Lessons
                  </Link>
                  <div className="shrink-0">
                    <DropdownMenu
                      onEdit={() => {
                        window.location.href = `/bootcamp/admin/courses/${courseId}/modules/${m.id}/edit`;
                      }}
                      onDelete={() => void onDelete(m)}
                      disabled={deletingId === m.id}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

