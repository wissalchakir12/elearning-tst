'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import {
  GQL_COURSE_ACCESS_STATUS,
  GQL_COURSE_IMAGE_URL,
  GQL_COURSE_PROGRESS,
} from '@/bootcamp/lib/graphql-operations';
import type { Course } from '@/bootcamp/types/course';
import type { CourseProgressSummary } from '@/bootcamp/types/course-progress';
import CircularProgress from '@/bootcamp/components/CircularProgress';

type CourseAccessStatus = {
  isLocked: boolean;
  requiredScore: number;
  blockedByCourseId: string | null;
  blockedByCourseTitle: string | null;
  currentAvgScore: number | null;
};

type Props = {
  course: Course;
  className?: string;
  accentClassName?: string;
  accentRadiusClass?: string;
  href?: string;
  footerHint?: string;
  /** Renders above the card (e.g. save); kept outside the main link hit area. */
  bookmarkSlot?: ReactNode;
};

function levelStyle(level: Course['level']): string {
  switch (level) {
    case 'BEGINNER':
      return 'border-emerald-200/70 bg-emerald-50/90 text-emerald-900';
    case 'INTERMEDIATE':
      return 'border-sky-200/70 bg-sky-50/90 text-sky-950';
    case 'ADVANCED':
      return 'border-violet-200/70 bg-violet-50/90 text-violet-950';
    default:
      return 'border-zinc-200 bg-zinc-100 text-zinc-800';
  }
}

function levelLabel(level: Course['level']): string {
  switch (level) {
    case 'BEGINNER':
      return 'Beginner';
    case 'INTERMEDIATE':
      return 'Intermediate';
    case 'ADVANCED':
      return 'Advanced';
    default:
      return level;
  }
}

function formatDuration(minutes: number | null): string | null {
  if (minutes == null || !Number.isFinite(minutes) || minutes <= 0) return null;
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return m > 0 ? `${h} hr ${m} min` : `${h} hr`;
}

