'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CatalogCourseCard } from '@/bootcamp/components/CatalogCourseCard';
import CircularProgress from '@/bootcamp/components/CircularProgress';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import {
  GQL_BOOKMARK_COURSE,
  GQL_CONTINUE_LEARNING,
  GQL_COURSE_IMAGE_URL,
  GQL_COURSES,
  GQL_MY_COURSE_BOOKMARKS,
  GQL_MY_DASHBOARD,
  GQL_MY_RECOMMENDATIONS,
  GQL_UNBOOKMARK_COURSE,
} from '@/bootcamp/lib/graphql-operations';
import type { Course } from '@/bootcamp/types/course';

type DashboardCourseCard = {
  courseId: string;
  title: string;
  imageUrl: string | null;
  percentComplete: number;
};

type MeDashboardResponse = {
  inProgressCourses: DashboardCourseCard[];
  completedCourses: DashboardCourseCard[];
  savedCourses: DashboardCourseCard[];
};

type RecommendedCourseCard = {
  courseId: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  reason: string;
};

type MeRecommendationsResponse = {
  recommendedCourses: RecommendedCourseCard[];
};

type MeCourseBookmarksResponse = {
  courseIds: string[];
};

function scrollToId(id: string) {
  const el = document.getElementById(id);
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function CoursesPage() {
  const router = useRouter();

  const [catalog, setCatalog] = useState<Course[]>([]);
  const [dashboard, setDashboard] = useState<MeDashboardResponse | null>(null);
  const [recommendations, setRecommendations] = useState<MeRecommendationsResponse | null>(null);
  const [bookmarkedCourseIds, setBookmarkedCourseIds] = useState<Set<string>>(new Set());
  const [bookmarkBusyIds, setBookmarkBusyIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [q, setQ] = useState('');
  const [subject, setSubject] = useState<string>('');
  const [newOnly, setNewOnly] = useState(false);
  const [sort, setSort] = useState<'newest' | 'az' | 'level'>('newest');

  const loadAll = async (signal?: AbortSignal, catalogOnly?: boolean) => {
    setLoading(true);
    setError(null);
    const coursesPromise = graphqlJson<{ courses: Course[] }>(
      GQL_COURSES,
      {
        q: q.trim() || undefined,
        subject: subject || undefined,
        newOnly: newOnly ? 'true' : undefined,
        sort,
      },
      { cache: 'no-store', signal },
    ).then((d) => d.courses);

    if (catalogOnly) {
      const courses = await coursesPromise;
      setCatalog(courses);
      setLoading(false);
      return;
    }

    const [courses, dash, rec, marks] = await Promise.all([
      coursesPromise,
      graphqlJson<{ myDashboard: MeDashboardResponse }>(GQL_MY_DASHBOARD, {}, { signal })
        .then((d) => d.myDashboard)
        .catch(() => null),
      graphqlJson<{ myRecommendations: MeRecommendationsResponse }>(
        GQL_MY_RECOMMENDATIONS,
        {},
        { signal },
      )
        .then((d) => d.myRecommendations)
        .catch(() => null),
      graphqlJson<{ myCourseBookmarks: MeCourseBookmarksResponse }>(
        GQL_MY_COURSE_BOOKMARKS,
        {},
        { signal },
      )
        .then((d) => d.myCourseBookmarks)
        .catch(() => null),
    ]);
    setCatalog(courses);
    setDashboard(dash);
    setRecommendations(rec);
    setBookmarkedCourseIds(new Set(marks?.courseIds ?? []));
    setLoading(false);
  };

  useEffect(() => {
    const ctrl = new AbortController();
    loadAll(ctrl.signal).catch((e) => {
      if (ctrl.signal.aborted) return;
      setError(e instanceof Error ? e.message : 'Something went wrong');
      setLoading(false);
    });
    return () => ctrl.abort();
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    const id = window.setTimeout(() => {
      loadAll(ctrl.signal, true).catch((e) => {
        if (ctrl.signal.aborted) return;
        setError(e instanceof Error ? e.message : 'Something went wrong');
        setLoading(false);
      });
    }, 250);
    return () => {
      window.clearTimeout(id);
      ctrl.abort();
    };
  }, [q, subject, newOnly, sort]);

  const subjects = useMemo(() => {
    const s = new Set<string>();
    for (const c of catalog) {
      for (const t of c.tags ?? []) {
        if (t.startsWith('sujet:')) s.add(t.replace(/^sujet:/, ''));
      }
    }
    return Array.from(s).sort((a, b) => a.localeCompare(b));
  }, [catalog]);

  const filterActive = !!(q.trim() || subject || newOnly || sort !== 'newest');

  const toggleBookmark = async (courseId: string) => {
    if (!dashboard) {
      router.push('/bootcamp/login?next=%2Fbootcamp%2Fcourses');
      return;
    }

    if (bookmarkBusyIds.has(courseId)) return;
    setBookmarkBusyIds((prev) => new Set([...prev, courseId]));

    const was = bookmarkedCourseIds.has(courseId);
    setBookmarkedCourseIds((prev) => {
      const next = new Set(prev);
      if (was) next.delete(courseId);
      else next.add(courseId);
      return next;
    });

    try {
      if (was) {
        await graphqlJson(GQL_UNBOOKMARK_COURSE, { courseId });
      } else {
        await graphqlJson(GQL_BOOKMARK_COURSE, { courseId });
      }
      const dash = await graphqlJson<{ myDashboard: MeDashboardResponse }>(
        GQL_MY_DASHBOARD,
        {},
      )
        .then((d) => d.myDashboard)
        .catch(() => null);
      setDashboard(dash);
    } catch {
      setBookmarkedCourseIds((prev) => {
        const next = new Set(prev);
        if (was) next.add(courseId);
        else next.delete(courseId);
        return next;
      });
    } finally {
      setBookmarkBusyIds((prev) => {
        const next = new Set(prev);
        next.delete(courseId);
        return next;
      });
    }
  };

  const CourseRow = ({
    c,
    mode,
  }: {
    c: DashboardCourseCard;
    mode: 'continue' | 'review';
  }) => {
    const [rowImgUrl, setRowImgUrl] = useState<string | null>(null);

    useEffect(() => {
      let cancelled = false;
      setRowImgUrl(null);
      graphqlJson<{ courseImageUrl: { url?: string | null } }>(GQL_COURSE_IMAGE_URL, {
        courseId: c.courseId,
      })
        .then((data) => {
          if (!cancelled) setRowImgUrl(data.courseImageUrl?.url ?? null);
        })
        .catch(() => {
          if (!cancelled) setRowImgUrl(null);
        });
      return () => {
        cancelled = true;
      };
    }, [c.courseId]);

    return (
      <div className="flex flex-col gap-3 rounded-lg border border-zinc-200/70 bg-white/90 p-3 shadow-sm transition hover:border-zinc-300 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div className="h-12 w-16 shrink-0 overflow-hidden rounded-md border border-zinc-200/80 bg-zinc-100">
            {rowImgUrl ? (
              <img src={rowImgUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full bg-[radial-gradient(200px_circle_at_30%_25%,rgba(72,211,152,0.2),transparent_58%)]" />
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold tracking-tight text-zinc-900">{c.title}</p>
            <p className="mt-0.5 text-[10px] text-zinc-500">Progress</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <CircularProgress percent={c.percentComplete} label="Progression" size={40} stroke={4} />
          {mode === 'continue' ? (
            <button
              type="button"
              onClick={() => {
                void graphqlJson<{ continueLearning: { lessonId?: string | null } }>(
                  GQL_CONTINUE_LEARNING,
                  { courseId: c.courseId },
                )
                  .then((data) => {
                    const lid = data.continueLearning?.lessonId;
                    if (!lid) {
                      router.push(`/bootcamp/courses/${c.courseId}`);
                      return;
                    }
                    router.push(`/bootcamp/courses/${c.courseId}?lessonId=${lid}`);
                  })
                  .catch(() => {});
              }}
              className="inline-flex h-8 items-center justify-center rounded-md bg-primary px-3 text-[11px] font-semibold text-zinc-950 ring-1 ring-primary/20 transition hover:brightness-[0.98]"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              onClick={() => router.push(`/bootcamp/courses/${c.courseId}`)}
              className="inline-flex h-8 items-center justify-center rounded-md border border-zinc-200/90 bg-white px-3 text-[11px] font-semibold text-zinc-800 transition hover:bg-zinc-50"
            >
              Review
            </button>
          )}
        </div>
      </div>
    );
  };

  const dashVisible = !!dashboard;
  const hasRec = !!(recommendations?.recommendedCourses?.length);
  const inProgressCount = dashboard?.inProgressCourses.length ?? 0;
  const completedCount = dashboard?.completedCourses.length ?? 0;
  const savedCount = dashboard?.savedCourses.length ?? 0;

  return (
    <div className="relative mx-auto w-full max-w-5xl px-4 py-3 sm:px-5 sm:py-5 lg:px-6">
      <div className="pointer-events-none absolute inset-x-0 -top-8 h-48 overflow-hidden opacity-90">
        <div className="absolute left-1/2 top-0 h-48 w-[min(720px,100vw)] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(16,185,129,0.1),transparent_72%)]" />
      </div>

      <header className="relative mb-5 rounded-lg border border-zinc-200/70 bg-white/80 px-3 py-3 shadow-sm sm:px-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-primary/85">
              {dashVisible ? 'My space' : 'Catalog'}
            </p>
            <h1 className="mt-0.5 text-lg font-semibold tracking-tight text-zinc-950">
              Courses
            </h1>
            <p className="mt-1 max-w-xl text-[11px] leading-relaxed text-zinc-600">
              Compact paths: filters below, light cards, save control at the top right of each card.
            </p>
          </div>
        </div>
        {dashVisible ? (
          <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-zinc-100 pt-2.5">
            {hasRec ? (
              <button
                type="button"
                onClick={() => scrollToId('for-you')}
                className="rounded-md border border-zinc-200/80 bg-zinc-50/80 px-2 py-1 text-[10px] font-medium text-zinc-800 transition hover:border-primary/35 hover:bg-primary/5"
              >
                For you
              </button>
            ) : null}
            {inProgressCount > 0 ? (
              <button
                type="button"
                onClick={() => scrollToId('in-progress')}
                className="rounded-md border border-zinc-200/80 bg-zinc-50/80 px-2 py-1 text-[10px] font-medium text-zinc-800 transition hover:border-primary/35"
              >
                In progress ({inProgressCount})
              </button>
            ) : null}
            {completedCount > 0 ? (
              <button
                type="button"
                onClick={() => scrollToId('completed')}
                className="rounded-md border border-zinc-200/80 bg-zinc-50/80 px-2 py-1 text-[10px] font-medium text-zinc-800 transition hover:border-primary/35"
              >
                Completed ({completedCount})
              </button>
            ) : null}
            {savedCount > 0 ? (
              <button
                type="button"
                onClick={() => scrollToId('saved')}
                className="rounded-md border border-zinc-200/80 bg-zinc-50/80 px-2 py-1 text-[10px] font-medium text-zinc-800 transition hover:border-primary/35"
              >
                Saved ({savedCount})
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => scrollToId('catalog')}
              className="rounded-md border border-primary/30 bg-primary/10 px-2 py-1 text-[10px] font-semibold text-zinc-900"
            >
              Catalog
            </button>
          </div>
        ) : null}
      </header>

      {loading ? (
        <div className="space-y-4">
          <div className="h-6 w-36 animate-pulse rounded bg-zinc-100" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-52 animate-pulse rounded border border-zinc-100 bg-zinc-50" />
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="rounded-lg border border-red-200/80 bg-red-50/80 px-3 py-2 text-xs text-red-800">
          {error}
        </div>
      ) : (
        <div className="relative flex flex-col space-y-7">
          {dashboard ? (
            <div className="order-2 mt-4">
            <>
              {hasRec ? (
                <section id="for-you" className="scroll-mt-20">
                  <div className="mb-2 border-b border-zinc-200/60 pb-2">
                    <h2 className="text-sm font-semibold text-zinc-900">For you</h2>
                    <p className="text-[10px] text-zinc-500">Based on courses you have finished.</p>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {recommendations!.recommendedCourses.slice(0, 3).map((c) => (
                      <button
                        key={c.courseId}
                        type="button"
                        onClick={() => router.push(`/bootcamp/courses/${c.courseId}`)}
                        className="group rounded-md border border-zinc-200/70 bg-white/90 p-2.5 text-left shadow-sm transition hover:border-primary/35"
                      >
                        <span className="inline-flex rounded bg-primary/10 px-1.5 py-px text-[9px] font-semibold uppercase tracking-wide text-emerald-900">
                          {c.reason}
                        </span>
                        <p className="mt-1.5 text-[12px] font-semibold text-zinc-950">{c.title}</p>
                        <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-zinc-600">
                          {c.description ?? '—'}
                        </p>
                        <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-medium text-primary">
                          Explore
                          <span className="transition-transform group-hover:translate-x-0.5" aria-hidden>
                            →
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              ) : null}

              <section id="in-progress" className="scroll-mt-20">
                <div className="mb-2 border-b border-zinc-200/60 pb-2">
                  <h2 className="text-sm font-semibold text-zinc-900">In progress</h2>
                  <p className="text-[10px] text-zinc-500">Pick up where you left off.</p>
                </div>
                {dashboard.inProgressCourses.length === 0 ? (
                  <div className="rounded-md border border-dashed border-zinc-200/80 bg-zinc-50/50 px-3 py-4 text-center text-[11px] text-zinc-600">
                    Nothing in progress — browse the catalog.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {dashboard.inProgressCourses.map((c) => (
                      <CourseRow key={c.courseId} c={c} mode="continue" />
                    ))}
                  </div>
                )}
              </section>

              <section id="completed" className="scroll-mt-20">
                <div className="mb-2 border-b border-zinc-200/60 pb-2">
                  <h2 className="text-sm font-semibold text-zinc-900">Completed</h2>
                  <p className="text-[10px] text-zinc-500">Review anytime.</p>
                </div>
                {dashboard.completedCourses.length === 0 ? (
                  <div className="rounded-md border border-dashed border-zinc-200/80 bg-zinc-50/50 px-3 py-4 text-center text-[11px] text-zinc-600">
                    No completed courses yet.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {dashboard.completedCourses.map((c) => (
                      <CourseRow key={c.courseId} c={c} mode="review" />
                    ))}
                  </div>
                )}
              </section>

              <section id="saved" className="scroll-mt-20">
                <div className="mb-2 border-b border-zinc-200/60 pb-2">
                  <h2 className="text-sm font-semibold text-zinc-900">Saved</h2>
                  <p className="text-[10px] text-zinc-500">Star at the top right of cards.</p>
                </div>
                {dashboard.savedCourses.length === 0 ? (
                  <div className="rounded-md border border-dashed border-zinc-200/80 bg-zinc-50/50 px-3 py-4 text-center text-[11px] text-zinc-600">
                    No saved courses.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {dashboard.savedCourses.map((c) => (
                      <CourseRow key={c.courseId} c={c} mode="continue" />
                    ))}
                  </div>
                )}
              </section>
            </>
            </div>
          ) : null}

          <section id="catalog" className="scroll-mt-20 order-1">
            <div className="mb-2 flex flex-wrap items-end justify-between gap-2 border-b border-zinc-200/60 pb-2">
              <div>
                <h2 className="text-sm font-semibold text-zinc-900">Catalog</h2>
                <p className="text-[10px] text-zinc-500">
                  {catalog.length} result{catalog.length === 1 ? '' : 's'}
                  {filterActive ? ' · filters on' : ''}
                </p>
              </div>
            </div>

            <div className="rounded-md border border-zinc-200/70 bg-white/85 p-2.5 shadow-sm sm:p-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-end">
                <label className="min-w-0 flex-1 sm:min-w-[200px]">
                  <span className="text-[9px] font-semibold uppercase tracking-wide text-zinc-500">
                    Search
                  </span>
                  <div className="relative mt-0.5">
                    <span
                      className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-zinc-400"
                      aria-hidden
                    >
                      <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.1 5.1a7.5 7.5 0 0 0 10.607 10.607Z"
                        />
                      </svg>
                    </span>
                    <input
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      className="w-full rounded border border-zinc-200/90 bg-zinc-50/60 py-1.5 pl-7 pr-2 text-[11px] text-zinc-950 outline-none placeholder:text-zinc-400 focus:border-primary/45 focus:bg-white focus:ring-2 focus:ring-primary/10"
                      placeholder="Keyword…"
                      autoComplete="off"
                    />
                  </div>
                </label>
                <label className="w-full sm:w-[140px]">
                  <span className="text-[9px] font-semibold uppercase tracking-wide text-zinc-500">
                    Topic
                  </span>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="mt-0.5 w-full cursor-pointer rounded border border-zinc-200/90 bg-white px-2 py-1.5 text-[11px] text-zinc-950 shadow-sm outline-none focus:border-primary/45 focus:ring-2 focus:ring-primary/10"
                  >
                    <option value="">Tous</option>
                    {subjects.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="w-full sm:w-[130px]">
                  <span className="text-[9px] font-semibold uppercase tracking-wide text-zinc-500">
                    Sort
                  </span>
                  <select
                    value={sort}
                    onChange={(e) => {
                      const v = e.target.value;
                      setSort(v === 'az' ? 'az' : v === 'level' ? 'level' : 'newest');
                    }}
                    className="mt-0.5 w-full cursor-pointer rounded border border-zinc-200/90 bg-white px-2 py-1.5 text-[11px] text-zinc-950 shadow-sm outline-none focus:border-primary/45 focus:ring-2 focus:ring-primary/10"
                  >
                    <option value="newest">Newest</option>
                    <option value="az">A → Z</option>
                    <option value="level">Level</option>
                  </select>
                </label>
                <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-[10px] text-zinc-600">
                    <input
                      type="checkbox"
                      checked={newOnly}
                      onChange={(e) => setNewOnly(e.target.checked)}
                      className="h-3 w-3 rounded border-zinc-300 text-primary accent-primary"
                    />
                    14 d.
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setQ('');
                      setSubject('');
                      setNewOnly(false);
                      setSort('newest');
                    }}
                    className="text-[10px] font-medium text-primary underline decoration-primary/30 underline-offset-2"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>

            {catalog.length === 0 ? (
              <div className="mt-4 rounded-md border border-dashed border-zinc-200/80 bg-zinc-50/60 px-3 py-6 text-center">
                <p className="text-[11px] font-medium text-zinc-800">No results.</p>
                <p className="mt-1 text-[10px] text-zinc-600">Broaden your search or reset filters.</p>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {catalog.map((course) => (
                  <CatalogCourseCard
                    key={course.id}
                    course={course}
                    bookmarkSlot={
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          void toggleBookmark(course.id);
                        }}
                        disabled={bookmarkBusyIds.has(course.id)}
                        aria-pressed={bookmarkedCourseIds.has(course.id)}
                        aria-label={
                          bookmarkedCourseIds.has(course.id)
                            ? 'Remove from saved'
                            : 'Save course'
                        }
                        className={[
                          'flex h-7 w-7 items-center justify-center rounded-full border text-[11px] leading-none shadow-sm transition',
                          bookmarkedCourseIds.has(course.id)
                            ? 'border-emerald-600/40 bg-emerald-600 text-white hover:bg-emerald-700'
                            : 'border-white/70 bg-white/90 text-zinc-500 hover:bg-white hover:text-amber-500',
                          'disabled:cursor-not-allowed disabled:opacity-50',
                        ].join(' ')}
                      >
                        <span aria-hidden>★</span>
                      </button>
                    }
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
