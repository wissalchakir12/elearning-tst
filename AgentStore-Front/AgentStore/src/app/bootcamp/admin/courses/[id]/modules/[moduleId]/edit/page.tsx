'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import { GQL_COURSE_MODULES, GQL_UPDATE_COURSE_MODULE } from '@/bootcamp/lib/graphql-operations';

type Lesson = { id: string; title: string };
type Module = { id: string; title: string; order: number; lessons?: Lesson[] };

export default function AdminEditModulePage() {
  const params = useParams<{ id: string; moduleId: string }>();
  const router = useRouter();
  const courseId = params.id;
  const moduleId = params.moduleId;

  const [mod, setMod] = useState<Module | null>(null);
  const [title, setTitle] = useState('');
  const [order, setOrder] = useState('1');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    graphqlJson<{ courseModules: Module[] }>(GQL_COURSE_MODULES, { courseId })
      .then((data) => data.courseModules ?? [])
      .then((mods) => {
        if (cancelled) return;
        const found = mods.find((m) => m.id === moduleId) ?? null;
        setMod(found);
        setTitle(found?.title ?? '');
        setOrder(found ? String(found.order) : '1');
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

  const onSave = async () => {
    setError(null);
    const t = title.trim();
    const o = Number(order);
    if (!t) return setError('Title is required.');
    if (!Number.isFinite(o)) return setError('Order must be a number.');

    setSaving(true);
    try {
      await graphqlJson<{ updateCourseModule: unknown }>(GQL_UPDATE_COURSE_MODULE, {
        courseId,
        moduleId,
        title: t,
        order: o,
      });
      router.push(`/bootcamp/admin/courses/${courseId}`);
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

  if (!mod) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-2 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-zinc-600">Module not found.</p>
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
    <div className="relative mx-auto w-full max-w-3xl px-4 py-2 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-x-0 -top-10 h-64 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-64 w-[900px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(16,185,129,0.18),transparent_70%)]" />
        <div className="absolute -left-32 top-10 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.12),transparent_70%)] blur-2xl" />
        <div className="absolute -right-32 top-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.12),transparent_70%)] blur-2xl" />
      </div>

      <div className="mb-6">
        <Link
          href={`/bootcamp/admin/courses/${courseId}`}
          className="inline-flex items-center gap-2 text-sm text-zinc-600 underline"
        >
          ← Back to modules
        </Link>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary/90">
          Edit module
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
          {mod.title}
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Update the module title and ordering within the course.
        </p>

        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}

        <div className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-zinc-800">Title</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-zinc-800">Order</span>
            <input
              type="number"
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15 sm:max-w-[140px]"
              min={0}
            />
          </label>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => void onSave()}
              disabled={saving}
              className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-zinc-950 shadow-sm transition hover:-translate-y-0.5 hover:brightness-95 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
            <Link
              href={`/bootcamp/admin/courses/${courseId}/modules/${moduleId}`}
              className="text-sm text-zinc-600 underline decoration-zinc-300 underline-offset-2 hover:text-zinc-950"
            >
              Open lessons list
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary/90">Lessons</p>
        <p className="mt-1 text-sm text-zinc-600">
          Lessons in this module. Open the full list for search and delete actions.
        </p>
        {!mod.lessons?.length ? (
          <p className="mt-4 text-sm text-zinc-600">
            No lessons yet. Create them from the{' '}
            <Link className="font-medium text-primary underline" href="/bootcamp/admin">
              Manage content
            </Link>{' '}
            page.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-zinc-200/80 rounded-xl border border-zinc-200/80">
            {(mod.lessons ?? []).map((l) => (
              <li key={l.id}>
                <Link
                  href={`/bootcamp/admin/lessons/${l.id}/edit`}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-sm transition hover:bg-zinc-50/70"
                >
                  <span className="font-medium text-zinc-950">{l.title}</span>
                  <span className="shrink-0 text-xs text-primary underline">Edit</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

