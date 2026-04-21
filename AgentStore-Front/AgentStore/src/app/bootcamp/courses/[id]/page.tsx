/* eslint-disable react-hooks/rules-of-hooks */
'use client';

import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState, useTransition } from 'react';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import {
  GQL_CONTINUE_LEARNING,
  GQL_COURSE,
  GQL_COURSE_ACCESS_STATUS,
  GQL_COURSE_CERT,
  GQL_COURSE_CERT_LINK,
  GQL_COURSE_IMAGE_URL,
  GQL_COURSE_MODULES,
  GQL_COURSE_PROGRESS,
  GQL_LESSON,
} from '@/bootcamp/lib/graphql-operations';
import { CourseProgressOverview } from '@/bootcamp/components/CourseProgressOverview';
import LessonContent, { type LessonContentData } from '@/bootcamp/components/LessonContent';
import {
  buildCourseLessonUrl,
  buildLessonPageUrl,
  getLessonSegmentItems,
  normalizeLessonFocus,
} from '@/bootcamp/lib/lesson-segments';
import type { Course } from '@/bootcamp/types/course';
import type { CourseProgressSummary } from '@/bootcamp/types/course-progress';

type CourseAccessStatus = {
  isLocked: boolean;
  requiredScore: number;
  blockedByCourseId: string | null;
  blockedByCourseTitle: string | null;
  currentAvgScore: number | null;
};

type LessonProgress = {
  progressPercent: number;
  isCompleted: boolean;
  completedAt: string | null;
  lastPosition: number;
};

type Lesson = {
  id: string;
  title: string;
  videoPlaybackId?: string | null;
  youtubeVideoId?: string | null;
  videoCompletionAtSeconds?: number | null;
  /** Present when logged in (batched from API); null for guests. */
  progress: LessonProgress | null;
};

type Module = {
  id: string;
  title: string;
  order: number;
  lessons: Lesson[];
};

function getOrderedLessonIds(modules: Module[]): string[] {
  return modules
    .slice()
    .sort((a, b) => a.order - b.order)
    // lessons are already ordered by the backend (createdAt asc)
    .flatMap((m) => m.lessons)
    .map((l) => l.id);
}

function getNextLessonId(modules: Module[], currentLessonId: string): string | null {
  const flat = getOrderedLessonIds(modules);
  const idx = flat.indexOf(currentLessonId);
  if (idx < 0) return null;
  return flat[idx + 1] ?? null;
}

function getPrevLessonId(modules: Module[], currentLessonId: string): string | null {
  const flat = getOrderedLessonIds(modules);
  const idx = flat.indexOf(currentLessonId);
  if (idx < 0) return null;
  return flat[idx - 1] ?? null;
}

function normalizeBootcampVerificationUrl(rawUrl: string): string {
  if (!rawUrl) return rawUrl;
  if (rawUrl.startsWith('/bootcamp/certificates/verify/')) return rawUrl;
  if (rawUrl.startsWith('/certificates/verify/')) return `/bootcamp${rawUrl}`;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.pathname.startsWith('/bootcamp/certificates/verify/')) {
      return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    }
    if (parsed.pathname.startsWith('/certificates/verify/')) {
      return `/bootcamp${parsed.pathname}${parsed.search}${parsed.hash}`;
    }
  } catch {
    // Keep original URL when it's not parseable.
  }
  return rawUrl;
}

