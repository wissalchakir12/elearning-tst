'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import {
  GQL_ADD_QUIZ_QUESTION,
  GQL_COURSE_MODULES,
  GQL_COURSES,
  GQL_CREATE_COURSE,
  GQL_CREATE_COURSE_MODULE,
  GQL_CREATE_LESSON,
  GQL_CREATE_QUIZ_FOR_LESSON,
  GQL_LESSON,
  GQL_QUIZ,
} from '@/bootcamp/lib/graphql-operations';
import AdminLessonYouTubePanel from '@/bootcamp/components/admin/AdminLessonYouTubePanel';
import type { AdminLessonYouTubeInitial } from '@/bootcamp/components/admin/AdminLessonYouTubePanel';
import LessonPdfDocumentsSection, {
  type PdfDocumentRow,
} from '@/bootcamp/components/admin/LessonPdfDocumentsSection';
import AdminLessonExternalLinksPanel, {
  type ExternalLinkResourceRow,
} from '@/bootcamp/components/admin/AdminLessonExternalLinksPanel';
import AdminCourseImagePanel from '@/bootcamp/components/admin/AdminCourseImagePanel';

type Course = { id: string; title: string; description: string | null };
type ModuleRow = { id: string; title: string; order: number };
type ModuleWithLessons = ModuleRow & {
  lessons: Array<{
    id: string;
    title: string;
    youtubeVideoId?: string | null;
    videoPlaybackId?: string | null;
  }>;
};

type Banner = null | { kind: 'ok' | 'err'; text: string };

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function ProgressBar({
  value,
  label,
  tone,
}: {
  value: number;
  label?: string;
  tone?: 'primary' | 'success';
}) {
  const v = clamp(Math.round(value), 0, 100);
  const barClass =
    tone === 'success'
      ? 'bg-emerald-500'
      : 'bg-gradient-to-r from-primary to-emerald-400';

  return (
    <div className="space-y-1">
      {label ? <p className="text-xs text-zinc-600">{label}</p> : null}
      <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200">
        <div
          className={`h-full rounded-full ${barClass} transition-[width] duration-200`}
          style={{ width: `${v}%` }}
        />
      </div>
      <p className="text-xs text-zinc-600">{v}%</p>
    </div>
  );
}

function useModulesWithLessons(courseId: string) {
  const [modules, setModules] = useState<ModuleWithLessons[]>([]);

  useEffect(() => {
    if (!courseId) {
      window.setTimeout(() => setModules([]), 0);
      return;
    }
    let cancelled = false;
    graphqlJson<{ courseModules: ModuleWithLessons[] }>(GQL_COURSE_MODULES, { courseId })
      .then((data) => {
        if (cancelled) return;
        const raw = data.courseModules ?? [];
        const sorted = [...raw].sort((a, b) => a.order - b.order).map((m) => ({
          ...m,
          lessons: [...(m.lessons ?? [])].sort((a, b) =>
            a.title.localeCompare(b.title),
          ),
        }));
        setModules(sorted);
      })
      .catch(() => {
        if (!cancelled) setModules([]);
      });
    return () => {
      cancelled = true;
    };
  }, [courseId]);

  return modules;
}

function LessonSelect({
  modules,
  value,
  onChange,
  disabled,
  emptyLabel,
}: {
  modules: ModuleWithLessons[];
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
  emptyLabel: string;
}) {
  const hasLessons = modules.some((m) => m.lessons.length > 0);

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled || !hasLessons}
      className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 disabled:bg-zinc-100"
    >
      <option value="">{emptyLabel}</option>
      {modules
        .filter((m) => m.lessons.length > 0)
        .map((m) => (
          <optgroup key={m.id} label={`${m.order}. ${m.title}`}>
            {m.lessons.map((lesson) => (
              <option key={lesson.id} value={lesson.id}>
                {lesson.title}
              </option>
            ))}
          </optgroup>
        ))}
    </select>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-zinc-800">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

