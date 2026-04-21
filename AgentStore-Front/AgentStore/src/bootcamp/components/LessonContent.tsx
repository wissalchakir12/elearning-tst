'use client';

import LessonYoutubeWithProgress from '@/bootcamp/components/LessonYoutubeWithProgress';
import LessonQuiz from '@/bootcamp/components/LessonQuiz';
import LessonPdfLearnerPanel from '@/bootcamp/components/LessonPdfLearnerPanel';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { fetchMe } from '@/bootcamp/lib/auth';
import { graphqlJson } from '@/bootcamp/lib/graphql';
import {
  GQL_SYNC_LESSON_PROGRESS,
  GQL_TRACK_LESSON_RESOURCE_CLICK,
} from '@/bootcamp/lib/graphql-operations';
import type { LessonSegment } from '@/bootcamp/lib/lesson-segments';
import { getLessonSegmentItems } from '@/bootcamp/lib/lesson-segments';

type ExternalLinkResource = {
  id: string;
  type: 'EXTERNAL_LINK';
  title: string;
  url: string;
  openMode: 'NEW_TAB';
  sortOrder: number;
};

export type LessonContentData = {
  id: string;
  title: string;
  /** @deprecated Mux; prefer youtubeVideoId */
  videoPlaybackId?: string | null;
  youtubeVideoId?: string | null;
  videoCompletionAtSeconds?: number | null;
  module: { id?: string; title: string; courseId: string; order?: number } | null;
  quiz: { id: string; questionCount?: number } | null;
  pdfDocuments?: Array<{
    id: string;
    title: string;
    sortOrder: number;
    sizeBytes: number;
  }>;
  resources?: ExternalLinkResource[];
};

