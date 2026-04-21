'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import {
  GQL_ADMIN_SET_LEARNER_PASSWORD,
  GQL_ADMIN_SET_LEARNER_ACTIVE,
  GQL_ADMIN_USER,
} from '@/bootcamp/lib/graphql-operations';
import {
  copyToClipboard,
  EyeIcon,
  PasswordInputRow,
  validatePasswordClient,
} from '@/bootcamp/components/admin/learnerPasswordUi';
import { useConfirm } from '@/bootcamp/components/ConfirmDialogProvider';

type CompletedCourseRow = {
  courseId: string;
  courseTitle: string;
  completedAt: string;
};

type QuizSummaryRow = {
  quizId: string;
  lessonId: string;
  lessonTitle: string;
  courseId: string;
  courseTitle: string;
  attemptCount: number;
  bestScore: number;
  bestCorrect: number;
  bestTotal: number;
  lastAttemptAt: string;
};

type DetailResponse = {
  user: {
    id: string;
    email: string;
    role: string;
    active: boolean;
    createdAt: string;
  };
  stats: {
    lessonsWithProgress: number;
    lessonsCompleted: number;
    coursesCompleted: number;
  };
  completedCourses?: CompletedCourseRow[];
  quizSummaries?: QuizSummaryRow[];
};

function learnerInitial(email: string): string {
  const c = email.trim()[0];
  return c ? c.toUpperCase() : '?';
}

function scoreBadgeClass(percent: number): string {
  if (percent >= 70) return 'bg-emerald-100 text-emerald-900 ring-1 ring-emerald-200/70';
  if (percent >= 40) return 'bg-amber-100 text-amber-950 ring-1 ring-amber-200/70';
  return 'bg-red-50 text-red-900 ring-1 ring-red-200/70';
}

