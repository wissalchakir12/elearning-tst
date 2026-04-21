'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import { GQL_COURSE, GQL_UPDATE_COURSE } from '@/bootcamp/lib/graphql-operations';
import AdminCourseImagePanel from '@/bootcamp/components/admin/AdminCourseImagePanel';

type Course = {
  id: string;
  title: string;
  description: string | null;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  objectives: string[];
  tags: string[];
  estimatedDurationMinutes: number | null;
  order: number;
};

export default function AdminEditCoursePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const courseId = params.id;

  const [course, setCourse] = useState<Course | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [level, setLevel] = useState<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'>('BEGINNER');
  const [estimatedMinutes, setEstimatedMinutes] = useState('');
  const [objectiveDraft, setObjectiveDraft] = useState('');
  const [objectives, setObjectives] = useState<string[]>([]);
  const [tagDraft, setTagDraft] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [courseOrder, setCourseOrder] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    graphqlJson<{ course: Course | null }>(GQL_COURSE, { id: courseId })
      .then((data) => {
        if (cancelled) return;
        const c = data.course;
        setCourse(c);
        setTitle(c?.title ?? '');
        setDescription(c?.description ?? '');
        setLevel(c?.level ?? 'BEGINNER');
        setEstimatedMinutes(
          c?.estimatedDurationMinutes !== null && c?.estimatedDurationMinutes !== undefined
            ? String(c.estimatedDurationMinutes)
            : '',
        );
        setObjectives(Array.isArray(c?.objectives) ? c.objectives : []);
        setTags(Array.isArray(c?.tags) ? c.tags : []);
        setCourseOrder(typeof c?.order === 'number' ? String(c.order) : '0');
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
  }, [courseId]);

  const onSave = async () => {
    setError(null);
    setSaved(false);
    const t = title.trim();
    if (!t) {
      setError('Title is required.');
      return;
    }
    setSaving(true);
    try {
      await graphqlJson<{ updateCourse: unknown }>(GQL_UPDATE_COURSE, {
        id: courseId,
        title: t,
        description: description.trim() ? description.trim() : null,
        level,
        estimatedDurationMinutes: estimatedMinutes.trim() ? Number(estimatedMinutes) : null,
        objectives,
        tags,
        order: courseOrder.trim() ? Number(courseOrder) : 0,
      });
      setSaved(true);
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

  if (!course) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-2 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-zinc-600">Course not found.</p>
          <Link href="/bootcamp/admin/courses" className="mt-3 inline-block text-sm text-primary underline">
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
          ← Back to course
        </Link>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary/90">
          Edit course
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
          {course.title}
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Update metadata, image and presentation details.
        </p>

        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
        {saved ? <p className="mt-3 text-sm text-emerald-700">Saved.</p> : null}

        <div className="mt-6 space-y-5">
          <div className="rounded-2xl border border-zinc-200 bg-gradient-to-b from-zinc-50 to-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-600">
              Course image
            </p>
            <p className="mt-1 text-sm text-zinc-600">
              This image is shown to learners in the catalog and course header.
            </p>
            <div className="mt-3">
              <AdminCourseImagePanel
                courseId={courseId}
                required={!course}
                onUploaded={() => {
                  router.refresh();
                }}
              />
            </div>
          </div>

          <label className="block">
            <span className="text-sm font-medium text-zinc-800">Level (required)</span>
            <select
              value={level}
              onChange={(e) => {
                const v = e.target.value;
                setLevel(v === 'INTERMEDIATE' ? 'INTERMEDIATE' : v === 'ADVANCED' ? 'ADVANCED' : 'BEGINNER');
              }}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
            >
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-800">Title</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-800">Description</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-800">Estimated duration (minutes)</span>
            <input
              type="number"
              min={1}
              value={estimatedMinutes}
              onChange={(e) => setEstimatedMinutes(e.target.value)}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
              placeholder="e.g. 90"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-800">Sequential order</span>
            <p className="mt-0.5 text-xs text-zinc-500">
              Set to 0 for no access restriction. Set to 1, 2, 3… to require the previous course
              to be passed with ≥ 80% quiz average before this one unlocks.
            </p>
            <input
              type="number"
              min={0}
              step={1}
              value={courseOrder}
              onChange={(e) => setCourseOrder(e.target.value)}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
              placeholder="0"
            />
          </label>

          <div className="rounded-2xl border border-zinc-200 bg-gradient-to-b from-zinc-50 to-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-600">Objectives</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {objectives.length === 0 ? (
                <p className="text-sm text-zinc-500">No objectives yet.</p>
              ) : (
                objectives.map((o, idx) => (
                  <button
                    key={`${o}-${idx}`}
                    type="button"
                    onClick={() => setObjectives((prev) => prev.filter((_, i) => i !== idx))}
                    className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-sm text-zinc-800 shadow-sm transition hover:-translate-y-0.5 hover:bg-zinc-50"
                    title="Remove"
                  >
                    <span className="max-w-[420px] truncate">{o}</span>
                    <span aria-hidden className="text-zinc-400">
                      ×
                    </span>
                  </button>
                ))
              )}
            </div>
            <div className="mt-3 flex gap-2">
              <input
                value={objectiveDraft}
                onChange={(e) => setObjectiveDraft(e.target.value)}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
                placeholder="Add an objective…"
              />
              <button
                type="button"
                onClick={() => {
                  const v = objectiveDraft.trim();
                  if (!v) return;
                  setObjectives((prev) => [...prev, v]);
                  setObjectiveDraft('');
                }}
                className="inline-flex h-10 items-center justify-center rounded-md bg-white px-4 text-sm font-semibold text-zinc-950 shadow-sm ring-1 ring-zinc-200 transition hover:-translate-y-0.5 hover:bg-zinc-50 active:translate-y-0"
              >
                Add
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-gradient-to-b from-zinc-50 to-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-600">
              Tags (use `sujet:` prefix)
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Example: <code className="rounded bg-white px-1">sujet:marketing</code>
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {tags.length === 0 ? (
                <p className="text-sm text-zinc-500">No tags yet.</p>
              ) : (
                tags.map((t, idx) => (
                  <button
                    key={`${t}-${idx}`}
                    type="button"
                    onClick={() => setTags((prev) => prev.filter((_, i) => i !== idx))}
                    className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-sm text-zinc-800 shadow-sm transition hover:-translate-y-0.5 hover:bg-zinc-50"
                    title="Remove"
                  >
                    <span className="max-w-[420px] truncate">{t}</span>
                    <span aria-hidden className="text-zinc-400">
                      ×
                    </span>
                  </button>
                ))
              )}
            </div>
            <div className="mt-3 flex gap-2">
              <input
                value={tagDraft}
                onChange={(e) => setTagDraft(e.target.value)}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
                placeholder="e.g. sujet:marketing"
              />
              <button
                type="button"
                onClick={() => {
                  const v = tagDraft.trim();
                  if (!v) return;
                  setTags((prev) => [...prev, v]);
                  setTagDraft('');
                }}
                className="inline-flex h-10 items-center justify-center rounded-md bg-white px-4 text-sm font-semibold text-zinc-950 shadow-sm ring-1 ring-zinc-200 transition hover:-translate-y-0.5 hover:bg-zinc-50 active:translate-y-0"
              >
                Add
              </button>
            </div>
          </div>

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
              href="/bootcamp/admin/courses"
              className="text-sm text-zinc-600 underline decoration-zinc-300 underline-offset-2 hover:text-zinc-950"
            >
              Back to courses
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

