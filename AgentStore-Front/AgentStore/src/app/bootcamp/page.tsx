'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AdminEmptyCatalogHint } from '@/bootcamp/components/AdminEmptyCatalogHint';
import { CatalogCourseCard } from '@/bootcamp/components/CatalogCourseCard';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import { GQL_COURSES } from '@/bootcamp/lib/graphql-operations';
import type { Course } from '@/bootcamp/types/course';

function FeatureTile({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex gap-4 rounded-xl border border-zinc-200/80 bg-white/70 p-4 shadow-sm backdrop-blur-sm transition hover:border-primary/35 hover:shadow-md hover:shadow-primary/5">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary">{icon}</div>
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-zinc-950">{title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-zinc-600 sm:text-sm">{description}</p>
      </div>
    </div>
  );
}

export default function Home() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    graphqlJson<{ courses: Course[] }>(GQL_COURSES, {}, { cache: 'no-store' })
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data.courses) ? data.courses : [];
        setCourses(list);
      })
      .catch(() => {
        if (cancelled) return;
        setCourses([]);
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const firstCourseId = courses[0]?.id;

  return (
    <div className="relative mx-auto w-full max-w-6xl px-4 py-2 sm:px-6 sm:py-6 lg:px-8">
      <div className="pointer-events-none absolute inset-x-0 -top-10 h-72 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-72 w-[920px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(16,185,129,0.18),transparent_72%)]" />
        <div className="absolute -left-32 top-14 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.14),transparent_70%)] blur-2xl" />
        <div className="absolute -right-32 top-20 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.12),transparent_70%)] blur-2xl" />
      </div>

      <section className="relative mb-10 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-emerald-400/90 via-sky-500/80 to-violet-500/75" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_circle_at_18%_12%,rgba(72,211,152,0.22),transparent_58%),radial-gradient(820px_circle_at_88%_28%,rgba(59,130,246,0.11),transparent_55%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

        <div className="relative p-6 sm:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                  <p className="text-xs font-medium uppercase tracking-wide text-zinc-800">
                    AI Engineering Bootcamp
                  </p>
                </div>
                <span className="hidden rounded-full border border-zinc-200 bg-white/90 px-3 py-1 text-xs font-medium text-zinc-600 sm:inline-flex">
                  Learner space
                </span>
              </div>

              <h1 className="mt-5 max-w-3xl text-3xl font-semibold tracking-tight text-zinc-950 sm:text-5xl">
                Welcome — build real Agentic AI skills,
                <br className="hidden sm:block" />
                <span className="text-zinc-700"> one lesson at a time.</span>
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
                Open a course, pick up where you left off, and lock in what you learn with quizzes.
                Your progress stays synced across sessions.
              </p>

              <div className="mt-4 flex flex-wrap gap-2 text-xs text-zinc-600">
                <span className="rounded-full border border-zinc-200 bg-white/90 px-3 py-1 font-medium backdrop-blur-sm">
                  Video lessons
                </span>
                <span className="rounded-full border border-zinc-200 bg-white/90 px-3 py-1 font-medium backdrop-blur-sm">
                  Progress tracking
                </span>
                <span className="rounded-full border border-zinc-200 bg-white/90 px-3 py-1 font-medium backdrop-blur-sm">
                  Quizzes
                </span>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href={firstCourseId ? `/bootcamp/courses/${firstCourseId}` : '/bootcamp/courses'}
                  className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-zinc-950 shadow-sm ring-1 ring-primary/20 transition hover:-translate-y-0.5 hover:brightness-95 active:translate-y-0"
                >
                  {firstCourseId ? 'Continue / start' : 'Open catalog'}
                </Link>
                <Link
                  href="/bootcamp/courses"
                  className="inline-flex h-11 items-center justify-center rounded-md border border-zinc-200 bg-white/90 px-5 text-sm font-semibold text-zinc-950 shadow-sm backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-zinc-50 active:translate-y-0"
                >
                  Browse all courses
                </Link>
              </div>
            </div>

            <div className="w-full shrink-0 rounded-xl border border-zinc-200/90 bg-white/60 p-4 shadow-sm backdrop-blur-md sm:p-5 lg:mt-2 lg:max-w-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary/90">At a glance</p>
              <ul className="mt-3 space-y-3 text-sm text-zinc-700">
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  <span>
                    <strong className="font-semibold text-zinc-900">
                      {loading ? '…' : courses.length}
                    </strong>{' '}
                    course{!loading && courses.length === 1 ? '' : 's'} in the catalog
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500/80" />
                  <span>Self-paced — resume any lesson from your course page.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500/70" />
                  <span>Quizzes help you validate mastery before moving on.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="how-it-works-heading" className="mb-10">
        <h2 id="how-it-works-heading" className="sr-only">
          How learning works
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <FeatureTile
            title="Choose your path"
            description="Browse the catalog and open the course that matches your goals."
            icon={
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
              </svg>
            }
          />
          <FeatureTile
            title="Learn in flow"
            description="Watch lessons in order and see your progress update as you go."
            icon={
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" />
              </svg>
            }
          />
          <FeatureTile
            title="Check understanding"
            description="Take quizzes to recap and make sure concepts stick."
            icon={
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
            }
          />
        </div>
      </section>

      <section aria-labelledby="catalog-heading" className="relative">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/90 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary/90">Catalog</p>
            <h2 id="catalog-heading" className="mt-1 text-xl font-semibold text-zinc-950 sm:text-2xl">
              Courses for you
            </h2>
            <p className="mt-1 max-w-xl text-sm text-zinc-600">
              Everything available to learners is listed below. Admin-added courses appear here automatically.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-800 shadow-sm">
              {courses.length} course{courses.length === 1 ? '' : 's'}
            </span>
            <Link
              href="/bootcamp/courses"
              className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              View full catalog →
            </Link>
          </div>
        </div>

        {!loading && courses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50/80 p-8 text-center shadow-inner sm:p-10">
            <p className="text-base font-medium text-zinc-900">No courses published yet</p>
            <p className="mt-2 text-sm text-zinc-600">
              When your team adds content, it will show up here for learners to start.
            </p>
            <div className="mt-6 flex justify-center">
              <AdminEmptyCatalogHint />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 pb-8 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <CatalogCourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
