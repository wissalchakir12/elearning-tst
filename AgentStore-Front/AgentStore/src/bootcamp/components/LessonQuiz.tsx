'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { fetchMe } from '@/bootcamp/lib/auth';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import { GQL_START_QUIZ, GQL_SUBMIT_QUIZ } from '@/bootcamp/lib/graphql-operations';
import { getQuizQuestionPrompt } from '@/bootcamp/lib/quiz-question-prompt';

type Question = {
  id: string;
  questionText: string;
  explanation?: string | null;
  choices?: Array<{ id: string; text: string }>;
};

type QuizResponse = {
  id: string;
  lessonId: string;
  questions: Question[];
} | null;

type StartedAttempt = {
  attemptId: string;
  lessonId: string;
  quizId: string;
  mode: 'full' | 'errors_only';
  questions: Array<{
    id: string;
    questionText: string;
    explanation: string | null;
    choices: Array<{ id: string; text: string }>;
  }>;
};

type Answer = { questionId: string; answer: string };
type SubmitResult = {
  total: number;
  correct: number;
  score: number;
  passedThisAttempt?: boolean;
  quizPassedEver?: boolean;
  bestScore?: number;
  attemptCount?: number;
  lastAttemptAt?: string;
  perQuestion?: Array<{
    questionId: string;
    correctAnswerId: string;
    userAnswerId: string | null;
    isCorrect: boolean;
    explanation: string | null;
  }>;
};

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-gradient-to-b from-white via-white to-zinc-50/90 shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_-6px_rgba(0,0,0,0.07)]">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400/85 via-sky-400/70 to-violet-400/75"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-16 top-24 h-48 w-48 rounded-full bg-primary/10 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-12 top-40 h-40 w-40 rounded-full bg-sky-200/30 blur-3xl"
        aria-hidden
      />
      <div className="relative p-4 sm:p-6">{children}</div>
    </div>
  );
}

function LoadingQuiz() {
  return (
    <Shell>
      <div className="space-y-4 animate-pulse">
        <div className="flex justify-between gap-4">
          <div className="h-7 w-28 rounded-lg bg-zinc-200/90" />
          <div className="h-7 w-20 rounded-full bg-zinc-200/80" />
        </div>
        <div className="h-2 w-full rounded-full bg-zinc-100">
          <div className="h-full w-1/3 rounded-full bg-zinc-200/80" />
        </div>
        <div className="space-y-3 pt-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-zinc-100/80 bg-white/60 p-4">
              <div className="mb-4 h-4 w-4/5 max-w-md rounded-md bg-zinc-200/80" />
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="h-12 rounded-xl bg-zinc-100/90" />
                <div className="h-12 rounded-xl bg-zinc-100/90" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-4 text-center text-sm text-zinc-500">Loading quiz…</p>
    </Shell>
  );
}