function SectionShell({
  title,
  subtitle,
  defaultOpen,
  children,
  badge,
}: {
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  badge?: string;
  children: React.ReactNode;
}) {
  return (
    <details
      className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:shadow-md hover:shadow-emerald-950/5"
      open={defaultOpen}
    >
      <summary className="cursor-pointer list-none px-5 py-4 outline-none transition hover:bg-zinc-50/70">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-base font-semibold text-zinc-950">{title}</p>
            {subtitle ? (
              <p className="mt-1 text-sm text-zinc-600">{subtitle}</p>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {badge ? (
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900">
                {badge}
              </span>
            ) : null}
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-500 transition group-open:rotate-180">
              <svg
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden
                className="h-4 w-4"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.25a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
          </div>
        </div>
      </summary>
      <div className="border-t border-zinc-200/80 px-5 py-5">{children}</div>
    </details>
  );
}

export default function AdminPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [banner, setBanner] = useState<Banner>(null);

  const [courseCreating, setCourseCreating] = useState(false);
  const [courseCreatedPct, setCourseCreatedPct] = useState(0);
  const [moduleCreating, setModuleCreating] = useState(false);
  const [moduleCreatedPct, setModuleCreatedPct] = useState(0);
  const [lessonCreating, setLessonCreating] = useState(false);
  const [lessonCreatedPct, setLessonCreatedPct] = useState(0);
  const [quizCreating, setQuizCreating] = useState(false);
  const [quizCreatedPct, setQuizCreatedPct] = useState(0);
  const [questionCreating, setQuestionCreating] = useState(false);
  const [questionCreatedPct, setQuestionCreatedPct] = useState(0);

  const [courseTitle, setCourseTitle] = useState('');
  const [courseDescription, setCourseDescription] = useState('');
  const [courseLevel, setCourseLevel] = useState<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'>(
    'BEGINNER',
  );
  const [courseEstimatedMinutes, setCourseEstimatedMinutes] = useState('60');
  const [courseObjectiveDraft, setCourseObjectiveDraft] = useState('');
  const [courseObjectives, setCourseObjectives] = useState<string[]>([]);
  const [courseTagDraft, setCourseTagDraft] = useState('');
  const [courseTags, setCourseTags] = useState<string[]>([]);
  const [courseNewId, setCourseNewId] = useState<string | null>(null);

  const [moduleCourseId, setModuleCourseId] = useState('');
  const [moduleTitle, setModuleTitle] = useState('');
  const [moduleOrder, setModuleOrder] = useState('1');

  const [lessonCourseId, setLessonCourseId] = useState('');
  const [lessonModuleId, setLessonModuleId] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');

  const [videoCourseId, setVideoCourseId] = useState('');
  const [videoLessonId, setVideoLessonId] = useState('');
  const emptyYoutube: AdminLessonYouTubeInitial = useMemo(
    () => ({
      youtubeUrl: null,
      youtubeVideoId: null,
      videoCompletionAtSeconds: null,
    }),
    [],
  );
  const [videoLessonSnapshot, setVideoLessonSnapshot] =
    useState<AdminLessonYouTubeInitial>(emptyYoutube);
  const [videoLessonMetaLoading, setVideoLessonMetaLoading] = useState(false);

  const [pdfCourseId, setPdfCourseId] = useState('');
  const [pdfLessonId, setPdfLessonId] = useState('');
  const [pdfLessonMetaLoading, setPdfLessonMetaLoading] = useState(false);
  const [pdfLessonDocs, setPdfLessonDocs] = useState<PdfDocumentRow[]>([]);

  const [linksCourseId, setLinksCourseId] = useState('');
  const [linksLessonId, setLinksLessonId] = useState('');
  const [linksLessonMetaLoading, setLinksLessonMetaLoading] = useState(false);
  const [linksLessonResources, setLinksLessonResources] = useState<
    ExternalLinkResourceRow[]
  >([]);

  const [quizCourseId, setQuizCourseId] = useState('');
  const [quizLessonId, setQuizLessonId] = useState('');

  const [questionCourseId, setQuestionCourseId] = useState('');
  const [questionLessonId, setQuestionLessonId] = useState('');
  const [questionQuizId, setQuestionQuizId] = useState('');
  const [questionAnswer, setQuestionAnswer] = useState('A');
  const [questionPrompt, setQuestionPrompt] = useState('');
  const [questionExplanation, setQuestionExplanation] = useState('');
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [optionC, setOptionC] = useState('');
  const [optionD, setOptionD] = useState('');

  const videoModules = useModulesWithLessons(videoCourseId);
  const pdfModules = useModulesWithLessons(pdfCourseId);
  const linksModules = useModulesWithLessons(linksCourseId);
  const quizModules = useModulesWithLessons(quizCourseId);

  const refreshVideoLessonSnapshot = useCallback(async () => {
    if (!videoLessonId) return;
    try {
      const data = await graphqlJson<{
        lesson: {
          youtubeUrl?: string | null;
          youtubeVideoId?: string | null;
          videoCompletionAtSeconds?: number | null;
        } | null;
      }>(GQL_LESSON, { id: videoLessonId });
      const l = data.lesson;
      if (!l) return;
      setVideoLessonSnapshot({
        youtubeUrl: l.youtubeUrl ?? null,
        youtubeVideoId: l.youtubeVideoId ?? null,
        videoCompletionAtSeconds: l.videoCompletionAtSeconds ?? null,
      });
    } catch {
      /* ignore */
    }
  }, [videoLessonId]);

  const refreshPdfLessonSnapshot = useCallback(async () => {
    if (!pdfLessonId) return;
    try {
      const data = await graphqlJson<{ lesson: { pdfDocuments?: PdfDocumentRow[] } | null }>(
        GQL_LESSON,
        { id: pdfLessonId },
      );
      const l = data.lesson;
      if (!l) return;
      setPdfLessonDocs(l.pdfDocuments ?? []);
    } catch {
      /* ignore */
    }
  }, [pdfLessonId]);

  const refreshLinksLessonSnapshot = useCallback(async () => {
    if (!linksLessonId) return;
    try {
      const data = await graphqlJson<{
        lesson: { resources?: ExternalLinkResourceRow[] } | null;
      }>(GQL_LESSON, { id: linksLessonId });
      const l = data.lesson;
      if (!l) return;
      setLinksLessonResources(l.resources ?? []);
    } catch {
      /* ignore */
    }
  }, [linksLessonId]);

  useEffect(() => {
    if (!videoLessonId) {
      window.setTimeout(() => setVideoLessonSnapshot(emptyYoutube), 0);
      return;
    }
    let cancelled = false;
    window.setTimeout(() => {
      if (!cancelled) setVideoLessonMetaLoading(true);
    }, 0);
    void graphqlJson<{
      lesson: {
        youtubeUrl?: string | null;
        youtubeVideoId?: string | null;
        videoCompletionAtSeconds?: number | null;
      } | null;
    }>(GQL_LESSON, { id: videoLessonId })
      .then((data) => {
        if (cancelled) return;
        const l = data.lesson;
        if (!l) {
          setVideoLessonSnapshot(emptyYoutube);
          return;
        }
        setVideoLessonSnapshot({
          youtubeUrl: l.youtubeUrl ?? null,
          youtubeVideoId: l.youtubeVideoId ?? null,
          videoCompletionAtSeconds: l.videoCompletionAtSeconds ?? null,
        });
      })
      .catch(() => {
        if (!cancelled) setVideoLessonSnapshot(emptyYoutube);
      })
      .finally(() => {
        if (!cancelled) setVideoLessonMetaLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [videoLessonId, emptyYoutube]);

  useEffect(() => {
    if (!pdfLessonId) {
      window.setTimeout(() => setPdfLessonDocs([]), 0);
      return;
    }
    let cancelled = false;
    window.setTimeout(() => {
      if (!cancelled) setPdfLessonMetaLoading(true);
    }, 0);
    void graphqlJson<{ lesson: { pdfDocuments?: PdfDocumentRow[] } | null }>(GQL_LESSON, {
      id: pdfLessonId,
    })
      .then((data) => {
        if (cancelled || !data.lesson) return;
        setPdfLessonDocs(data.lesson.pdfDocuments ?? []);
      })
      .catch(() => {
        if (!cancelled) setPdfLessonDocs([]);
      })
      .finally(() => {
        if (!cancelled) setPdfLessonMetaLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [pdfLessonId]);

  useEffect(() => {
    if (!linksLessonId) {
      window.setTimeout(() => setLinksLessonResources([]), 0);
      return;
    }
    let cancelled = false;
    window.setTimeout(() => {
      if (!cancelled) setLinksLessonMetaLoading(true);
    }, 0);
    void graphqlJson<{
      lesson: { resources?: ExternalLinkResourceRow[] } | null;
    }>(GQL_LESSON, { id: linksLessonId })
      .then((data) => {
        if (cancelled || !data.lesson) return;
        setLinksLessonResources(data.lesson.resources ?? []);
      })
      .catch(() => {
        if (!cancelled) setLinksLessonResources([]);
      })
      .finally(() => {
        if (!cancelled) setLinksLessonMetaLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [linksLessonId]);
  const questionModules = useModulesWithLessons(questionCourseId);

  const loadCourses = useCallback(async () => {
    try {
      const data = await graphqlJson<{ courses: Course[] }>(GQL_COURSES, {});
      setCourses(data.courses ?? []);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    window.setTimeout(() => {
      void loadCourses();
    }, 0);
  }, [loadCourses]);

  const lessonModules = useModulesWithLessons(lessonCourseId);

  useEffect(() => {
    if (!questionLessonId) {
      window.setTimeout(() => setQuestionQuizId(''), 0);
      return;
    }
    let cancelled = false;
    graphqlJson<{ quiz: { id: string } | null }>(GQL_QUIZ, { lessonId: questionLessonId })
      .then((data) => {
        if (cancelled) return;
        setQuestionQuizId(data.quiz?.id ?? '');
      })
      .catch(() => {
        if (!cancelled) setQuestionQuizId('');
      });
    return () => {
      cancelled = true;
    };
  }, [questionLessonId]);

  const show = (kind: 'ok' | 'err', text: string) => {
    setBanner({ kind, text });
    if (kind === 'ok') {
      window.setTimeout(() => setBanner(null), 6000);
    }
  };

  const animateSuccess = (setPct: (n: number) => void) => {
    setPct(0);
    let n = 0;
    const id = window.setInterval(() => {
      n = Math.min(100, n + 8);
      setPct(n);
      if (n >= 100) window.clearInterval(id);
    }, 30);
    window.setTimeout(() => setPct(0), 2500);
  };

  const builtQuestionText = useMemo(() => {
    const prompt = questionPrompt.trim();
    const a = optionA.trim();
    const b = optionB.trim();
    const c = optionC.trim();
    const d = optionD.trim();
    const lines = [prompt, a && `(A) ${a}`, b && `(B) ${b}`, c && `(C) ${c}`, d && `(D) ${d}`].filter(
      Boolean,
    );
    return lines.join('\n');
  }, [questionPrompt, optionA, optionB, optionC, optionD]);

  const submitCourse = async () => {
    setBanner(null);
    setCourseCreating(true);
    try {
      const data = await graphqlJson<{ createCourse: { id?: string } }>(GQL_CREATE_COURSE, {
        title: courseTitle,
        description: courseDescription || null,
        level: courseLevel,
        estimatedDurationMinutes: courseEstimatedMinutes.trim()
          ? Number(courseEstimatedMinutes)
          : null,
        objectives: courseObjectives,
        tags: courseTags,
      });
      const parsed = data.createCourse as { id?: string };
      const id = parsed?.id?.trim() ? parsed.id : null;
      setCourseNewId(id);
      show('ok', `Course created: ${id ?? JSON.stringify(parsed)}`);
      setCourseTitle('');
      setCourseDescription('');
      setCourseLevel('BEGINNER');
      setCourseEstimatedMinutes('60');
      setCourseObjectiveDraft('');
      setCourseObjectives([]);
      setCourseTagDraft('');
      setCourseTags([]);
      void loadCourses();
      animateSuccess(setCourseCreatedPct);
    } catch (e) {
      show('err', e instanceof Error ? e.message : 'Request failed');
    }
    setCourseCreating(false);
  };

  const submitModule = async () => {
    setBanner(null);
    if (!moduleCourseId) {
      show('err', 'Select a course');
      return;
    }
    setModuleCreating(true);
    try {
      const data = await graphqlJson<{ createCourseModule: unknown }>(
        GQL_CREATE_COURSE_MODULE,
        {
          courseId: moduleCourseId,
          title: moduleTitle,
          order: Number(moduleOrder),
        },
      );
      show('ok', `Module created: ${JSON.stringify(data.createCourseModule)}`);
      setModuleTitle('');
      setModuleOrder('1');
      animateSuccess(setModuleCreatedPct);
    } catch (e) {
      show('err', e instanceof Error ? e.message : 'Request failed');
    }
    setModuleCreating(false);
  };

  const submitLesson = async () => {
    setBanner(null);
    if (!lessonModuleId) {
      show('err', 'Select a module');
      return;
    }
    setLessonCreating(true);
    try {
      const data = await graphqlJson<{ createLesson: unknown }>(GQL_CREATE_LESSON, {
        moduleId: lessonModuleId,
        title: lessonTitle,
      });
      show('ok', `Lesson created: ${JSON.stringify(data.createLesson)}`);
      setLessonTitle('');
      animateSuccess(setLessonCreatedPct);
    } catch (e) {
      show('err', e instanceof Error ? e.message : 'Request failed');
    }
    setLessonCreating(false);
  };

  const submitQuiz = async () => {
    setBanner(null);
    if (!quizLessonId.trim()) {
      show('err', 'Choose a lesson');
      return;
    }
    setQuizCreating(true);
    try {
      const data = await graphqlJson<{ createQuizForLesson: unknown }>(
        GQL_CREATE_QUIZ_FOR_LESSON,
        { lessonId: quizLessonId.trim() },
      );
      show(
        'ok',
        `Quiz ready (create may return existing): ${JSON.stringify(data.createQuizForLesson)}`,
      );
      animateSuccess(setQuizCreatedPct);
    } catch (e) {
      show('err', e instanceof Error ? e.message : 'Request failed');
    }
    setQuizCreating(false);
  };

  const submitQuestion = async () => {
    setBanner(null);
    if (!questionQuizId.trim()) {
      show(
        'err',
        'This lesson has no quiz yet (or you are not signed in). Create the quiz above first, then re-select the lesson.',
      );
      return;
    }
    if (!builtQuestionText.trim()) {
      show('err', 'Question prompt and answers are required');
      return;
    }
    setQuestionCreating(true);
    const answerChoices = {
      choices: (['A', 'B', 'C', 'D'] as const)
        .map((id) => ({
          id,
          text:
            (id === 'A'
              ? optionA
              : id === 'B'
                ? optionB
                : id === 'C'
                  ? optionC
                  : optionD
            ).trim(),
        }))
        .filter((c) => c.text !== ''),
    };
    try {
      await graphqlJson<{ addQuizQuestion: unknown }>(GQL_ADD_QUIZ_QUESTION, {
        quizId: questionQuizId.trim(),
        questionText: builtQuestionText,
        correctAnswer: questionAnswer,
        explanation: questionExplanation.trim() ? questionExplanation.trim() : null,
        answerChoices,
      });
      show('ok', 'Question added.');
      setQuestionPrompt('');
      setQuestionExplanation('');
      setOptionA('');
      setOptionB('');
      setOptionC('');
      setOptionD('');
      setQuestionAnswer('A');
      animateSuccess(setQuestionCreatedPct);
    } catch (e) {
      show('err', e instanceof Error ? e.message : 'Request failed');
    }
    setQuestionCreating(false);
  };

  const courseSelect = (
    value: string,
    onChange: (v: string) => void,
    id: string,
  ) => (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950"
    >
      <option value="">— Select —</option>
      {courses.map((c) => (
        <option key={c.id} value={c.id}>
          {c.title}
        </option>
      ))}
    </select>
  );

  return (
    <div className="relative mx-auto w-full max-w-6xl px-4 py-2 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-x-0 -top-10 h-64 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-64 w-[900px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(16,185,129,0.20),transparent_70%)]" />
        <div className="absolute -left-32 top-10 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.16),transparent_70%)] blur-2xl" />
        <div className="absolute -right-32 top-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.16),transparent_70%)] blur-2xl" />
      </div>

      <div className="relative mb-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary/90">
          Admin console
        </p>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
              Manage content
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-zinc-600">
              Create courses, modules, lessons, PDFs, external links and quizzes. 
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/bootcamp/admin/courses"
              className="inline-flex h-10 items-center justify-center rounded-md border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-950 shadow-sm transition hover:-translate-y-0.5 hover:bg-zinc-50"
            >
              Catalog
            </Link>
            <Link
              href="/bootcamp/admin/users"
              className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-zinc-950 shadow-sm transition hover:-translate-y-0.5 hover:brightness-95"
            >
              Learners
            </Link>
          </div>
        </div>
      </div>

      {banner ? (
        <div
          className={
            banner.kind === 'ok'
              ? 'mb-6 rounded-2xl border border-emerald-200/70 bg-emerald-50/60 px-5 py-4 text-sm text-emerald-950 shadow-sm'
              : 'mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900 shadow-sm'
          }
        >
          {banner.text}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <SectionShell
            title="New course"
            subtitle="Create a course: level, duration, objectives, and tags."
            defaultOpen
            badge="Start here"
          >
          <Field label="Title">
            <input
              value={courseTitle}
              onChange={(e) => setCourseTitle(e.target.value)}
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
              placeholder="e.g. Agentic AI Bootcamp"
            />
          </Field>
          <Field label="Description (optional)">
            <textarea
              value={courseDescription}
              onChange={(e) => setCourseDescription(e.target.value)}
              rows={2}
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
            />
          </Field>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Level (required)">
              <select
                value={courseLevel}
                onChange={(e) =>
                  setCourseLevel(e.target.value as 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED')
                }
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
              >
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </Field>
            <Field label="Estimated duration (minutes)">
              <input
                type="number"
                min={1}
                value={courseEstimatedMinutes}
                onChange={(e) => setCourseEstimatedMinutes(e.target.value)}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
                placeholder="e.g. 90"
              />
            </Field>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-gradient-to-b from-zinc-50 to-white p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-600">Objectives</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {courseObjectives.length === 0 ? (
                <p className="text-sm text-zinc-500">No objectives yet.</p>
              ) : (
                courseObjectives.map((o, idx) => (
                  <button
                    key={`${o}-${idx}`}
                    type="button"
                    onClick={() =>
                      setCourseObjectives((prev) => prev.filter((_, i) => i !== idx))
                    }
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
                value={courseObjectiveDraft}
                onChange={(e) => setCourseObjectiveDraft(e.target.value)}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
                placeholder="e.g. Be able to build a NestJS API"
              />
              <button
                type="button"
                onClick={() => {
                  const v = courseObjectiveDraft.trim();
                  if (!v) return;
                  setCourseObjectives((prev) => [...prev, v]);
                  setCourseObjectiveDraft('');
                }}
                className="inline-flex h-10 items-center justify-center rounded-md bg-white px-4 text-sm font-semibold text-zinc-950 shadow-sm ring-1 ring-zinc-200 transition hover:-translate-y-0.5 hover:bg-zinc-50 active:translate-y-0"
              >
                Add
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-gradient-to-b from-zinc-50 to-white p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-600">
              Tags (use `sujet:` prefix)
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Example: <code className="rounded bg-white px-1">sujet:marketing</code>
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {courseTags.length === 0 ? (
                <p className="text-sm text-zinc-500">No tags yet.</p>
              ) : (
                courseTags.map((t, idx) => (
                  <button
                    key={`${t}-${idx}`}
                    type="button"
                    onClick={() => setCourseTags((prev) => prev.filter((_, i) => i !== idx))}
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
                value={courseTagDraft}
                onChange={(e) => setCourseTagDraft(e.target.value)}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
                placeholder="e.g. sujet:ai"
              />
              <button
                type="button"
                onClick={() => {
                  const v = courseTagDraft.trim();
                  if (!v) return;
                  setCourseTags((prev) => [...prev, v]);
                  setCourseTagDraft('');
                }}
                className="inline-flex h-10 items-center justify-center rounded-md bg-white px-4 text-sm font-semibold text-zinc-950 shadow-sm ring-1 ring-zinc-200 transition hover:-translate-y-0.5 hover:bg-zinc-50 active:translate-y-0"
              >
                Add
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void submitCourse()}
            disabled={courseCreating}
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-zinc-950 shadow-sm transition hover:-translate-y-0.5 hover:brightness-95 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {courseCreating ? 'Creating…' : 'Create course'}
          </button>
          {courseCreatedPct > 0 ? (
            <ProgressBar value={courseCreatedPct} label="Created" tone="success" />
          ) : null}

          {courseNewId ? (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3">
              <p className="text-sm font-medium text-amber-950">
                Image required to finish the course
              </p>
              <p className="mt-1 text-xs text-amber-900/80">
                Upload an image (jpg/png/webp, max 5MB). Auto square crop.
              </p>
              <div className="mt-3">
                <AdminCourseImagePanel
                  courseId={courseNewId}
                  required
                  onUploaded={() => show('ok', 'Image saved.')}
                />
              </div>
            </div>
          ) : null}
          </SectionShell>

          <SectionShell
            title="New module"
            subtitle="Add a module to a course."
          >
          <Field label="Course">
            {courseSelect(moduleCourseId, setModuleCourseId, 'module-course')}
          </Field>
          <Field label="Module title">
            <input
              value={moduleTitle}
              onChange={(e) => setModuleTitle(e.target.value)}
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
            />
          </Field>
          <Field label="Order (number)">
            <input
              type="number"
              value={moduleOrder}
              onChange={(e) => setModuleOrder(e.target.value)}
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15 sm:max-w-[120px]"
              min={0}
            />
          </Field>
          <button
            type="button"
            onClick={() => void submitModule()}
            disabled={moduleCreating}
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-zinc-950 shadow-sm transition hover:-translate-y-0.5 hover:brightness-95 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {moduleCreating ? 'Creating…' : 'Create module'}
          </button>
          {moduleCreatedPct > 0 ? (
            <ProgressBar value={moduleCreatedPct} label="Created" tone="success" />
          ) : null}
          </SectionShell>

          <SectionShell
            title="New lesson"
            subtitle="Create a lesson in a module."
          >
          <Field label="Course">
            <select
              id="lesson-course"
              value={lessonCourseId}
              onChange={(e) => {
                setLessonCourseId(e.target.value);
                setLessonModuleId('');
              }}
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
            >
              <option value="">— Select —</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Module">
            <select
              value={lessonModuleId}
              onChange={(e) => setLessonModuleId(e.target.value)}
              disabled={!lessonCourseId || lessonModules.length === 0}
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15 disabled:bg-zinc-100"
            >
              <option value="">
                {!lessonCourseId
                  ? '— Select a course first —'
                  : lessonModules.length === 0
                    ? '— No modules —'
                    : '— Select module —'}
              </option>
              {lessonModules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.order}. {m.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Lesson title">
            <input
              value={lessonTitle}
              onChange={(e) => setLessonTitle(e.target.value)}
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
            />
          </Field>
          <button
            type="button"
            onClick={() => void submitLesson()}
            disabled={lessonCreating}
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-zinc-950 shadow-sm transition hover:-translate-y-0.5 hover:brightness-95 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {lessonCreating ? 'Creating…' : 'Create lesson'}
          </button>
          {lessonCreatedPct > 0 ? (
            <ProgressBar value={lessonCreatedPct} label="Created" tone="success" />
          ) : null}
          </SectionShell>

          <SectionShell
            title="YouTube video (quick)"
            subtitle="Attach a YouTube video + completion timestamp."
          >
          <Field label="Course">
            <select
              id="video-course"
              value={videoCourseId}
              onChange={(e) => {
                setVideoCourseId(e.target.value);
                setVideoLessonId('');
              }}
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
            >
              <option value="">— Select —</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Lesson">
            <LessonSelect
              modules={videoModules}
              value={videoLessonId}
              onChange={setVideoLessonId}
              disabled={!videoCourseId}
              emptyLabel={
                !videoCourseId
                  ? '— Select a course first —'
                  : videoModules.length === 0
                    ? '— No modules —'
                    : '— Choose a lesson —'
              }
            />
          </Field>
          {videoLessonMetaLoading ? (
            <p className="text-sm text-zinc-600">Loading lesson…</p>
          ) : videoLessonId ? (
            <AdminLessonYouTubePanel
              lessonId={videoLessonId}
              initial={videoLessonSnapshot}
              onUpdated={async () => {
                await refreshVideoLessonSnapshot();
                show('ok', 'Video saved.');
              }}
            />
          ) : (
            <p className="text-sm text-zinc-500">Select a lesson to show the form.</p>
          )}
          </SectionShell>

          <SectionShell
            title="PDFs (quick)"
            subtitle="Add/remove PDFs on a lesson."
          >
          <Field label="Course">
            <select
              id="pdf-course"
              value={pdfCourseId}
              onChange={(e) => {
                setPdfCourseId(e.target.value);
                setPdfLessonId('');
              }}
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
            >
              <option value="">— Select —</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Lesson">
            <LessonSelect
              modules={pdfModules}
              value={pdfLessonId}
              onChange={setPdfLessonId}
              disabled={!pdfCourseId}
              emptyLabel={
                !pdfCourseId
                  ? '— Select a course first —'
                  : pdfModules.length === 0
                    ? '— No modules —'
                    : '— Choose a lesson —'
              }
            />
          </Field>

          {pdfLessonMetaLoading ? (
            <p className="text-sm text-zinc-600">Loading lesson…</p>
          ) : pdfLessonId ? (
            <LessonPdfDocumentsSection
              lessonId={pdfLessonId}
              documents={pdfLessonDocs}
              onRefresh={refreshPdfLessonSnapshot}
            />
          ) : (
            <p className="text-sm text-zinc-500">Select a lesson to show the form.</p>
          )}
          </SectionShell>

          <SectionShell
            title="External links (quick)"
            subtitle="Add external links to a lesson."
          >
          <Field label="Course">
            <select
              id="links-course"
              value={linksCourseId}
              onChange={(e) => {
                setLinksCourseId(e.target.value);
                setLinksLessonId('');
              }}
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
            >
              <option value="">— Select —</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Lesson">
            <LessonSelect
              modules={linksModules}
              value={linksLessonId}
              onChange={setLinksLessonId}
              disabled={!linksCourseId}
              emptyLabel={
                !linksCourseId
                  ? '— Select a course first —'
                  : linksModules.length === 0
                    ? '— No modules —'
                    : '— Choose a lesson —'
              }
            />
          </Field>

          {linksLessonMetaLoading ? (
            <p className="text-sm text-zinc-600">Loading lesson…</p>
          ) : linksLessonId ? (
            <AdminLessonExternalLinksPanel
              lessonId={linksLessonId}
              initialResources={(linksLessonResources ?? []).filter(
                (r) => r.type === 'EXTERNAL_LINK',
              )}
              onUpdated={async () => {
                await refreshLinksLessonSnapshot();
                show('ok', 'Link saved.');
              }}
            />
          ) : (
            <p className="text-sm text-zinc-500">Select a lesson to show the form.</p>
          )}
          </SectionShell>

          <SectionShell
            title="Quiz (quick)"
            subtitle="Create or open a quiz for a lesson."
          >
          <Field label="Course">
            <select
              id="quiz-course"
              value={quizCourseId}
              onChange={(e) => {
                setQuizCourseId(e.target.value);
                setQuizLessonId('');
              }}
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
            >
              <option value="">— Select —</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Lesson">
            <LessonSelect
              modules={quizModules}
              value={quizLessonId}
              onChange={setQuizLessonId}
              disabled={!quizCourseId}
              emptyLabel={
                !quizCourseId
                  ? '— Select a course first —'
                  : quizModules.length === 0
                    ? '— No modules —'
                    : '— Choose a lesson —'
              }
            />
          </Field>
          <button
            type="button"
            onClick={() => void submitQuiz()}
            disabled={quizCreating}
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-zinc-950 shadow-sm transition hover:-translate-y-0.5 hover:brightness-95 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {quizCreating ? 'Creating…' : 'Create / open quiz'}
          </button>
          {quizCreatedPct > 0 ? (
            <ProgressBar value={quizCreatedPct} label="Done" tone="success" />
          ) : null}
          </SectionShell>

          <SectionShell
            title="Quiz question"
            subtitle="Add a question to a lesson quiz."
          >
          <Field label="Course">
            <select
              id="question-course"
              value={questionCourseId}
              onChange={(e) => {
                setQuestionCourseId(e.target.value);
                setQuestionLessonId('');
                setQuestionQuizId('');
              }}
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
            >
              <option value="">— Select —</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Lesson">
            <LessonSelect
              modules={questionModules}
              value={questionLessonId}
              onChange={setQuestionLessonId}
              disabled={!questionCourseId}
              emptyLabel={
                !questionCourseId
                  ? '— Select a course first —'
                  : questionModules.length === 0
                    ? '— No modules —'
                    : '— Choose a lesson —'
              }
            />
          </Field>
          <Field label="Quiz (auto)">
            <input
              readOnly
              value={questionQuizId || '—'}
              className="w-full rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-sm text-zinc-600"
            />
          </Field>
          <Field label="Question prompt">
            <textarea
              value={questionPrompt}
              onChange={(e) => setQuestionPrompt(e.target.value)}
              rows={3}
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
              placeholder="e.g. 2 + 2 = ?"
            />
          </Field>
          <Field label="Explanation (feedback shown after submit)">
            <textarea
              value={questionExplanation}
              onChange={(e) => setQuestionExplanation(e.target.value)}
              rows={3}
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
              placeholder="Explain why the correct answer is correct (and common mistakes)."
            />
          </Field>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Answer A">
              <input
                value={optionA}
                onChange={(e) => setOptionA(e.target.value)}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
                placeholder="e.g. 3"
              />
            </Field>
            <Field label="Answer B">
              <input
                value={optionB}
                onChange={(e) => setOptionB(e.target.value)}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
                placeholder="e.g. 4"
              />
            </Field>
            <Field label="Answer C">
              <input
                value={optionC}
                onChange={(e) => setOptionC(e.target.value)}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
                placeholder="e.g. 5"
              />
            </Field>
            <Field label="Answer D">
              <input
                value={optionD}
                onChange={(e) => setOptionD(e.target.value)}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15"
                placeholder="e.g. 6"
              />
            </Field>
          </div>
          <Field label="Correct answer">
            <select
              value={questionAnswer}
              onChange={(e) => setQuestionAnswer(e.target.value)}
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/15 sm:max-w-[120px]"
            >
              {(['A', 'B', 'C', 'D'] as const).map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </Field>
          <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-600">
              Final payload preview
            </p>
            <pre className="mt-2 overflow-x-auto text-xs text-zinc-800">
{JSON.stringify(
  {
    quizId: questionQuizId || '(auto)',
    questionText: builtQuestionText,
    correctAnswer: questionAnswer,
    explanation: questionExplanation.trim() ? questionExplanation.trim() : null,
  },
  null,
  2,
)}
            </pre>
          </div>
          <button
            type="button"
            onClick={() => void submitQuestion()}
            disabled={questionCreating}
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-zinc-950 shadow-sm transition hover:-translate-y-0.5 hover:brightness-95 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {questionCreating ? 'Adding…' : 'Add question'}
          </button>
          {questionCreatedPct > 0 ? (
            <ProgressBar value={questionCreatedPct} label="Added" tone="success" />
          ) : null}
          </SectionShell>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Tips</p>
            <p className="mt-2 text-sm font-medium text-zinc-900">Recommended workflow</p>
            <ol className="mt-2 space-y-2 text-sm text-zinc-600">
              <li>1) Create a course</li>
              <li>2) Upload the required image</li>
              <li>3) Create modules + lessons</li>
              <li>4) Add videos / PDFs / links</li>
              <li>5) Create a quiz + questions</li>
            </ol>
            <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-600">
                Shortcuts
              </p>
              <div className="mt-2 flex flex-col gap-2">
                <Link
                  href="/bootcamp/admin/courses"
                  className="inline-flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-900 transition hover:bg-zinc-50"
                >
                  Courses
                  <span className="text-zinc-400">→</span>
                </Link>
                <Link
                  href="/bootcamp/admin/users"
                  className="inline-flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-900 transition hover:bg-zinc-50"
                >
                  Learners
                  <span className="text-zinc-400">→</span>
                </Link>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-gradient-to-b from-white to-zinc-50 p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Where to edit
            </p>
            <p className="mt-2 text-sm text-zinc-600">
              For a more comfortable editing experience (modules/bootcamp/lessons), use the Courses page.
            </p>
            <Link
              href="/bootcamp/admin/courses"
              className="mt-3 inline-flex h-10 items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800"
            >
              Open Courses
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