export default function CourseDetailPage() {
  const params = useParams<{ id: string }>();
  const courseId = params.id;
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const activeLessonId = searchParams.get('lessonId') ?? null;
  const partQs = searchParams.get('part');
  const pdfDocQs = searchParams.get('pdfDoc');

  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [accessStatus, setAccessStatus] = useState<CourseAccessStatus | null>(null);

  const [selectedLesson, setSelectedLesson] = useState<LessonContentData | null>(null);
  const [lessonLoadError, setLessonLoadError] = useState<string | null>(null);
  const [lessonLoading, setLessonLoading] = useState(false);

  const [courseProgress, setCourseProgress] = useState<CourseProgressSummary | null>(null);
  const [courseProgressLoading, setCourseProgressLoading] = useState(false);
  const [continuing, setContinuing] = useState(false);
  const [courseImageUrl, setCourseImageUrl] = useState<string | null>(null);
  const [certificateVerificationUrl, setCertificateVerificationUrl] = useState<string | null>(null);
  const [certificateIssuedAt, setCertificateIssuedAt] = useState<string | null>(null);
  const [certificateLinkLoading, setCertificateLinkLoading] = useState(false);
  const [certificateDownloadBusy, setCertificateDownloadBusy] = useState(false);
  const [certificateError, setCertificateError] = useState<string | null>(null);
  const [isNewCourse, setIsNewCourse] = useState(false);

  // Load course + modules once (parallel).
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setCourse(null);
    setModules([]);

    Promise.all([
      graphqlJson<{ course: Course | null }>(GQL_COURSE, { id: courseId }),
      graphqlJson<{ courseModules: Module[] }>(GQL_COURSE_MODULES, { courseId }),
    ])
      .then(async ([cData, mData]) => {
        if (cancelled) return;
        const c = cData.course;
        if (!c) {
          setCourse(null);
          setModules([]);
          return;
        }
        const m = mData.courseModules;
        setCourse(c);
        setModules(m);
        const createdAtMs = Date.parse(c.createdAt);
        const sinceMs = Date.now() - 14 * 24 * 60 * 60 * 1000;
        setIsNewCourse(Number.isFinite(createdAtMs) && createdAtMs >= sinceMs);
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

  useEffect(() => {
    let cancelled = false;
    setCourseImageUrl(null);
    graphqlJson<{ courseImageUrl: { url?: string | null } }>(GQL_COURSE_IMAGE_URL, {
      courseId,
    })
      .then((data) => {
        if (!cancelled) setCourseImageUrl(data.courseImageUrl?.url ?? null);
      })
      .catch(() => {
        if (!cancelled) setCourseImageUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [courseId]);

  useEffect(() => {
    let cancelled = false;
    setAccessStatus(null);
    graphqlJson<{ courseAccessStatus: CourseAccessStatus }>(GQL_COURSE_ACCESS_STATUS, {
      courseId,
    })
      .then((data) => {
        if (!cancelled) setAccessStatus(data.courseAccessStatus ?? null);
      })
      .catch(() => {
        if (!cancelled) setAccessStatus(null);
      });
    return () => {
      cancelled = true;
    };
  }, [courseId]);

  // Aggregated completion (module + course); refresh when the active lesson changes so video/quiz updates show up.
  useEffect(() => {
    let cancelled = false;
    setCourseProgressLoading(true);
    setCourseProgress(null);
    graphqlJson<{ courseProgress: CourseProgressSummary }>(GQL_COURSE_PROGRESS, {
      courseId,
    })
      .then((data) => {
        if (!cancelled) setCourseProgress(data.courseProgress);
      })
      .catch(() => {
        if (!cancelled) setCourseProgress(null);
      })
      .finally(() => {
        if (!cancelled) setCourseProgressLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [courseId, activeLessonId]);

  const courseFullyDone =
    !!courseProgress &&
    (courseProgress.courseCompleted ||
      (courseProgress.totalLessons > 0 &&
        courseProgress.completedLessons >= courseProgress.totalLessons));

  const totalLessonsCount = useMemo(
    () => modules.reduce((n, m) => n + m.lessons.length, 0),
    [modules],
  );

  useEffect(() => {
    if (!courseFullyDone) {
      setCertificateVerificationUrl(null);
      setCertificateIssuedAt(null);
      setCertificateLinkLoading(false);
      setCertificateError(null);
      return;
    }
    let cancelled = false;
    setCertificateLinkLoading(true);
    setCertificateError(null);
    graphqlJson<{
      courseCertificateLink: { verificationUrl: string; issuedAt: string };
    }>(GQL_COURSE_CERT_LINK, { courseId })
      .then((data) => {
        if (!cancelled && data.courseCertificateLink) {
          setCertificateVerificationUrl(
            normalizeBootcampVerificationUrl(data.courseCertificateLink.verificationUrl),
          );
          setCertificateIssuedAt(data.courseCertificateLink.issuedAt);
        }
      })
      .catch((e) => {
        if (!cancelled)
          setCertificateError(e instanceof Error ? e.message : 'Certificate link failed');
      })
      .finally(() => {
        if (!cancelled) setCertificateLinkLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [courseId, courseFullyDone]);

  // Quiz (or other) completion: refresh sidebar + overview without changing lesson.
  useEffect(() => {
    const reload = () => {
      void graphqlJson<{ courseModules: Module[] }>(GQL_COURSE_MODULES, { courseId })
        .then((d) => {
          if (Array.isArray(d.courseModules)) setModules(d.courseModules);
        })
        .catch(() => {});

      void graphqlJson<{ courseProgress: CourseProgressSummary }>(GQL_COURSE_PROGRESS, {
        courseId,
      })
        .then((d) => {
          if (d.courseProgress) setCourseProgress(d.courseProgress);
        })
        .catch(() => {});
    };

    const onTp: EventListener = () => reload();
    window.addEventListener('tp-lesson-progress', onTp);
    return () => window.removeEventListener('tp-lesson-progress', onTp);
  }, [courseId]);

  // Load selected lesson on-demand (only when lessonId changes).
  useEffect(() => {
    let cancelled = false;
    setSelectedLesson(null);
    setLessonLoadError(null);

    if (!activeLessonId) return;
    setLessonLoading(true);

    graphqlJson<{ lesson: LessonContentData | null }>(GQL_LESSON, { id: activeLessonId })
      .then((data) => data.lesson)
      .then((lesson) => {
        if (cancelled) return;
        if (!lesson) {
          setLessonLoadError('Lesson not found.');
          return;
        }
        if (lesson.module?.courseId !== courseId) {
          setLessonLoadError('This lesson does not belong to this course.');
          return;
        }
        setSelectedLesson(lesson);
      })
      .catch((e) => {
        if (cancelled) return;
        setLessonLoadError(e instanceof Error ? e.message : 'Something went wrong');
      })
      .finally(() => {
        if (cancelled) return;
        setLessonLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeLessonId, courseId]);

  const nextLessonId =
    selectedLesson && activeLessonId ? getNextLessonId(modules, activeLessonId) : null;
  const prevLessonId =
    selectedLesson && activeLessonId ? getPrevLessonId(modules, activeLessonId) : null;
  const nextHref = nextLessonId ? `/bootcamp/courses/${courseId}?lessonId=${nextLessonId}` : null;
  const prevHref = prevLessonId ? `/bootcamp/courses/${courseId}?lessonId=${prevLessonId}` : null;

  const lessonFocus = useMemo(() => {
    if (!selectedLesson || !activeLessonId || selectedLesson.id !== activeLessonId) {
      return null;
    }
    return normalizeLessonFocus(selectedLesson, partQs, pdfDocQs);
  }, [selectedLesson, activeLessonId, partQs, pdfDocQs]);

  useEffect(() => {
    if (!lessonFocus || !activeLessonId || !selectedLesson || selectedLesson.id !== activeLessonId) {
      return;
    }
    const urlOk =
      partQs === lessonFocus.segment &&
      (lessonFocus.segment !== 'pdf' || pdfDocQs === lessonFocus.pdfDocId);
    if (urlOk) return;
    startTransition(() => {
      router.replace(
        buildCourseLessonUrl(
          courseId,
          activeLessonId,
          lessonFocus.segment,
          lessonFocus.pdfDocId,
        ),
        { scroll: false },
      );
    });
  }, [
    lessonFocus,
    activeLessonId,
    courseId,
    selectedLesson,
    partQs,
    pdfDocQs,
    router,
  ]);

  return (
    <div className="relative mx-auto w-full max-w-6xl px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
      <div className="pointer-events-none absolute inset-x-0 -top-12 h-72 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-72 w-[min(1100px,100vw)] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(16,185,129,0.14),transparent_72%)]" />
        <div className="absolute -left-28 top-10 h-60 w-60 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.11),transparent_70%)] blur-2xl" />
        <div className="absolute -right-28 top-16 h-60 w-60 rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.1),transparent_70%)] blur-2xl" />
      </div>

      <div className="relative mb-7 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/bootcamp/courses"
          className="group inline-flex items-center gap-2 rounded-full border border-zinc-200/90 bg-white/80 px-3 py-1.5 text-sm font-medium text-zinc-700 shadow-sm backdrop-blur-sm transition hover:border-primary/35 hover:bg-white hover:text-zinc-950"
        >
          <span className="text-zinc-400 transition group-hover:-translate-x-0.5" aria-hidden>
            ←
          </span>
          All courses
        </Link>
        <button
          type="button"
          disabled={continuing || loading}
          onClick={() => {
            setContinuing(true);
            void graphqlJson<{ continueLearning: { lessonId: string | null } }>(
              GQL_CONTINUE_LEARNING,
              { courseId },
              { cache: 'no-store' },
            )
              .then((data) => {
                const lessonId = data.continueLearning?.lessonId;
                if (!lessonId) return;
                startTransition(() => {
                  router.replace(`/bootcamp/courses/${courseId}?lessonId=${lessonId}`, {
                    scroll: false,
                  });
                });
              })
              .catch(() => {})
              .finally(() => setContinuing(false));
          }}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-zinc-950 shadow-md shadow-primary/15 ring-1 ring-primary/25 transition hover:-translate-y-0.5 hover:brightness-[0.97] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
        >
          {continuing ? (
            <>
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-zinc-950/30 border-t-zinc-950" />
              Opening…
            </>
          ) : (
            <>
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path d="M8 5v14l11-7L8 5z" />
              </svg>
              Resume course
            </>
          )}
        </button>
      </div>

      {accessStatus?.isLocked && (
        <div className="relative mb-6 overflow-hidden rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/95 via-white to-orange-50/40 p-5 shadow-sm ring-1 ring-amber-200/40">
          <div className="flex flex-wrap items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-xl text-white shadow-sm">
              🔒
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                Course locked
              </p>
              <p className="mt-1 text-sm font-semibold text-amber-950">
                {accessStatus.blockedByCourseTitle
                  ? `Complete "${accessStatus.blockedByCourseTitle}" with at least ${Math.round(accessStatus.requiredScore * 100)}% quiz average to unlock this course.`
                  : `Complete the previous course with at least ${Math.round(accessStatus.requiredScore * 100)}% quiz average to unlock this course.`}
              </p>
              {accessStatus.currentAvgScore !== null && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-1.5 w-36 overflow-hidden rounded-full bg-amber-200/80">
                    <div
                      className="h-full rounded-full bg-amber-500 transition-[width] duration-500"
                      style={{ width: `${Math.round(accessStatus.currentAvgScore * 100)}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-amber-800">
                    {Math.round(accessStatus.currentAvgScore * 100)}%
                    <span className="ml-1 font-normal text-amber-700">
                      / {Math.round(accessStatus.requiredScore * 100)}% required
                    </span>
                  </span>
                </div>
              )}
            </div>
          </div>
          {accessStatus.blockedByCourseId && (
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={`/bootcamp/courses/${accessStatus.blockedByCourseId}`}
                className="inline-flex h-9 items-center justify-center rounded-xl bg-amber-500 px-4 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-amber-600 active:translate-y-0"
              >
                Retry quizzes in "{accessStatus.blockedByCourseTitle}"
              </a>
            </div>
          )}
        </div>
      )}

      {course && !loading ? (
        <div className="relative mb-8">
          <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_8px_30px_-12px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.03]">
            <div className="pointer-events-none h-1 bg-gradient-to-r from-emerald-400/90 via-primary to-sky-500/80" />
            <div className="space-y-4 p-4 sm:p-6">
              <header className="flex gap-3 border-b border-zinc-100 pb-4 sm:gap-4">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-zinc-100 ring-1 ring-zinc-200/90 sm:h-14 sm:w-14">
                  {courseImageUrl ? (
                    <img
                      src={courseImageUrl}
                      alt=""
                      className="h-full w-full object-cover object-center"
                    />
                  ) : (
                    <div className="h-full w-full bg-[radial-gradient(80px_circle_at_30%_30%,rgba(16,185,129,0.35),transparent_70%),radial-gradient(64px_circle_at_80%_60%,rgba(59,130,246,0.18),transparent_65%)]" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
                    {totalLessonsCount > 0 ? (
                      <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-zinc-700 ring-1 ring-zinc-200/80">
                        {totalLessonsCount} lesson{totalLessonsCount === 1 ? '' : 's'}
                      </span>
                    ) : null}
                    {course.estimatedDurationMinutes ? (
                      <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-zinc-700 ring-1 ring-zinc-200/80">
                        ~{course.estimatedDurationMinutes} min total
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5">
                    <h1 className="min-w-0 text-lg font-semibold tracking-tight text-zinc-950 sm:text-xl">
                      {course.title}
                    </h1>
                    {isNewCourse ? (
                      <span className="inline-flex shrink-0 items-center rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-900 ring-1 ring-emerald-200/70">
                        New
                      </span>
                    ) : null}
                    <span className="inline-flex shrink-0 items-center rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-xs font-semibold text-zinc-800 shadow-sm">
                      {course.level === 'BEGINNER'
                        ? 'Beginner'
                        : course.level === 'INTERMEDIATE'
                          ? 'Intermediate'
                          : 'Advanced'}
                    </span>
                  </div>
                  {course.description ? (
                    <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-600">
                      {course.description}
                    </p>
                  ) : null}
                </div>
              </header>
              {course.objectives?.length ? (
                <div className="rounded-2xl border border-zinc-200/80 bg-gradient-to-b from-zinc-50/90 to-white p-4 sm:p-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    What you&apos;ll learn
                  </p>
                  <ul className="mt-3 space-y-2">
                    {course.objectives.map((o, idx) => (
                      <li key={`${o}-${idx}`} className="flex gap-2.5 text-sm text-zinc-700">
                        <span
                          className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[10px] font-bold text-emerald-900"
                          aria-hidden
                        >
                          ✓
                        </span>
                        <span className="leading-snug">{o}</span>
                      </li>
                    ))}
                  </ul>
                  {course.tags?.some((t) => t.startsWith('sujet:')) ? (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-zinc-200/80 pt-4">
                      <span className="w-full text-[10px] font-semibold uppercase tracking-wide text-zinc-400">
                        Topics
                      </span>
                      {course.tags
                        .filter((t) => t.startsWith('sujet:'))
                        .map((t, idx) => (
                          <span
                            key={`${t}-${idx}`}
                            className="inline-flex items-center rounded-full border border-zinc-200/90 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 shadow-sm"
                          >
                            {t.replace(/^sujet:/, '')}
                          </span>
                        ))}
                    </div>
                  ) : null}
                </div>
              ) : null}
              <CourseProgressOverview summary={courseProgress} loading={courseProgressLoading} />
              {courseFullyDone ? (
                <div className="rounded-2xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50/95 via-white to-sky-50/40 p-4 shadow-sm sm:p-5">
                  <div className="flex flex-wrap items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-lg text-white shadow-sm">
                      🎓
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-900">
                        Completion certificate
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-emerald-900/85">
                        Download your PDF certificate and share the public verification link.
                      </p>
                    </div>
                  </div>
                  {certificateError ? (
                    <p className="mt-3 text-sm text-red-600">{certificateError}</p>
                  ) : null}
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                    <button
                      type="button"
                      disabled={certificateDownloadBusy}
                      onClick={() => {
                        setCertificateDownloadBusy(true);
                        setCertificateError(null);
                        void graphqlJson<{
                          courseCertificate: {
                            url: string;
                            verificationUrl: string;
                            issuedAt: string;
                          };
                        }>(GQL_COURSE_CERT, { courseId }, { cache: 'no-store' })
                          .then((data) => {
                            const cert = data.courseCertificate;
                            setCertificateVerificationUrl(
                              normalizeBootcampVerificationUrl(cert.verificationUrl),
                            );
                            setCertificateIssuedAt(cert.issuedAt);
                            window.open(cert.url, '_blank', 'noopener,noreferrer');
                          })
                          .catch((e) => {
                            setCertificateError(
                              e instanceof Error ? e.message : 'Download failed',
                            );
                          })
                          .finally(() => setCertificateDownloadBusy(false));
                      }}
                      className="inline-flex h-10 items-center justify-center rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:-translate-y-0.5 hover:bg-emerald-700 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {certificateDownloadBusy
                        ? 'Preparing…'
                        : 'Download certificate (PDF)'}
                    </button>
                    {certificateVerificationUrl ? (
                      <a
                        href={certificateVerificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 items-center justify-center rounded-xl border border-emerald-700/25 bg-white px-4 text-sm font-semibold text-emerald-900 shadow-sm transition hover:bg-emerald-50/90"
                      >
                        Public verification page
                      </a>
                    ) : certificateLinkLoading ? (
                      <span className="text-xs text-emerald-800/80">Loading link…</span>
                    ) : null}
                  </div>
                  {certificateIssuedAt ? (
                    <p className="mt-3 text-xs text-emerald-800/75">
                      Issued on {new Date(certificateIssuedAt).toLocaleDateString()}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      <div className="relative grid grid-cols-1 gap-6 lg:grid-cols-[minmax(280px,340px)_1fr] lg:gap-8">
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-2xl border border-zinc-200/85 bg-white/90 p-4 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.08)] backdrop-blur-sm sm:p-5">
            <div className="flex items-center justify-between gap-2 border-b border-zinc-100 pb-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary/90">
                Course Content
              </p>
              {totalLessonsCount > 0 ? (
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-zinc-600">
                  {totalLessonsCount}
                </span>
              ) : null}
            </div>
            <div className="mt-4 space-y-5">
            {loading ? (
              <div className="space-y-3" aria-busy="true">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 animate-pulse rounded-xl bg-zinc-100" />
                ))}
              </div>
            ) : modules.length === 0 ? (
              <p className="text-sm text-zinc-600">No modules yet.</p>
            ) : (
              modules
                .slice()
                .sort((a, b) => a.order - b.order)
                .map((mod, modIdx) => (
                <section key={mod.id}>
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-zinc-900/[0.06] text-[11px] font-bold tabular-nums text-zinc-600 ring-1 ring-zinc-900/[0.06]">
                      {modIdx + 1}
                    </span>
                    <h2 className="min-w-0 truncate text-sm font-semibold text-zinc-950">{mod.title}</h2>
                  </div>
                  <ul className="mt-2.5 space-y-1">
                    {mod.lessons.map((lesson) => {
                      const isActive = activeLessonId === lesson.id;
                      const p = lesson.progress;
                      const pct = p ? Math.round(Math.min(1, Math.max(0, p.progressPercent)) * 100) : null;
                      const submenu =
                        isActive && selectedLesson && selectedLesson.id === lesson.id
                          ? getLessonSegmentItems(selectedLesson)
                          : null;
                      return (
                        <li key={lesson.id}>
                          <button
                            type="button"
                            onClick={() => {
                              startTransition(() => {
                                router.replace(`/bootcamp/courses/${courseId}?lessonId=${lesson.id}`, {
                                  scroll: false,
                                });
                              });
                            }}
                            className={[
                              'block w-full rounded-xl px-3 py-2.5 text-left text-sm transition',
                              isActive
                                ? 'bg-primary/14 text-zinc-950 shadow-sm ring-2 ring-primary/25'
                                : 'text-zinc-800 hover:bg-zinc-50 hover:text-zinc-950',
                            ].join(' ')}
                          >
                            <span className="flex items-start justify-between gap-2">
                              <span className="min-w-0 flex-1 font-medium leading-snug">{lesson.title}</span>
                              {p?.isCompleted ? (
                                <svg
                                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                                  viewBox="0 0 20 20"
                                  fill="currentColor"
                                  role="img"
                                  aria-label="Lesson completed"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M16.704 5.29a1 1 0 010 1.413L8.995 14.485a1.25 1.25 0 01-1.767.001L3.29 10.538a1 1 0 111.415-1.414l3.215 3.223 7.293-7.304a1 1 0 011.413 0z"
                                    clipRule="evenodd"
                                    />
                                </svg>
                              ) : null}
                            </span>
                            {p ? (
                              <span className="mt-2 block">
                                <span
                                  className="block h-1.5 w-full overflow-hidden rounded-full bg-zinc-200/90"
                                  aria-hidden
                                >
                                  <span
                                    className="block h-full rounded-full bg-gradient-to-r from-emerald-500 to-primary/90 transition-[width] duration-300"
                                    style={{ width: `${pct}%` }}
                                  />
                                </span>
                              </span>
                            ) : null}
                          </button>
                          {submenu && submenu.length > 0 ? (
                            <ul className="mt-2 ml-1 space-y-0.5 border-l-2 border-primary/20 pl-3">
                              {submenu.map((item) => {
                                const segActive =
                                  lessonFocus &&
                                  item.segment === lessonFocus.segment &&
                                  (item.segment !== 'pdf' ||
                                    item.pdfDocId === lessonFocus.pdfDocId);
                                const labelNav =
                                  item.segment === 'video'
                                    ? 'Video'
                                    : item.segment === 'quiz'
                                      ? 'Quiz'
                                      : item.label;
                                return (
                                  <li key={item.key}>
                                    <button
                                      type="button"
                                      title={item.segment === 'pdf' ? item.label : undefined}
                                      onClick={() => {
                                        startTransition(() => {
                                          router.replace(
                                            buildCourseLessonUrl(
                                              courseId,
                                              lesson.id,
                                              item.segment,
                                              item.pdfDocId,
                                            ),
                                            { scroll: false },
                                          );
                                        });
                                      }}
                                      className={[
                                        'flex w-full max-w-full rounded-lg px-2 py-1.5 text-left text-xs transition',
                                        segActive
                                          ? 'bg-emerald-100 font-semibold text-emerald-950 ring-1 ring-emerald-200/60'
                                          : 'text-zinc-700 hover:bg-zinc-50',
                                      ].join(' ')}
                                    >
                                      <span className="min-w-0 truncate">{labelNav}</span>
                                    </button>
                                  </li>
                                );
                              })}
                            </ul>
                          ) : isActive && (lessonLoading || isPending) ? (
                            <p className="mt-1.5 ml-2 text-xs text-zinc-500">
                              Loading content…
                            </p>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))
            )}
            </div>
          </div>
        </aside>

        <main className="min-w-0 overflow-hidden rounded-2xl border border-zinc-200/85 bg-white shadow-[0_4px_24px_-8px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.02]">
          <div className="pointer-events-none h-0.5 bg-gradient-to-r from-primary/80 via-emerald-400/70 to-sky-400/60" />
          <div className="p-4 sm:p-6 lg:p-7">
          {error ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          ) : !course && !loading ? (
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
              <p className="text-sm text-zinc-700">Course not found.</p>
            </div>
          ) : selectedLesson ? (
            <>
              <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200/90 pb-5">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-primary/90">
                    Now learning
                  </p>
                  <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-zinc-950 sm:text-xl">
                    {selectedLesson.title}
                  </h2>
                  <p className="mt-1 truncate text-xs text-zinc-500">{course?.title ?? 'Course'}</p>
                </div>
                <Link
                  href={
                    lessonFocus
                      ? buildLessonPageUrl(
                          selectedLesson.id,
                          lessonFocus.segment,
                          lessonFocus.pdfDocId,
                        )
                      : `/bootcamp/lesson/${selectedLesson.id}`
                  }
                  className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white px-3 text-sm font-semibold text-zinc-800 shadow-sm transition hover:border-primary/35 hover:bg-zinc-50"
                >
                  Full page
                </Link>
              </div>
              {lessonFocus ? (
                <LessonContent
                  lesson={selectedLesson}
                  prevHref={prevHref}
                  nextHref={nextHref}
                  activeSegment={lessonFocus.segment}
                  activePdfDocumentId={lessonFocus.pdfDocId}
                  showSegmentSwitcher={false}
                  buildSegmentHref={(segment, pdfDocId) =>
                    buildCourseLessonUrl(courseId, selectedLesson.id, segment, pdfDocId)
                  }
                  onSelectPdfDocument={(documentId) => {
                    startTransition(() => {
                      router.replace(
                        buildCourseLessonUrl(courseId, selectedLesson.id, 'pdf', documentId),
                        { scroll: false },
                      );
                    });
                  }}
                />
              ) : null}
            </>
          ) : lessonLoading || isPending ? (
            <div className="space-y-3 rounded-xl border border-zinc-200/80 bg-zinc-50/80 p-6" aria-busy="true">
              <div className="h-5 w-48 animate-pulse rounded-md bg-zinc-200/90" />
              <div className="h-32 w-full animate-pulse rounded-xl bg-zinc-100" />
              <p className="text-center text-sm text-zinc-600">Loading lesson…</p>
            </div>
          ) : lessonLoadError ? (
            <>
              <p className="text-xs font-medium uppercase tracking-wide text-primary/90">Course</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
                {course?.title ?? 'Course'}
              </h1>
              <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4">
                <p className="text-sm text-red-800">{lessonLoadError}</p>
                <button
                  type="button"
                  onClick={() => router.replace(`/bootcamp/courses/${courseId}`, { scroll: false })}
                  className="mt-3 inline-block text-sm font-medium text-red-900 underline"
                >
                  Clear selection
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="text-xs font-medium uppercase tracking-wide text-primary/90">Course</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
                {course?.title ?? (loading ? 'Loading…' : 'Course')}
              </h1>
              {course?.description ? (
                <p className="mt-3 text-sm leading-6 text-zinc-700 sm:text-base">
                  {course.description}
                </p>
              ) : null}

              <div className="mt-8 rounded-2xl border border-dashed border-zinc-300/90 bg-gradient-to-b from-zinc-50/80 to-white px-5 py-10 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/12 text-2xl ring-1 ring-primary/20">
                  📚
                </div>
                <p className="text-base font-semibold text-zinc-900">Choose a lesson</p>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-zinc-600">
                  Pick any lesson in the sidebar to open video, PDFs, resources, and quizzes — or use{' '}
                  <strong className="font-medium text-zinc-800">Resume course</strong> to continue where you
                  left off.
                </p>
              </div>
            </>
          )}
          </div>
        </main>
      </div>
    </div>
  );
}