export function CatalogCourseCard({
  course,
  className,
  accentClassName = 'from-emerald-400/70 via-primary/65 to-sky-400/65',
  accentRadiusClass = 'rounded-t',
  href,
  footerHint = 'At your own pace',
  bookmarkSlot,
}: Props) {
  const to = href ?? `/bootcamp/courses/${course.id}`;
  const [summary, setSummary] = useState<CourseProgressSummary | null | undefined>(undefined);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [accessStatus, setAccessStatus] = useState<CourseAccessStatus | null>(null);

  const displayTags = useMemo(
    () =>
      (course.tags ?? [])
        .filter((t) => t && !String(t).toLowerCase().startsWith('sujet:'))
        .slice(0, 2),
    [course.tags],
  );

  const durationLabel = useMemo(
    () => formatDuration(course.estimatedDurationMinutes),
    [course.estimatedDurationMinutes],
  );

  useEffect(() => {
    let cancelled = false;
    window.setTimeout(() => {
      if (!cancelled) setSummary(undefined);
    }, 0);
    graphqlJson<{ courseProgress: CourseProgressSummary }>(GQL_COURSE_PROGRESS, {
      courseId: course.id,
    })
      .then((data) => {
        if (!cancelled) setSummary(data.courseProgress);
      })
      .catch(() => {
        if (!cancelled) setSummary(null);
      });
    return () => {
      cancelled = true;
    };
  }, [course.id]);

  useEffect(() => {
    let cancelled = false;
    window.setTimeout(() => {
      if (!cancelled) setImgUrl(null);
    }, 0);
    graphqlJson<{ courseImageUrl: { url?: string | null } }>(GQL_COURSE_IMAGE_URL, {
      courseId: course.id,
    })
      .then((data) => {
        if (!cancelled) setImgUrl(data.courseImageUrl?.url ?? null);
      })
      .catch(() => {
        if (!cancelled) setImgUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [course.id]);

  useEffect(() => {
    let cancelled = false;
    graphqlJson<{ courseAccessStatus: CourseAccessStatus }>(GQL_COURSE_ACCESS_STATUS, {
      courseId: course.id,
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
  }, [course.id]);

  const isLocked = accessStatus?.isLocked === true;

  const cardInner = (
    <Link
      href={isLocked ? '#' : to}
      aria-disabled={isLocked}
      onClick={isLocked ? (e) => e.preventDefault() : undefined}
      className={
        className ??
        [
          'group relative flex h-full flex-col overflow-hidden rounded border transition',
          isLocked
            ? 'cursor-not-allowed border-zinc-200/60 bg-zinc-50/90 opacity-75 shadow-none'
            : 'border-zinc-200/80 bg-white/95 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-primary/35 hover:shadow-[0_3px_16px_-5px_rgba(0,0,0,0.07)]',
        ].join(' ')
      }
    >
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-px ${accentRadiusClass} bg-gradient-to-r ${accentClassName}`}
      />
      <div className="relative">
        <div className="h-[7.25rem] w-full bg-zinc-100">
          {imgUrl ? (
            <img
              src={imgUrl}
              alt=""
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="h-full w-full bg-[radial-gradient(320px_circle_at_20%_35%,rgba(72,211,152,0.22),transparent_62%)]" />
          )}
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />

        {isLocked && (
          <div className="absolute inset-0 z-[2] flex items-center justify-center bg-zinc-900/40 backdrop-blur-[2px]">
            <div className="flex flex-col items-center gap-1 rounded-xl bg-white/90 px-3 py-2 shadow-lg ring-1 ring-zinc-900/10">
              <svg
                className="h-5 w-5 text-zinc-700"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-700">
                Locked
              </span>
            </div>
          </div>
        )}

        <div className="absolute left-2 top-2 z-[1] max-w-[calc(100%-4rem)] flex flex-wrap gap-1">
          <span
            className={`rounded-md border px-1.5 py-px text-[9px] font-semibold uppercase tracking-wide backdrop-blur-sm ${levelStyle(course.level)}`}
          >
            {levelLabel(course.level)}
          </span>
          {durationLabel ? (
            <span className="rounded-md border border-white/30 bg-black/30 px-1.5 py-px text-[9px] font-medium text-white backdrop-blur-sm">
              {durationLabel}
            </span>
          ) : null}
        </div>

        {/* Title + progress: extra right padding so the ring never meets UI above */}
        <div className="absolute bottom-2 left-2 right-2 flex items-end gap-3">
          <h3 className="min-w-0 flex-1 text-xs font-semibold leading-snug text-white drop-shadow-sm sm:text-[13px]">
            <span className="line-clamp-2">{course.title}</span>
          </h3>
          <div className="shrink-0 pl-1">
            {summary && summary.totalLessons > 0 ? (
              <div className="rounded-full bg-white/95 p-0.5 shadow-sm ring-1 ring-black/[0.06]">
                <CircularProgress
                  percent={summary.percentComplete}
                  label="Progress"
                  size={34}
                  stroke={3.5}
                />
              </div>
            ) : (
              <span className="mb-0.5 inline-flex h-1.5 w-1.5 shrink-0 rounded-full bg-primary ring-2 ring-white/50" />
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-3">
        {displayTags.length > 0 ? (
          <div className="mb-2 flex flex-wrap gap-1">
            {displayTags.map((t) => (
              <span
                key={t}
                className="max-w-full truncate rounded border border-zinc-200/80 bg-zinc-50/80 px-1.5 py-px text-[10px] text-zinc-600"
              >
                {t}
              </span>
            ))}
          </div>
        ) : null}

        <p className="line-clamp-2 text-[11px] leading-relaxed text-zinc-600">
          {course.description ?? 'No description.'}
        </p>

        {summary === undefined ? (
          <div className="mt-2 h-1 w-full animate-pulse rounded-full bg-zinc-100/90" aria-hidden />
        ) : summary && summary.totalLessons > 0 ? (
          <p className="mt-2 text-[10px] text-zinc-500">
            <span className="font-medium text-zinc-700">{summary.completedLessons}</span> /{' '}
            {summary.totalLessons} lessons
          </p>
        ) : null}

        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between gap-2 border-t border-zinc-100 pt-2.5">
            {isLocked ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400">
                <svg
                  className="h-3 w-3 shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
                {accessStatus?.blockedByCourseTitle
                  ? `Finish "${accessStatus.blockedByCourseTitle}" first`
                  : 'Complete the previous course first'}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-primary">
                Open
                <span className="transition-transform group-hover:translate-x-0.5" aria-hidden>
                  →
                </span>
              </span>
            )}
            <span className="shrink-0 text-[10px] text-zinc-400">{footerHint}</span>
          </div>
        </div>
      </div>
    </Link>
  );

  return (
    <div className="relative">
      {bookmarkSlot ? (
        <div className="absolute right-1 top-1 z-20">{bookmarkSlot}</div>
      ) : null}
      {cardInner}
    </div>
  );
}
