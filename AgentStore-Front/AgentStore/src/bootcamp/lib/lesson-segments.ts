export type LessonSegment = 'video' | 'quiz' | 'pdf' | 'resources';

export type LessonSegmentItem = {
  key: string;
  label: string;
  segment: LessonSegment;
  /** set when segment === 'pdf' */
  pdfDocId: string | null;
};

export type LessonForSegments = {
  videoPlaybackId?: string | null;
  youtubeVideoId?: string | null;
  /** questionCount from API; omit on legacy payloads — treat as “has quiz” if id only. */
  quiz: { id: string; questionCount?: number } | null;
  pdfDocuments?: Array<{ id: string; title: string; sortOrder: number }>;
  resources?: Array<{ id: string; type: string; title: string; sortOrder: number }>;
};

function sortPdfDocs(
  docs: NonNullable<LessonForSegments['pdfDocuments']>,
) {
  return [...docs].sort(
    (a, b) =>
      a.sortOrder - b.sortOrder || a.id.localeCompare(b.id),
  );
}

export function getLessonSegmentItems(lesson: LessonForSegments): LessonSegmentItem[] {
  const items: LessonSegmentItem[] = [];
  if (lesson.youtubeVideoId?.trim() || lesson.videoPlaybackId?.trim()) {
    items.push({ key: 'video', label: 'Video', segment: 'video', pdfDocId: null });
  }
  const resources = lesson.resources ?? [];
  if (resources.length > 0) {
    items.push({
      key: 'resources',
      label: 'Resources',
      segment: 'resources',
      pdfDocId: null,
    });
  }
  const pdfs = lesson.pdfDocuments ?? [];
  for (const d of sortPdfDocs(pdfs)) {
    items.push({
      key: `pdf-${d.id}`,
      label: d.title,
      segment: 'pdf',
      pdfDocId: d.id,
    });
  }
  const quizCount = lesson.quiz?.questionCount;
  const showQuizTab =
    !!lesson.quiz?.id &&
    (quizCount === undefined ? true : quizCount > 0);
  if (showQuizTab) {
    items.push({ key: 'quiz', label: 'Quiz', segment: 'quiz', pdfDocId: null });
  }
  return items;
}

export function getDefaultLessonFocus(lesson: LessonForSegments): {
  segment: LessonSegment;
  pdfDocId: string | null;
} {
  const items = getLessonSegmentItems(lesson);
  if (!items[0]) return { segment: 'video', pdfDocId: null };
  return { segment: items[0].segment, pdfDocId: items[0].pdfDocId };
}

export function normalizeLessonFocus(
  lesson: LessonForSegments,
  partParam: string | null,
  pdfDocParam: string | null,
): { segment: LessonSegment; pdfDocId: string | null } {
  const items = getLessonSegmentItems(lesson);
  if (!items[0]) return { segment: 'video', pdfDocId: null };

  const validPart =
    partParam === 'video' ||
    partParam === 'quiz' ||
    partParam === 'pdf' ||
    partParam === 'resources'
      ? partParam
      : null;
  if (!validPart) return getDefaultLessonFocus(lesson);

  if (validPart === 'video') {
    return items.some((i) => i.segment === 'video')
      ? { segment: 'video', pdfDocId: null }
      : getDefaultLessonFocus(lesson);
  }
  if (validPart === 'quiz') {
    return items.some((i) => i.segment === 'quiz')
      ? { segment: 'quiz', pdfDocId: null }
      : getDefaultLessonFocus(lesson);
  }
  if (validPart === 'resources') {
    return items.some((i) => i.segment === 'resources')
      ? { segment: 'resources', pdfDocId: null }
      : getDefaultLessonFocus(lesson);
  }
  const pdfItems = items.filter((i) => i.segment === 'pdf');
  if (pdfItems.length === 0) return getDefaultLessonFocus(lesson);
  if (pdfDocParam && pdfItems.some((i) => i.pdfDocId === pdfDocParam)) {
    return { segment: 'pdf', pdfDocId: pdfDocParam };
  }
  return { segment: 'pdf', pdfDocId: pdfItems[0]!.pdfDocId };
}

export function buildCourseLessonUrl(
  courseId: string,
  lessonId: string,
  segment: LessonSegment,
  pdfDocId: string | null,
): string {
  const u = new URLSearchParams();
  u.set('lessonId', lessonId);
  u.set('part', segment);
  if (segment === 'pdf' && pdfDocId) u.set('pdfDoc', pdfDocId);
  return `/bootcamp/courses/${courseId}?${u.toString()}`;
}

export function buildLessonPageUrl(
  lessonId: string,
  segment: LessonSegment,
  pdfDocId: string | null,
): string {
  const u = new URLSearchParams();
  u.set('part', segment);
  if (segment === 'pdf' && pdfDocId) u.set('pdfDoc', pdfDocId);
  const q = u.toString();
  return q ? `/bootcamp/lesson/${lessonId}?${q}` : `/bootcamp/lesson/${lessonId}`;
}
