'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import {
  GQL_CREATE_QUIZ_FOR_LESSON,
  GQL_DELETE_QUIZ_QUESTION,
  GQL_QUIZ,
  GQL_UPDATE_QUIZ_QUESTION,
} from '@/bootcamp/lib/graphql-operations';
import { useConfirm } from '@/bootcamp/components/ConfirmDialogProvider';

type Question = {
  id: string;
  questionText: string;
  correctAnswer: string;
  explanation?: string | null;
  answerChoices?: unknown;
};

type QuizResponse = {
  id: string;
  lessonId: string;
  questions: Question[];
} | null;

type ParsedQuestion = {
  prompt: string;
  A: string;
  B: string;
  C: string;
  D: string;
  explanation: string;
};

function parseQuestionText(text: string): ParsedQuestion {
  const lines = (text ?? '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const prompt = lines[0] ?? '';
  const out: ParsedQuestion = { prompt, A: '', B: '', C: '', D: '', explanation: '' };
  for (const line of lines.slice(1)) {
    const m = line.match(/^\((A|B|C|D)\)\s*(.*)$/i);
    if (!m) continue;
    const key = m[1].toUpperCase() as 'A' | 'B' | 'C' | 'D';
    out[key] = m[2] ?? '';
  }
  return out;
}

function buildQuestionText(p: ParsedQuestion): string {
  const prompt = p.prompt.trim();
  const a = p.A.trim();
  const b = p.B.trim();
  const c = p.C.trim();
  const d = p.D.trim();
  return [prompt, a && `(A) ${a}`, b && `(B) ${b}`, c && `(C) ${c}`, d && `(D) ${d}`]
    .filter(Boolean)
    .join('\n');
}

function buildAnswerChoicesJson(p: ParsedQuestion) {
  return {
    choices: (['A', 'B', 'C', 'D'] as const)
      .map((id) => ({ id, text: (p[id] ?? '').trim() }))
      .filter((c) => c.text !== ''),
  };
}

export default function AdminEditQuizPage() {
  const confirm = useConfirm();
  const params = useParams<{ lessonId: string }>();
  const lessonId = params.lessonId;

  const [quiz, setQuiz] = useState<QuizResponse>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [draftByQuestionId, setDraftByQuestionId] = useState<Record<string, ParsedQuestion>>({});
  const [correctByQuestionId, setCorrectByQuestionId] = useState<Record<string, string>>({});

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = await graphqlJson<{ quiz: QuizResponse }>(GQL_QUIZ, { lessonId });
      const data = payload.quiz ?? null;
      setQuiz(data);

      const nextDrafts: Record<string, ParsedQuestion> = {};
      const nextCorrect: Record<string, string> = {};
      for (const q of data?.questions ?? []) {
        const parsed = parseQuestionText(q.questionText);
        parsed.explanation = (q.explanation ?? '').toString();
        nextDrafts[q.id] = parsed;
        nextCorrect[q.id] = q.correctAnswer ?? 'A';
      }
      setDraftByQuestionId(nextDrafts);
      setCorrectByQuestionId(nextCorrect);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
      setQuiz(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId]);

  const ensureQuiz = async () => {
    setBusy(true);
    setError(null);
    try {
      await graphqlJson<{ createQuizForLesson: unknown }>(GQL_CREATE_QUIZ_FOR_LESSON, {
        lessonId,
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  const saveQuestion = async (questionId: string) => {
    if (!quiz) return;
    const draft = draftByQuestionId[questionId];
    const correct = (correctByQuestionId[questionId] ?? 'A').trim();
    const questionText = buildQuestionText(draft ?? { prompt: '', A: '', B: '', C: '', D: '' });
    const explanation = (draft?.explanation ?? '').trim();
    const answerChoices = buildAnswerChoicesJson(draft ?? { prompt: '', A: '', B: '', C: '', D: '', explanation: '' });
    if (!questionText.trim()) return;

    setBusy(true);
    setError(null);
    try {
      await graphqlJson<{ updateQuizQuestion: unknown }>(GQL_UPDATE_QUIZ_QUESTION, {
        quizId: quiz.id,
        questionId,
        questionText,
        correctAnswer: correct,
        explanation: explanation || null,
        answerChoices,
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  const deleteQuestion = async (questionId: string) => {
    if (!quiz) return;
    const ok = await confirm({
      title: 'Delete this question?',
      description: 'Learners will no longer see this question in the quiz. Quiz scores that already include it may be affected.',
      confirmLabel: 'Delete question',
      tone: 'danger',
    });
    if (!ok) return;

    setBusy(true);
    setError(null);
    try {
      await graphqlJson<{ deleteQuizQuestion: unknown }>(GQL_DELETE_QUIZ_QUESTION, {
        quizId: quiz.id,
        questionId,
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  const backHref = `/bootcamp/admin/lessons/${lessonId}/edit`;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-2 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <Link href={backHref} className="inline-flex items-center gap-2 text-sm text-zinc-600 underline">
          ← Back
        </Link>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading || busy}
          className="text-sm text-zinc-600 underline decoration-zinc-300 underline-offset-2 hover:text-zinc-950 disabled:opacity-60"
        >
          Refresh
        </button>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-4 sm:p-6">
        <p className="text-xs font-medium uppercase tracking-wide text-primary/90">Edit quiz</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
          Lesson quiz
        </h1>

        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}

        {loading ? (
          <p className="mt-4 text-sm text-zinc-600">Loading…</p>
        ) : !quiz ? (
          <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-sm text-zinc-700">No quiz yet for this lesson.</p>
            <button
              type="button"
              onClick={() => void ensureQuiz()}
              disabled={busy}
              className="mt-3 inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-zinc-950 hover:brightness-95 disabled:opacity-60"
            >
              {busy ? 'Creating…' : 'Create quiz'}
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {quiz.questions.length === 0 ? (
              <p className="text-sm text-zinc-600">
                No questions yet. Add questions from the “Manage content” page for now.
              </p>
            ) : (
              quiz.questions.map((q, idx) => {
                const draft = draftByQuestionId[q.id] ?? parseQuestionText(q.questionText);
                const correct = correctByQuestionId[q.id] ?? q.correctAnswer ?? 'A';
                return (
                  <section key={q.id} className="rounded-lg border border-zinc-200 p-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <h2 className="text-sm font-semibold text-zinc-950">Question {idx + 1}</h2>
                      <p className="text-xs font-mono text-zinc-500">{q.id}</p>
                    </div>

                    <div className="mt-3 space-y-3">
                      <label className="block">
                        <span className="text-sm font-medium text-zinc-800">Prompt</span>
                        <textarea
                          value={draft.prompt}
                          onChange={(e) =>
                            setDraftByQuestionId((prev) => ({
                              ...prev,
                              [q.id]: { ...draft, prompt: e.target.value },
                            }))
                          }
                          rows={2}
                          className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                        />
                      </label>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {(['A', 'B', 'C', 'D'] as const).map((k) => (
                          <label key={k} className="block">
                            <span className="text-sm font-medium text-zinc-800">Answer {k}</span>
                            <input
                              value={draft[k]}
                              onChange={(e) =>
                                setDraftByQuestionId((prev) => ({
                                  ...prev,
                                  [q.id]: { ...draft, [k]: e.target.value },
                                }))
                              }
                              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                            />
                          </label>
                        ))}
                      </div>

                      <label className="block">
                        <span className="text-sm font-medium text-zinc-800">Explanation (feedback)</span>
                        <textarea
                          value={draft.explanation ?? ''}
                          onChange={(e) =>
                            setDraftByQuestionId((prev) => ({
                              ...prev,
                              [q.id]: { ...draft, explanation: e.target.value },
                            }))
                          }
                          rows={3}
                          className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                        />
                      </label>

                      <label className="block">
                        <span className="text-sm font-medium text-zinc-800">Correct answer</span>
                        <select
                          value={correct}
                          onChange={(e) =>
                            setCorrectByQuestionId((prev) => ({ ...prev, [q.id]: e.target.value }))
                          }
                          className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm sm:max-w-[120px]"
                        >
                          {(['A', 'B', 'C', 'D'] as const).map((k) => (
                            <option key={k} value={k}>
                              {k}
                            </option>
                          ))}
                        </select>
                      </label>

                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <button
                          type="button"
                          onClick={() => void saveQuestion(q.id)}
                          disabled={busy}
                          className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-zinc-950 hover:brightness-95 disabled:opacity-60"
                        >
                          {busy ? 'Saving…' : 'Save question'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteQuestion(q.id)}
                          disabled={busy}
                          className="inline-flex h-10 items-center justify-center rounded-md border border-zinc-300 bg-white px-4 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </section>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}

