/**
 * Detects whether a string contains more than one distinct question and,
 * if so, splits it into [firstQuestion, secondQuestion].
 *
 * Heuristics (ordered by reliability):
 *  1. Explicit numbered list  "1. ... 2. ..."
 *  2. Sentence-level question-mark split when there are ≥ 2 question marks
 *  3. Discourse connectors ("and also", "secondly", "also tell me", etc.)
 */

export type SplitResult =
  | { isSingle: true; first: string; second: null }
  | { isSingle: false; first: string; second: string };

const CONNECTOR_RE =
  /\b(?:and also|also tell(?: me)?|secondly|second question|my second|another question|additionally|besides that|moreover|on another note)\b/i;

/** Strips leading/trailing whitespace and trailing punctuation cruft. */
function clean(s: string): string {
  return s.replace(/^[\s\d.)\-:]+/, "").replace(/\s+/g, " ").trim();
}

export function detectAndSplitQuestions(text: string): SplitResult {
  const trimmed = text.trim();

  // ── Heuristic 1: numbered list "1. ... 2. ..."
  const numberedMatch = trimmed.match(
    /^1[.)]\s*([\s\S]+?)(?:\n|$)[\s\S]*?2[.)]\s*([\s\S]+?)(?:\n|$|$)/i
  );
  if (numberedMatch) {
    const first = clean(numberedMatch[1] ?? "");
    const second = clean(numberedMatch[2] ?? "");
    if (first && second) {
      return { isSingle: false, first, second };
    }
  }

  // ── Heuristic 2: two or more question marks → split on first sentence boundary after first "?"
  const questionMarks = (trimmed.match(/\?/g) ?? []).length;
  if (questionMarks >= 2) {
    const idx = trimmed.indexOf("?");
    const first = clean(trimmed.slice(0, idx + 1));
    const second = clean(trimmed.slice(idx + 1));
    if (first && second.length > 4) {
      return { isSingle: false, first, second };
    }
  }

  // ── Heuristic 3: discourse connector mid-sentence
  const connectorMatch = trimmed.match(CONNECTOR_RE);
  if (connectorMatch && connectorMatch.index !== undefined) {
    const first = clean(trimmed.slice(0, connectorMatch.index));
    const second = clean(trimmed.slice(connectorMatch.index + connectorMatch[0].length));
    if (first.length > 4 && second.length > 4) {
      return { isSingle: false, first, second };
    }
  }

  return { isSingle: true, first: trimmed, second: null };
}