export default function AdminLearnerDetailPage() {
  const confirm = useConfirm();
  const params = useParams();
  const id = typeof params.id === 'string' ? params.id : params.id?.[0] ?? '';

  const [data, setData] = useState<DetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeBusy, setActiveBusy] = useState(false);

  const [passwordOpen, setPasswordOpen] = useState(false);
  const [modalPassword, setModalPassword] = useState('');
  const [modalConfirm, setModalConfirm] = useState('');
  const [showModalPw, setShowModalPw] = useState(false);
  const [showModalConfirm, setShowModalConfirm] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalSaving, setModalSaving] = useState(false);
  const [modalDonePassword, setModalDonePassword] = useState<string | null>(null);
  const [showModalDonePw, setShowModalDonePw] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const result = await graphqlJson<{ adminUser: DetailResponse }>(GQL_ADMIN_USER, { id });
      setData(result.adminUser ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const closePassword = () => {
    setPasswordOpen(false);
    setModalPassword('');
    setModalConfirm('');
    setModalError(null);
    setModalDonePassword(null);
    setShowModalPw(false);
    setShowModalConfirm(false);
    setShowModalDonePw(false);
  };

  const onModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setModalError(null);

    const pwErr = validatePasswordClient(modalPassword);
    if (pwErr) {
      setModalError(pwErr);
      return;
    }
    if (modalPassword !== modalConfirm) {
      setModalError('Passwords do not match.');
      return;
    }

    setModalSaving(true);
    try {
      await graphqlJson<{ adminSetLearnerPassword: unknown }>(GQL_ADMIN_SET_LEARNER_PASSWORD, {
        id,
        password: modalPassword,
      });
      setModalDonePassword(modalPassword);
      setModalPassword('');
      setModalConfirm('');
      setShowModalDonePw(false);
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setModalSaving(false);
    }
  };

  const toggleActive = async (nextActive: boolean) => {
    if (!id || !data) return;
    const label = nextActive ? 'reactivate' : 'deactivate';
    const ok = nextActive
      ? await confirm({
          title: 'Allow sign-in again?',
          description: (
            <>
              <span className="font-semibold text-zinc-800">{data.user.email}</span> will be able to sign in
              and use the platform normally.
            </>
          ),
          confirmLabel: 'Reactivate',
          cancelLabel: 'Not now',
          tone: 'neutral',
          footerNote: null,
        })
      : await confirm({
          title: 'Deactivate this account?',
          description: (
            <>
              <span className="font-semibold text-zinc-800">{data.user.email}</span> will be signed out on
              their next request and cannot sign in until you reactivate them.
            </>
          ),
          confirmLabel: 'Deactivate',
          tone: 'warning',
          footerNote: 'You can reactivate this learner at any time from this page.',
        });
    if (!ok) return;

    setActiveBusy(true);
    setError(null);
    try {
      await graphqlJson<{ adminSetLearnerActive: unknown }>(GQL_ADMIN_SET_LEARNER_ACTIVE, {
        id,
        active: nextActive,
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : `${label} failed`);
    } finally {
      setActiveBusy(false);
    }
  };

  if (!id) {
    return (
      <div className="relative w-full max-w-5xl">
        <div className="pointer-events-none absolute inset-x-0 -top-10 h-64 overflow-hidden">
          <div className="absolute left-1/2 top-0 h-64 w-[900px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(16,185,129,0.20),transparent_70%)]" />
          <div className="absolute -left-32 top-10 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.14),transparent_70%)] blur-2xl" />
          <div className="absolute -right-32 top-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.14),transparent_70%)] blur-2xl" />
        </div>
        <div className="relative z-10 mt-8 rounded-2xl border border-red-200/80 bg-red-50/90 p-6 shadow-sm">
          <p className="text-sm font-medium text-red-900">Invalid learner id.</p>
          <Link
            href="/bootcamp/admin/users"
            className="mt-4 inline-flex items-center text-sm font-semibold text-emerald-800 underline decoration-emerald-300 underline-offset-2 hover:text-emerald-950"
          >
            ← Back to learners
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-5xl">
      <div className="pointer-events-none absolute inset-x-0 -top-10 h-72 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-72 w-[920px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(16,185,129,0.22),transparent_72%)]" />
        <div className="absolute -left-32 top-10 h-60 w-60 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.16),transparent_70%)] blur-2xl" />
        <div className="absolute -right-32 top-16 h-60 w-60 rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.14),transparent_70%)] blur-2xl" />
      </div>

      <div className="relative z-10">
        <Link
          href="/bootcamp/admin/users"
          className="inline-flex items-center gap-2 rounded-lg px-1 py-1 text-sm font-medium text-zinc-600 transition hover:text-zinc-950"
        >
          <span aria-hidden className="text-base leading-none">
            ←
          </span>
          All learners
        </Link>

        {loading ? (
          <div className="mt-6 space-y-4 animate-pulse">
            <div className="h-40 rounded-3xl bg-zinc-200/80" />
            <div className="h-36 rounded-2xl bg-zinc-200/60" />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="h-64 rounded-2xl bg-zinc-200/50" />
              <div className="h-64 rounded-2xl bg-zinc-200/50" />
            </div>
          </div>
        ) : null}

        {!loading && !data && !error ? (
          <div className="mt-8 rounded-2xl border border-zinc-200 bg-white/90 p-8 text-center shadow-sm backdrop-blur-sm">
            <h1 className="text-xl font-semibold text-zinc-950">Learner not found</h1>
            <p className="mt-2 text-sm text-zinc-600">This account may have been removed.</p>
            <Link
              href="/bootcamp/admin/users"
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-zinc-950 shadow-sm transition hover:brightness-95"
            >
              Back to directory
            </Link>
          </div>
        ) : null}

        {error ? (
          <div
            className="mt-4 rounded-xl border border-red-200 bg-red-50/90 px-4 py-3 text-sm text-red-900 shadow-sm backdrop-blur-sm"
            role="alert"
          >
            {error}
          </div>
        ) : null}

        {!loading && data ? (
          <>
            <header className="mt-6 overflow-hidden rounded-3xl border border-zinc-200/90 bg-white shadow-[0_20px_60px_-28px_rgba(0,0,0,0.18)] ring-1 ring-zinc-950/5">
              <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500" />
              <div className="p-6 sm:flex sm:items-start sm:gap-8 sm:p-8">
                <div
                  className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-sky-600 text-3xl font-bold tracking-tight text-white shadow-lg shadow-emerald-900/20"
                  aria-hidden
                >
                  {learnerInitial(data.user.email)}
                </div>
                <div className="mt-5 min-w-0 flex-1 sm:mt-0">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-primary/90">
                    Learner profile
                  </p>
                  <h1 className="mt-2 break-all text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
                    {data.user.email}
                  </h1>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {(data.user.active ?? true) ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900 ring-1 ring-emerald-200/80">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700 ring-1 ring-zinc-200/90">
                        <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
                        Deactivated
                      </span>
                    )}
                    <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium capitalize text-zinc-700">
                      {data.user.role.toLowerCase()}
                    </span>
                  </div>
                  <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-zinc-600">
                    <svg className="h-4 w-4 shrink-0 text-zinc-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                    </svg>
                    Joined{' '}
                    <time dateTime={data.user.createdAt}>
                      {new Date(data.user.createdAt).toLocaleString('en', {
                        dateStyle: 'long',
                        timeStyle: 'short',
                      })}
                    </time>
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-zinc-200/80 bg-zinc-50/50 px-6 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-8">
                <p className="text-xs font-medium text-zinc-500">Account actions</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPasswordOpen(true);
                      setModalPassword('');
                      setModalConfirm('');
                      setModalError(null);
                      setModalDonePassword(null);
                      setShowModalPw(false);
                      setShowModalConfirm(false);
                      setShowModalDonePw(false);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-200/90 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-950 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50/50 active:translate-y-0"
                  >
                    <EyeIcon className="h-4 w-4 text-emerald-700" />
                    Set password
                  </button>
                  {(data.user.active ?? true) ? (
                    <button
                      type="button"
                      disabled={activeBusy}
                      onClick={() => void toggleActive(false)}
                      className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-900 shadow-sm transition hover:-translate-y-0.5 hover:bg-zinc-100/80 active:translate-y-0 disabled:opacity-50"
                    >
                      Deactivate
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={activeBusy}
                      onClick={() => void toggleActive(true)}
                      className="rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-900/15 transition hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 disabled:opacity-50"
                    >
                      Reactivate
                    </button>
                  )}
                </div>
              </div>
            </header>

            <section className="mt-8 rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-sm ring-1 ring-zinc-950/5 sm:p-8">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-primary/90">
                    Overview
                  </p>
                  <h2 className="mt-1 text-xl font-semibold tracking-tight text-zinc-950">
                    Learning activity
                  </h2>
                  <p className="mt-1 max-w-xl text-sm text-zinc-600">
                    Snapshot of engagement across all courses in this workspace.
                  </p>
                </div>
              </div>
              <dl className="mt-6 grid gap-4 sm:grid-cols-3">
                <div className="group rounded-2xl border border-zinc-200/90 bg-gradient-to-b from-emerald-50/90 to-white p-5 transition hover:border-emerald-200/80 hover:shadow-md hover:shadow-emerald-900/5">
                  <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-emerald-900/80">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200/60">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5M9 11.25v1.5M12 9v3.75m3-6v6" />
                      </svg>
                    </span>
                    In progress
                  </dt>
                  <dd className="mt-3 text-3xl font-semibold tabular-nums tracking-tight text-zinc-950">
                    {data.stats.lessonsWithProgress}
                  </dd>
                  <dd className="mt-1 text-xs text-zinc-600">Lessons with any progress</dd>
                </div>
                <div className="group rounded-2xl border border-zinc-200/90 bg-gradient-to-b from-sky-50/90 to-white p-5 transition hover:border-sky-200/80 hover:shadow-md hover:shadow-sky-900/5">
                  <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-sky-900/80">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 text-sky-900 ring-1 ring-sky-200/60">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </span>
                    Completed
                  </dt>
                  <dd className="mt-3 text-3xl font-semibold tabular-nums tracking-tight text-zinc-950">
                    {data.stats.lessonsCompleted}
                  </dd>
                  <dd className="mt-1 text-xs text-zinc-600">Lessons finished</dd>
                </div>
                <div className="group rounded-2xl border border-zinc-200/90 bg-gradient-to-b from-violet-50/90 to-white p-5 transition hover:border-violet-200/80 hover:shadow-md hover:shadow-violet-900/5">
                  <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-violet-900/80">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 text-violet-900 ring-1 ring-violet-200/60">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 014.612-.687 59.67 59.67 0 014.252.687M4.26 10.147a60.438 60.438 0 00-.698 4.125c.153.938.49 2.015.698 2.845M4.26 10.147l-.698 4.125m0 0A60.112 60.112 0 0012 18.275c1.684 0 3.268-.234 4.772-.688m-8.54-4.44l4.772.688 4.772-.688m-8.54-4.44a59.765 59.765 0 004.772-.688M7.75 10.5l4.5-2.25 4.5 2.25m-9 5.25h9" />
                      </svg>
                    </span>
                    Courses done
                  </dt>
                  <dd className="mt-3 text-3xl font-semibold tabular-nums tracking-tight text-zinc-950">
                    {data.stats.coursesCompleted}
                  </dd>
                  <dd className="mt-1 text-xs text-zinc-600">Full course completions</dd>
                </div>
              </dl>
            </section>

            <div className="mt-8 grid gap-6 xl:grid-cols-2 xl:items-start">
              <section className="rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-sm ring-1 ring-zinc-950/5 sm:p-7">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-primary/90">Progress</p>
                    <h2 className="mt-1 text-lg font-semibold tracking-tight text-zinc-950">
                      Completed courses
                    </h2>
                    <p className="mt-1 text-sm text-zinc-600">
                      Courses this learner has fully completed.
                    </p>
                  </div>
                  <span className="hidden shrink-0 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold tabular-nums text-zinc-600 sm:inline-block">
                    {data.completedCourses?.length ?? 0}
                  </span>
                </div>
                {!data.completedCourses?.length ? (
                  <div className="mt-6 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 px-4 py-10 text-center">
                    <p className="text-sm font-medium text-zinc-700">No completed courses yet</p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Completions will appear here after the learner finishes a course.
                    </p>
                  </div>
                ) : (
                  <div className="mt-5 overflow-hidden rounded-2xl border border-zinc-200/80 shadow-inner shadow-zinc-950/5">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[300px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-zinc-200 bg-zinc-50/95">
                            <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                              Course
                            </th>
                            <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                              Completed on
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100 bg-white">
                          {data.completedCourses.map((row) => (
                            <tr key={row.courseId} className="transition-colors hover:bg-emerald-50/40">
                              <td className="max-w-[12rem] px-4 py-3.5 font-medium text-zinc-950 sm:max-w-none">
                                {row.courseTitle}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-zinc-600">
                                {new Date(row.completedAt).toLocaleString('en', {
                                  dateStyle: 'medium',
                                  timeStyle: 'short',
                                })}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-sm ring-1 ring-zinc-950/5 sm:p-7 xl:min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-primary/90">Quizzes</p>
                    <h2 className="mt-1 text-lg font-semibold tracking-tight text-zinc-950">Quiz summary</h2>
                    <p className="mt-1 text-sm text-zinc-600">
                      Best score and attempts per quiz. Most recent activity first.
                    </p>
                  </div>
                  <span className="hidden shrink-0 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold tabular-nums text-zinc-600 sm:inline-block">
                    {data.quizSummaries?.length ?? 0}
                  </span>
                </div>
                {!data.quizSummaries?.length ? (
                  <div className="mt-6 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 px-4 py-10 text-center">
                    <p className="text-sm font-medium text-zinc-700">No quiz attempts yet</p>
                    <p className="mt-1 text-xs text-zinc-500">Rows appear after the learner submits a quiz.</p>
                  </div>
                ) : (
                  <div className="mt-5 overflow-hidden rounded-2xl border border-zinc-200/80 shadow-inner shadow-zinc-950/5">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[680px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-zinc-200 bg-zinc-50/95">
                            <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                              Course
                            </th>
                            <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                              Lesson
                            </th>
                            <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                              Best
                            </th>
                            <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                              Result
                            </th>
                            <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                              # tries
                            </th>
                            <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                              Last
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100 bg-white">
                          {data.quizSummaries.map((row) => {
                            const pct = Math.round(Math.min(1, Math.max(0, row.bestScore)) * 100);
                            return (
                              <tr key={row.quizId} className="transition-colors hover:bg-violet-50/35">
                                <td className="max-w-[8.5rem] truncate px-4 py-3.5 font-medium text-zinc-950" title={row.courseTitle}>
                                  {row.courseTitle}
                                </td>
                                <td className="max-w-[8.5rem] truncate px-4 py-3.5 text-zinc-700" title={row.lessonTitle}>
                                  {row.lessonTitle}
                                </td>
                                <td className="px-4 py-3.5">
                                  <span
                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${scoreBadgeClass(pct)}`}
                                  >
                                    {pct}%
                                  </span>
                                </td>
                                <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-zinc-700">
                                  <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-semibold text-zinc-800">
                                    {row.bestCorrect}/{row.bestTotal}
                                  </span>
                                </td>
                                <td className="px-4 py-3.5 tabular-nums text-zinc-600">{row.attemptCount}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-zinc-600">
                                  {new Date(row.lastAttemptAt).toLocaleString('en', {
                                    dateStyle: 'short',
                                    timeStyle: 'short',
                                  })}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </>
        ) : null}
      </div>

      {passwordOpen && data ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-900/45 p-4 backdrop-blur-[2px] sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-pw-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-md overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-[0_24px_80px_-16px_rgba(0,0,0,0.35)] ring-1 ring-zinc-950/5 sm:rounded-3xl">
            <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500" />
            <div className="max-h-[calc(90vh-0.25rem)] overflow-y-auto p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <h2 id="detail-pw-modal-title" className="text-lg font-semibold text-zinc-950">
                {modalDonePassword ? 'Password updated' : 'Set password'}
              </h2>
              <button
                type="button"
                onClick={closePassword}
                className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800"
                aria-label="Close"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <p className="mt-2 text-sm text-zinc-600">
              {modalDonePassword ? (
                <>Share this password with {data.user.email} outside the app.</>
              ) : (
                <>
                  Set a new sign-in password for{' '}
                  <strong className="font-medium text-zinc-800">{data.user.email}</strong>. This replaces their current
                  password.
                </>
              )}
            </p>

            {modalDonePassword ? (
              <div className="mt-4">
                <div className="relative flex gap-2">
                  <input
                    readOnly
                    type={showModalDonePw ? 'text' : 'password'}
                    value={modalDonePassword}
                    className="flex-1 rounded-md border border-zinc-300 bg-zinc-50 px-3 py-2 font-mono text-sm text-zinc-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowModalDonePw((s) => !s)}
                    className="shrink-0 rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50"
                  >
                    {showModalDonePw ? 'Hide' : 'Show'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void copyToClipboard(modalDonePassword)}
                    className="shrink-0 rounded-md bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    Copy
                  </button>
                </div>
                <button
                  type="button"
                  onClick={closePassword}
                  className="mt-4 w-full rounded-md border border-zinc-300 bg-white py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={(e) => void onModalSubmit(e)} className="mt-4 space-y-4">
                {modalError ? (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
                    {modalError}
                  </div>
                ) : null}
                <PasswordInputRow
                  id="detail-modal-password"
                  label="New password"
                  value={modalPassword}
                  onChange={setModalPassword}
                  autoComplete="new-password"
                  show={showModalPw}
                  onToggleShow={() => setShowModalPw((s) => !s)}
                />
                <PasswordInputRow
                  id="detail-modal-confirm"
                  label="Confirm password"
                  value={modalConfirm}
                  onChange={setModalConfirm}
                  autoComplete="new-password"
                  show={showModalConfirm}
                  onToggleShow={() => setShowModalConfirm((s) => !s)}
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={modalSaving}
                    className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {modalSaving ? 'Saving…' : 'Save password'}
                  </button>
                  <button
                    type="button"
                    onClick={closePassword}
                    className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
