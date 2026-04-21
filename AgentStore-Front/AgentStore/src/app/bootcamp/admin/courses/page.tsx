'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import {
  GQL_COURSE_IMAGE_URL,
  GQL_COURSES,
  GQL_DELETE_COURSE,
} from '@/bootcamp/lib/graphql-operations';
import DropdownMenu from '@/bootcamp/components/DropdownMenu';
import Breadcrumbs from '@/bootcamp/components/Breadcrumbs';
import { useConfirm } from '@/bootcamp/components/ConfirmDialogProvider';

type Course = {
  id: string;
  title: string;
  description: string | null;
};

export default function AdminCoursesPage() {
  const confirm = useConfirm();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [imageUrls, setImageUrls] = useState<Record<string, string | null>>({});
  const [q, setQ] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const listData = await graphqlJson<{ courses: Course[] }>(GQL_COURSES, {});
      const data = listData.courses ?? [];
      setCourses(data);

      // Load thumbnails (private R2; presigned URLs) for better admin UX.
      const entries = await Promise.all(
        data.map(async (c) => {
          try {
            const img = await graphqlJson<{ courseImageUrl: { url?: string | null } }>(
              GQL_COURSE_IMAGE_URL,
              { courseId: c.id },
            );
            return [c.id, img.courseImageUrl?.url ?? null] as const;
          } catch {
            return [c.id, null] as const;
          }
        }),
      );
      setImageUrls(Object.fromEntries(entries));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filteredCourses = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return courses;
    return courses.filter((c) => {
      const t = c.title.toLowerCase();
      const d = (c.description ?? '').toLowerCase();
      return t.includes(s) || d.includes(s);
    });
  }, [courses, q]);

  const onDelete = async (course: Course) => {
    const ok = await confirm({
      title: 'Delete this course?',
      description: (
        <>
          This will permanently remove{' '}
          <span className="font-semibold text-zinc-800">{course.title}</span> and all of its modules,
          lessons, quizzes, and learner progress.
        </>
      ),
      confirmLabel: 'Delete course',
      tone: 'danger',
    });
    if (!ok) return;

    setDeletingId(course.id);
    setError(null);
    try {
      await graphqlJson<{ deleteCourse: unknown }>(GQL_DELETE_COURSE, { id: course.id });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-6xl px-4 py-2 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-x-0 -top-10 h-64 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-64 w-[900px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(16,185,129,0.20),transparent_70%)]" />
        <div className="absolute -left-32 top-10 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.14),transparent_70%)] blur-2xl" />
        <div className="absolute -right-32 top-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.14),transparent_70%)] blur-2xl" />
      </div>

      <div className="relative mb-6">
        <Breadcrumbs
          items={[
            { label: 'Courses', href: '/bootcamp/admin/courses' },
          ]}
        />
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary/90">
              Admin catalog
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
              Courses
            </h1>
            <p className="mt-2 text-sm text-zinc-600">
              Manage your catalog. Click a course to manage its modules and lessons.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/bootcamp/admin"
              className="inline-flex h-10 items-center justify-center rounded-md border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-950 shadow-sm transition hover:-translate-y-0.5 hover:bg-zinc-50 active:translate-y-0"
            >
              Manage content
            </Link>
            <Link
              href="/bootcamp/admin/users"
              className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-zinc-950 shadow-sm transition hover:-translate-y-0.5 hover:brightness-95 active:translate-y-0"
            >
              Learners
            </Link>
          </div>
        </div>
      </div>

      {error ? (
        <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900 shadow-sm">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-zinc-600">Loading…</p>
        </div>
      ) : courses.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-zinc-950">No courses yet.</p>
          <p className="mt-2 text-sm text-zinc-600">
            Create your first course from the <Link href="/bootcamp/admin" className="font-medium text-primary underline">Manage content</Link> page.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-5 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="block w-full sm:max-w-md">
                <span className="text-xs font-medium uppercase tracking-wide text-zinc-600">
                  Search
                </span>
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search by title or description…"
                  className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
                />
              </label>
              <div className="text-sm text-zinc-600">
                <span className="font-semibold text-zinc-900">{filteredCourses.length}</span>{' '}
                {filteredCourses.length === 1 ? 'course' : 'courses'}
              </div>
            </div>
          </div>

          {filteredCourses.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-zinc-600">No results.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCourses.map((course) => (
            <Link
              key={course.id}
              href={`/bootcamp/admin/courses/${course.id}`}
              className="group relative overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-lg hover:shadow-primary/10"
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary/60 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

              <div className="relative h-36 w-full bg-zinc-100">
                {imageUrls[course.id] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imageUrls[course.id] as string}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full bg-[radial-gradient(420px_circle_at_25%_25%,rgba(16,185,129,0.22),transparent_55%)]" />
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-base font-semibold text-zinc-950 sm:text-lg">
                    {course.title}
                  </h2>

                  <div
                    className="shrink-0"
                    onClick={(e) => {
                      // Prevent card navigation when using the menu.
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                  >
                    <DropdownMenu
                      onEdit={() => {
                        window.location.href = `/bootcamp/admin/courses/${course.id}/edit`;
                      }}
                      onDelete={() => void onDelete(course)}
                      disabled={deletingId === course.id}
                    />
                  </div>
                </div>

                <p className="mt-2 line-clamp-3 text-sm leading-6 text-zinc-600">
                  {course.description ?? 'No description'}
                </p>

                <div className="mt-5 flex items-center justify-between">
                  <div className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
                    Manage modules
                    <span className="transition-transform group-hover:translate-x-0.5">→</span>
                  </div>
                  {deletingId === course.id ? (
                    <span className="text-xs text-zinc-500">Deleting…</span>
                  ) : null}
                </div>
              </div>
            </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

