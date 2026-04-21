/**
 * Returns the question stem only for learner UI. Stored `questionText` may
 * duplicate choices as "(A) … (B) …" (one line) or as following lines after the stem.
 */
export function getQuizQuestionPrompt(storedQuestionText: string): string {
  const text = (storedQuestionText ?? '').trim();
  if (!text) return '';

  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const firstLine = lines[0] ?? '';

  // Canonical multi-line: stem on line 1, "(A) …" on line 2+
  if (lines.length >= 2 && /^\([A-D]\)\s*/i.test(lines[1]!)) {
    return firstLine;
  }

  // Single line with inline options: "…? (A) x (B) y …"
  const inlineIdx = firstLine.search(/\s*\([A-D]\)\s*/i);
  if (inlineIdx >= 0) {
    return firstLine.slice(0, inlineIdx).trim();
  }

  return firstLine;
}
