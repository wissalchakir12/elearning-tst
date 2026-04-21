import {
  LESSON_COMPLETION_PROGRESS_THRESHOLD,
  VIDEO_COMPLETION_TIMESTAMP_MARGIN_SEC,
} from './completion.constants';

function clampProgressPercent(raw: number): number {
  if (!Number.isFinite(raw)) return 0;
  return Math.min(1, Math.max(0, raw));
}

/**
 * Video activity satisfied: no video required, or timestamp reached, or 90% watched
 * when no admin timestamp is set.
 */
export function videoActivitySatisfies(input: {
  hasVideo: boolean;
  progressPercent: number;
  videoCompletionAtSeconds: number | null;
  lastPositionSeconds: number;
}): boolean {
  if (!input.hasVideo) return true;

  const hasTimestamp =
    input.videoCompletionAtSeconds != null &&
    Number.isFinite(input.videoCompletionAtSeconds) &&
    input.videoCompletionAtSeconds >= 0;

  if (hasTimestamp) {
    const threshold = Math.max(
      0,
      input.videoCompletionAtSeconds! - VIDEO_COMPLETION_TIMESTAMP_MARGIN_SEC,
    );
    return input.lastPositionSeconds >= threshold;
  }

  return clampProgressPercent(input.progressPercent) >= LESSON_COMPLETION_PROGRESS_THRESHOLD;
}

/** Lesson is “fully complete” only when every present activity type is satisfied. */
export function areLessonActivitiesFullyComplete(input: {
  hasVideo: boolean;
  hasQuiz: boolean;
  pdfTotal: number;
  externalLinkTotal: number;
  videoOk: boolean;
  quizPassedSticky: boolean;
  pdfReadCount: number;
  externalLinkClickCount: number;
}): boolean {
  // No trackable activities: nothing left to do — counts as complete once progress is synced.
  if (
    !input.hasVideo &&
    !input.hasQuiz &&
    input.pdfTotal === 0 &&
    input.externalLinkTotal === 0
  ) {
    return true;
  }

  const videoSatisfied = !input.hasVideo || input.videoOk;
  const quizSatisfied = !input.hasQuiz || input.quizPassedSticky;
  const pdfSatisfied =
    input.pdfTotal === 0 || input.pdfReadCount >= input.pdfTotal;
  const externalLinksSatisfied =
    input.externalLinkTotal === 0 ||
    input.externalLinkClickCount >= input.externalLinkTotal;

  return videoSatisfied && quizSatisfied && pdfSatisfied && externalLinksSatisfied;
}
