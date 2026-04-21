/** When no admin video timestamp, video counts as done at this watch ratio (0–1). */
export const LESSON_COMPLETION_PROGRESS_THRESHOLD = 0.9;

/** Quiz score 0..1 required to count as passed (sticky thereafter). */
export const QUIZ_PASS_SCORE_THRESHOLD = 0.7;

/**
 * Seconds before the admin timestamp that still count as “reached”
 * (player jitter / small seeks).
 */
export const VIDEO_COMPLETION_TIMESTAMP_MARGIN_SEC = 2;