export default function LessonContent({
  lesson,
  prevHref,
  nextHref,
  activeSegment,
  activePdfDocumentId,
  showSegmentSwitcher,
  buildSegmentHref,
  onSelectPdfDocument,
}: {
  lesson: LessonContentData;
  prevHref?: string | null;
  nextHref?: string | null;
  activeSegment: LessonSegment;
  activePdfDocumentId: string | null;
  /** When true, show top tabs (e.g. full lesson page). Course page uses sidebar instead. */
  showSegmentSwitcher: boolean;
  buildSegmentHref: (
    segment: LessonSegment,
    pdfDocId: string | null,
  ) => string;
  onSelectPdfDocument?: (documentId: string) => void;
}) {
  const segmentItems = getLessonSegmentItems(lesson);
  const emptyLesson = segmentItems.length === 0;
  const [clicked, setClicked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let cancelled = false;
    void fetchMe()
      .then((me) => {
        if (!me.user?.id || cancelled) return;
        return graphqlJson<{ syncLessonProgress: { isCompleted?: boolean } | null }>(
          GQL_SYNC_LESSON_PROGRESS,
          { lessonId: lesson.id, userId: me.user.id },
        );
      })
      .then((data) => {
        if (cancelled || !data?.syncLessonProgress) return;
        if (
          data.syncLessonProgress.isCompleted &&
          typeof window !== 'undefined'
        ) {
          window.dispatchEvent(new Event('tp-lesson-progress'));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [lesson.id]);

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="rounded-xl border border-zinc-200 bg-white p-3 sm:p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-primary/90">Lesson</p>
        <h2 className="mt-2 text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">
          {lesson.title}
        </h2>
        {lesson.module ? (
          <p className="mt-1.5 text-sm text-zinc-600">Module: {lesson.module.title}</p>
        ) : null}
      </div>

      {showSegmentSwitcher && !emptyLesson ? (
        <nav
          className="flex flex-wrap gap-2 border-b border-zinc-200 pb-3"
          aria-label="Lesson content"
        >
          {segmentItems.map((item) => {
            const active =
              item.segment === activeSegment &&
              (item.segment !== 'pdf' || item.pdfDocId === activePdfDocumentId);
            const href = buildSegmentHref(item.segment, item.pdfDocId);
            const labelShort =
              item.segment === 'video'
                ? 'Video'
                : item.segment === 'quiz'
                  ? 'Quiz'
                  : item.label;
            return (
              <Link
                key={item.key}
                href={href}
                scroll={false}
                className={[
                  'inline-flex max-w-full rounded-lg px-3 py-2 text-sm font-medium transition',
                  active
                    ? 'bg-primary/15 text-primary ring-1 ring-primary/30'
                    : 'bg-zinc-100 text-zinc-800 hover:bg-zinc-200',
                ].join(' ')}
                title={item.segment === 'pdf' ? item.label : undefined}
              >
                <span className="truncate">{labelShort}</span>
              </Link>
            );
          })}
        </nav>
      ) : null}

      {emptyLesson ? (
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 sm:p-6">
          <p className="text-sm text-zinc-700">
            No content for this lesson (video, document, or quiz).
          </p>
        </div>
      ) : (
        <>
          {activeSegment === 'video' ? (
            <section className="rounded-xl border border-zinc-200 bg-white p-3 sm:p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-primary/90">Video</p>
              {lesson.youtubeVideoId?.trim() ? (
                <p className="mt-2 text-sm text-zinc-700">
                  {lesson.videoCompletionAtSeconds != null
                    ? `Completes when you reach ~${lesson.videoCompletionAtSeconds}s in the video.`
                    : 'Completes at 90% watched.'}
                </p>
              ) : null}
              {lesson.youtubeVideoId?.trim() ? (
                <div className="mt-3">
                  <LessonYoutubeWithProgress
                    lessonId={lesson.id}
                    youtubeVideoId={lesson.youtubeVideoId.trim()}
                    title={lesson.title}
                    videoCompletionAtSeconds={lesson.videoCompletionAtSeconds ?? null}
                  />
                </div>
              ) : lesson.videoPlaybackId?.trim() ? (
                <p className="mt-3 text-sm text-zinc-600">
                  This lesson references video hosted on the legacy system (Mux), which is no longer
                  supported for learners. Attach a YouTube video from the admin.
                </p>
              ) : (
                <p className="mt-3 text-sm text-zinc-600">No video.</p>
              )}
            </section>
          ) : null}

          {activeSegment === 'resources' ? (
            <section className="rounded-xl border border-zinc-200 bg-white p-3 sm:p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-primary/90">Ressources</p>
              {lesson.resources && lesson.resources.length > 0 ? (
                <div className="mt-3 space-y-2">
                  <p className="text-sm text-zinc-700">
                    Open each link. The lesson completes once every link has been opened.
                  </p>
                  <ul className="space-y-2">
                    {lesson.resources
                      .filter((r) => r.type === 'EXTERNAL_LINK')
                      .slice()
                      .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id))
                      .map((r) => {
                        const done = !!clicked[r.id];
                        return (
                          <li
                            key={r.id}
                            className="flex flex-col gap-2 rounded-lg border border-zinc-200 p-3 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-zinc-950">{r.title}</p>
                              <p className="mt-1 truncate text-xs text-zinc-600">{r.url}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              {done ? (
                                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-950">
                                  Done
                                </span>
                              ) : (
                                <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
                                  To do
                                </span>
                              )}
                              <a
                                href={r.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3 text-xs font-semibold text-zinc-950 shadow-sm transition hover:brightness-95"
                                onClick={() => {
                                  setClicked((prev) => ({ ...prev, [r.id]: true }));
                                  void graphqlJson(GQL_TRACK_LESSON_RESOURCE_CLICK, {
                                    lessonId: lesson.id,
                                    resourceId: r.id,
                                  })
                                    .then(() =>
                                      window.dispatchEvent(new Event('tp-lesson-progress')),
                                    )
                                    .catch(() => {});
                                }}
                              >
                                Open →
                              </a>
                            </div>
                          </li>
                        );
                      })}
                  </ul>
                </div>
              ) : (
                <p className="mt-3 text-sm text-zinc-600">No resources.</p>
              )}
            </section>
          ) : null}

          {activeSegment === 'pdf' && lesson.pdfDocuments && lesson.pdfDocuments.length > 0 ? (
            <LessonPdfLearnerPanel
              lessonId={lesson.id}
              documents={lesson.pdfDocuments}
              selectedDocumentId={activePdfDocumentId}
              onSelectDocument={onSelectPdfDocument}
            />
          ) : null}

          {activeSegment === 'quiz' ? (
            <section>
              {lesson.quiz &&
              (lesson.quiz.questionCount === undefined ||
                lesson.quiz.questionCount > 0) ? (
                <LessonQuiz lessonId={lesson.id} />
              ) : (
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                  <p className="text-sm text-zinc-700">
                    {lesson.quiz
                      ? 'This quiz has no questions yet.'
                      : 'No quiz for this lesson.'}
                  </p>
                </div>
              )}
            </section>
          ) : null}
        </>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {prevHref ? (
            <Link
              href={prevHref}
              className="inline-flex h-10 items-center justify-center rounded-md border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-950 shadow-sm transition hover:bg-zinc-50"
            >
              ← Previous lesson
            </Link>
          ) : (
            <span className="text-sm text-zinc-500">First lesson.</span>
          )}
        </div>
        <div className="sm:text-right">
          {nextHref ? (
            <Link
              href={nextHref}
              className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-zinc-950 shadow-sm transition hover:brightness-95"
            >
              Next lesson →
            </Link>
          ) : (
            <span className="text-sm text-zinc-500">Last lesson.</span>
          )}
        </div>
      </div>
    </div>
  );
}
