'use client';

import type { CourseProgressSummary } from '@/bootcamp/types/course-progress';
import CircularProgress from '@/bootcamp/components/CircularProgress';

export function CourseProgressOverview({
  summary,
  loading,
}: {
  summary: CourseProgressSummary | null;
  loading: boolean;
}) {
  if (loading) {
    return (
      <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5" aria-busy="true">
        <div className="h-4 w-40 animate-pulse rounded bg-zinc-200" />
        <div className="mt-3 h-3 w-full animate-pulse rounded-full bg-zinc-100" />
        <div className="mt-4 space-y-2">
          <div className="h-3 w-full animate-pulse rounded bg-zinc-100" />
          <div className="h-3 w-11/12 max-w-md animate-pulse rounded bg-zinc-100" />
        </div>
      </section>
    );
  }

  if (!summary || summary.totalLessons === 0) {
    return null;
  }

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-primary/90">Your progress</p>
          <p className="mt-1 text-sm text-zinc-700">
            <span className="font-semibold tabular-nums text-zinc-950">{summary.completedLessons}</span>
            <span className="text-zinc-500"> / </span>
            <span className="tabular-nums text-zinc-700">{summary.totalLessons}</span>
            <span className="text-zinc-600"> lessons completed</span>
            <span className="ml-2 tabular-nums text-zinc-500">({summary.percentComplete}%)</span>
          </p>
        </div>
        <CircularProgress percent={summary.percentComplete} label="Course progress" />
        {summary.courseCompleted ? (
          <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-900">
            Course completed
          </span>
        ) : null}
      </div>

      {summary.modules.some((m) => m.totalLessons > 0) ? (
        <div className="mt-5 space-y-3 border-t border-zinc-100 pt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">By module</p>
          <ul className="space-y-3">
            {summary.modules
              .filter((m) => m.totalLessons > 0)
              .map((m) => (
                <li key={m.moduleId}>
                  <div className="flex items-center justify-between gap-2 text-xs text-zinc-700">
                    <span className="min-w-0 truncate font-medium text-zinc-800">{m.title}</span>
                    <span className="shrink-0 tabular-nums text-zinc-500">
                      {m.completedLessons}/{m.totalLessons} · {m.percentComplete}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className="h-full rounded-full bg-emerald-500/90"
                      style={{ width: `${Math.min(100, Math.max(0, m.percentComplete))}%` }}
                    />
                  </div>
                </li>
              ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