export default function LessonQuiz({ lessonId }: { lessonId: string }) {
  const [quiz, setQuiz] = useState<QuizResponse>(null);
  const [attempt, setAttempt] = useState<StartedAttempt | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [accessGate, setAccessGate] = useState<null | 'login'>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [answersByQuestionId, setAnswersByQuestionId] = useState<Record<string, string>>(
    {},
  );

  useEffect(() => {
    let cancelled = false;
    setQuiz(null);
    setAttempt(null);
    setLoading(true);
    setError(null);
    setSubmitting(false);
    setResult(null);
    setAnswersByQuestionId({});
    setAccessGate(null);

    fetchMe()
      .then(async (me) => {
        if (cancelled) return;
        if (!me.user?.id) {
          setAccessGate('login');
          return;
        }
        const storedAttemptId =
          typeof window !== 'undefined'
            ? window.localStorage.getItem(`tp.quizAttempt.${lessonId}`) ?? ''
            : '';
        return graphqlJson<{ startQuizAttempt: StartedAttempt }>(GQL_START_QUIZ, {
          lessonId,
          attemptId: storedAttemptId || undefined,
          mode: 'full',
        });
      })
      .then((data) => {
        if (cancelled) return;
        const attemptPayload = data?.startQuizAttempt;
        if (!attemptPayload) {
          setQuiz(null);
          setAttempt(null);
          return;
        }
        setAttempt(attemptPayload);
        setQuiz({
          id: attemptPayload.quizId,
          lessonId: attemptPayload.lessonId,
          questions: attemptPayload.questions,
        });
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(`tp.quizAttempt.${lessonId}`, attemptPayload.attemptId);
        }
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
  }, [lessonId]);

  const answers: Answer[] = useMemo(
    () =>
      Object.entries(answersByQuestionId).map(([questionId, answer]) => ({
        questionId,
        answer,
      })),
    [answersByQuestionId],
  );

  const options = ['A', 'B', 'C', 'D'] as const;
  const canSubmit = quiz !== null && answers.length === quiz.questions.length && !submitting;
  const progressPct =
    quiz && quiz.questions.length > 0
      ? Math.round((answers.length / quiz.questions.length) * 100)
      : 0;

  const onSubmit = async () => {
    if (!quiz || !attempt) return;
    setSubmitting(true);
    setError(null);
    setResult(null);

    try {
      const me = await fetchMe();
      if (!me.user?.id) {
        setAccessGate('login');
        return;
      }
      const data = await graphqlJson<{ submitQuiz: SubmitResult }>(GQL_SUBMIT_QUIZ, {
        lessonId,
        attemptId: attempt.attemptId,
        answers,
      });
      setResult(data.submitQuiz);
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(`tp.quizAttempt.${lessonId}`);
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('tp-lesson-progress'));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  const restart = async (mode: 'errors_only' | 'full') => {
    setSubmitting(false);
    setError(null);
    setResult(null);
    setAnswersByQuestionId({});
    setLoading(true);
    try {
      const me = await fetchMe();
      if (!me.user?.id) {
        setAccessGate('login');
        return;
      }
      const payload = await graphqlJson<{ startQuizAttempt: StartedAttempt }>(GQL_START_QUIZ, {
        lessonId,
        mode,
      });
      const data = payload.startQuizAttempt;
      setAttempt(data);
      setQuiz(data ? { id: data.quizId, lessonId: data.lessonId, questions: data.questions } : null);
      if (data && typeof window !== 'undefined') {
        window.localStorage.setItem(`tp.quizAttempt.${lessonId}`, data.attemptId);
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingQuiz />;
  }

  if (accessGate === 'login') {
    return (
      <Shell>
        <div className="text-center sm:text-left">
          <h2 className="text-lg font-semibold tracking-tight text-zinc-900">Quiz</h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600">
            Log in to answer and save your progress.
          </p>
          <Link
            href="/bootcamp/login"
            className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-zinc-950 shadow-sm ring-1 ring-primary/25 transition hover:brightness-[0.97]"
          >
            Log in
          </Link>
        </div>
      </Shell>
    );
  }

  if (error && !quiz) {
    return (
      <Shell>
        <div className="rounded-xl border border-red-200/80 bg-red-50/80 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      </Shell>
    );
  }

  if (!quiz) {
    return (
      <Shell>
        <p className="text-center text-sm text-zinc-600">No quiz for this lesson.</p>
      </Shell>
    );
  }

  return (
    <Shell>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold tracking-tight text-zinc-950 sm:text-xl">Quiz</h2>
            <span className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-zinc-800">
              {quiz.questions.length} question{quiz.questions.length === 1 ? '' : 's'}
            </span>
          </div>
          <p className="mt-1.5 text-sm text-zinc-600">
            Choose one answer per question, then submit.
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
          <span className="text-xs font-medium text-zinc-500">
            Answered ·{' '}
            <span className="tabular-nums text-zinc-800">
              {answers.length}/{quiz.questions.length}
            </span>
          </span>
          <div className="h-2 w-full min-w-[140px] overflow-hidden rounded-full bg-zinc-200/60 sm:w-40">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-emerald-400/90 transition-[width] duration-500 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </header>

      <div className="mt-6 space-y-5">
        {quiz.questions.map((q, idx) => {
          const pq = result?.perQuestion?.find((x) => x.questionId === q.id);
          return (
            <article
              key={q.id}
              className="rounded-2xl border border-zinc-200/70 bg-white/85 p-4 shadow-sm backdrop-blur-sm sm:p-5"
            >
              <div className="flex gap-3">
                <span
                  className="flex h-8 min-w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900/[0.06] text-xs font-bold tabular-nums text-zinc-700 ring-1 ring-zinc-900/[0.06]"
                  aria-hidden
                >
                  {idx + 1}
                </span>
                <p className="pt-0.5 text-[15px] font-medium leading-relaxed text-zinc-900 sm:text-base">
                  {getQuizQuestionPrompt(q.questionText)}
                </p>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {(q.choices?.length ? q.choices : options.map((id) => ({ id, text: id }))).map(
                  (opt) => (
                    <label key={opt.id} className="group relative block cursor-pointer">
                      <input
                        type="radio"
                        name={`q-${q.id}`}
                        value={opt.id}
                        checked={answersByQuestionId[q.id] === opt.id}
                        disabled={!!result}
                        onChange={() =>
                          setAnswersByQuestionId((prev) => ({ ...prev, [q.id]: opt.id }))
                        }
                        className="peer sr-only"
                      />
                      <div className="flex items-start gap-3 rounded-xl border border-zinc-200/90 bg-zinc-50/40 px-3.5 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition duration-200 peer-checked:border-primary/45 peer-checked:bg-primary/[0.08] peer-checked:shadow-[0_0_0_1px_rgba(72,211,152,0.25),0_4px_14px_-4px_rgba(72,211,152,0.2)] peer-checked:[&_.quiz-opt-letter]:border-primary/40 peer-checked:[&_.quiz-opt-letter]:bg-primary/15 peer-checked:[&_.quiz-opt-letter]:text-zinc-900 peer-focus-visible:ring-2 peer-focus-visible:ring-zinc-400/50 peer-disabled:cursor-default peer-disabled:opacity-75 hover:border-zinc-300/90 hover:bg-white">
                        <span className="quiz-opt-letter flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200/90 bg-white text-sm font-semibold text-zinc-700 shadow-sm transition">
                          {opt.id}
                        </span>
                        <span className="min-w-0 pt-1 text-sm leading-relaxed text-zinc-700">
                          {opt.text}
                        </span>
                      </div>
                    </label>
                  ),
                )}
              </div>

              {pq ? (
                <div
                  className={`mt-4 rounded-xl border px-4 py-3 ${
                    pq.isCorrect
                      ? 'border-emerald-200/80 bg-emerald-50/60'
                      : 'border-amber-200/80 bg-amber-50/55'
                  }`}
                >
                  <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-zinc-900">
                    {pq.isCorrect ? (
                      <>
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-800">
                          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" aria-hidden>
                            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                          </svg>
                        </span>
                        Correct
                      </>
                    ) : (
                      <>
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/25 text-amber-900">
                          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                          </svg>
                        </span>
                        Incorrect
                        <span className="text-sm font-normal text-zinc-600">
                          Expected answer:{' '}
                          <span className="font-semibold text-zinc-800">{pq.correctAnswerId}</span>
                        </span>
                      </>
                    )}
                  </p>
                  {pq.explanation ? (
                    <p className="mt-2 border-t border-zinc-900/[0.06] pt-2 text-sm leading-relaxed text-zinc-700">
                      {pq.explanation}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </article>
          );
        })}
      </div>

      {error ? (
        <p className="mt-4 rounded-xl border border-red-200/80 bg-red-50/70 px-4 py-3 text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}

      <footer className="mt-8 flex flex-col gap-5 border-t border-zinc-200/60 pt-6 sm:flex-row sm:items-end sm:flex-wrap sm:justify-between">
        {!result ? (
          <button
            type="button"
            onClick={() => void onSubmit()}
            disabled={!canSubmit}
            className="inline-flex h-11 min-w-[160px] items-center justify-center rounded-xl bg-zinc-900 px-6 text-sm font-semibold text-white shadow-md shadow-zinc-900/10 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:shadow-none"
          >
            {submitting ? 'Submitting…' : 'Submit quiz'}
          </button>
        ) : null}

        {result ? (
          <div className="flex w-full flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-gradient-to-br from-white to-zinc-50/90 p-4 shadow-sm sm:ml-auto sm:max-w-md sm:items-end">
            <div className="w-full text-left sm:text-right">
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Result</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950">
                {Math.round(result.score * 100)}
                <span className="text-lg font-semibold text-zinc-500">%</span>
              </p>
              <p className="mt-0.5 text-sm text-zinc-600">
                {result.correct}/{result.total} correct
              </p>
              {typeof result.bestScore === 'number' ? (
                <p className="mt-2 text-xs text-zinc-500">
                  Best score:{' '}
                  <span className="font-medium text-zinc-700">
                    {Math.round(result.bestScore * 100)}%
                  </span>
                </p>
              ) : null}
            </div>
            {result.quizPassedEver ? (
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/90 px-3 py-1 text-xs font-semibold text-emerald-900">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
                Quiz passed (≥ 70%) — counted for this lesson
              </span>
            ) : result.passedThisAttempt === false ? (
              <span className="text-xs leading-relaxed text-zinc-600">
                You need at least 70% to pass this lesson&apos;s quiz.
              </span>
            ) : null}
            {result.attemptCount != null && result.attemptCount > 1 ? (
              <span className="text-xs text-zinc-500">Attempts: {result.attemptCount}</span>
            ) : null}
            {result.passedThisAttempt === false ? (
              <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => void restart('errors_only')}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-zinc-200/90 bg-white px-4 text-xs font-semibold text-zinc-800 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50"
                >
                  Retry — missed only
                </button>
                <button
                  type="button"
                  onClick={() => void restart('full')}
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 text-xs font-semibold text-zinc-950 shadow-sm ring-1 ring-primary/25 transition hover:brightness-[0.97]"
                >
                  Start over
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </footer>
    </Shell>
  );
}
