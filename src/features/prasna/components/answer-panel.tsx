"use client";

import * as React from "react";
import { ChevronDown, BookOpen, AlertTriangle } from "lucide-react";
import type { PredictResponse } from "@/features/prasna/lib/predict-client";

const SERIF = "Georgia, 'Times New Roman', serif";

interface AnswerPanelProps {
  number: 1 | 2;
  question: string;
  response: PredictResponse;
}

/** Splits the raw answer text into a rendered structure:
 *  - Opening invocation block
 *  - Sanskrit ślokaḥ block (Devanāgarī lines + IAST lines)
 *  - Prose paragraphs
 *  - Closing blessing
 */
function parseAnswer(raw: string): {
  invocation: string;
  shloka: string[];
  prose: string[];
  closing: string;
} {
  const lines = raw.split(/\r?\n/);
  const invocation = lines.find((l) => l.includes("ॐ") || l.includes("गणपतये")) ?? "";

  // Collect the Sanskrit block: lines after ॥ संस्कृत श्लोकः ॥ header until an empty line or prose
  let inShloka = false;
  const shlokaLines: string[] = [];
  const proseLines: string[] = [];

  for (const line of lines) {
    if (line.includes("संस्कृत श्लोकः") || line.includes("Sanskrit")) {
      inShloka = true;
      continue;
    }
    if (inShloka) {
      if (line.trim() === "") {
        inShloka = false;
      } else {
        shlokaLines.push(line.trim());
      }
      continue;
    }
    // Skip invocation line from prose
    if (line === invocation) continue;
    if (
      line.includes("May Kālikā bless") ||
      line.includes("Kālikā bless") ||
      line.includes("We wish you")
    ) {
      continue;
    }
    if (line.trim()) {
      proseLines.push(line.trim());
    }
  }

  // Find closing
  const closing =
    lines.find(
      (l) =>
        l.includes("May Kālikā bless") ||
        l.includes("We wish you all the best") ||
        l.includes("Śubham Bhavatu")
    ) ?? "We wish you all the best, May Kālikā bless you!";

  return { invocation, shloka: shlokaLines, prose: proseLines, closing };
}

function SourcesAccordion({ sources }: { sources: PredictResponse["sources"] }) {
  const [open, setOpen] = React.useState(false);

  if (!sources || sources.length === 0) return null;

  // Deduplicate by bookTitle
  const unique = Array.from(
    new Map(sources.map((s) => [s.bookTitle, s])).values()
  );

  return (
    <div className="mt-4 rounded-lg border border-[#C8321D]/20 overflow-hidden">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8A3A2A] transition-colors hover:bg-[#FFF3EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8321D]"
      >
        <span className="flex items-center gap-1.5">
          <BookOpen className="size-3.5" aria-hidden="true" />
          Canonical Sources ({unique.length} book{unique.length !== 1 ? "s" : ""})
        </span>
        <ChevronDown
          className={`size-4 text-[#C8321D] transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="border-t border-[#C8321D]/15 bg-[#FFFEFA] px-4 py-3">
          <ul className="space-y-2" role="list">
            {unique.map((src, i) => (
              <li key={`${src.bookTitle}-${i}`} className="flex flex-col gap-0.5">
                <span className="text-[12px] font-semibold text-[#30231E]">
                  {src.bookTitle}
                </span>
                {(src.chapter || src.page) && (
                  <span className="text-[11px] text-[#8A6050]">
                    {src.chapter ? `Chapter: ${src.chapter}` : ""}
                    {src.chapter && src.page ? " · " : ""}
                    {src.page ? `p. ${src.page}` : ""}
                  </span>
                )}
                {src.authority && (
                  <span className="text-[11px] italic text-[#A89080]">{src.authority}</span>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[10px] leading-relaxed text-[#C0A090] italic">
            Passages retrieved via RAG (Retrieval-Augmented Generation) from the
            Karmarahasya canonical knowledge base.
          </p>
        </div>
      )}
    </div>
  );
}

export function AnswerPanel({ number, question, response }: AnswerPanelProps) {
  const { invocation, shloka, prose, closing } = parseAnswer(response.answer);

  const isHalted = response.halted === true;

  return (
    <div
      className="relative mt-4 overflow-hidden rounded-2xl border border-[#D9A94F]/50 bg-gradient-to-br from-[#FFFEF5] via-[#FFFEF9] to-[#FFF8F0] shadow-[0_16px_48px_-20px_rgba(200,50,29,0.25)]"
      style={{ fontFamily: SERIF }}
      aria-label={`Answer to Question ${number}`}
    >
      {/* Decorative top border */}
      <div className="h-1 w-full bg-gradient-to-r from-[#C8321D] via-[#D9A94F] to-[#C8321D]" />

      {/* Halted warning banner */}
      {isHalted && (
        <div className="flex items-start gap-3 border-b border-[#D9A94F]/30 bg-[#FFF8E8] px-5 py-3">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[#D9A94F]" aria-hidden="true" />
          <p className="text-[12px] leading-relaxed text-[#8A6A00]">
            This consultation has been held as per the Guruji's sacred guidance below.
          </p>
        </div>
      )}

      <div className="px-5 py-6 sm:px-7 sm:py-7">
        {/* Question recap */}
        <div className="mb-5 flex items-baseline gap-3">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#C8321D] text-xs font-bold text-white">
            {number}
          </span>
          <p className="text-[13px] italic leading-snug text-[#6B5A4E]">
            &ldquo;{question}&rdquo;
          </p>
        </div>

        {/* Opening invocation */}
        {invocation && (
          <p className="mb-5 text-center text-base font-semibold tracking-wide text-[#C8321D]">
            {invocation}
          </p>
        )}

        {/* Sanskrit ślokaḥ block */}
        {shloka.length > 0 && (
          <div className="mb-6 rounded-xl border border-[#D9A94F]/40 bg-gradient-to-br from-[#FFF9ED] to-[#FFF3DC] px-5 py-4 text-center shadow-[inset_0_1px_0_rgba(217,169,79,0.3)]">
            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A88040]">
              ॥ संस्कृत श्लोकः ॥
            </p>
            {shloka.map((line, i) => (
              <p
                key={i}
                className={`leading-relaxed ${
                  i % 2 === 0
                    ? "text-sm font-semibold text-[#8A4A10] sm:text-base"
                    : "mt-0.5 text-[12px] italic text-[#A88040] sm:text-sm"
                }`}
              >
                {line}
              </p>
            ))}
          </div>
        )}

        {/* Main prose */}
        <div className="space-y-3">
          {prose.map((para, i) => (
            <p
              key={i}
              className="text-sm leading-[1.75] text-[#30231E] sm:text-base"
            >
              {para}
            </p>
          ))}
        </div>

        {/* Closing */}
        {closing && (
          <p className="mt-6 text-center text-sm font-semibold italic text-[#C8321D]">
            {closing}
          </p>
        )}

        {/* Sources accordion */}
        <SourcesAccordion sources={response.sources} />

        {/* Validation quality score (dev-only) */}
        {process.env.NODE_ENV === "development" && response.validation && (
          <p className="mt-3 text-right font-mono text-[10px] text-[#B0A098]">
            QA Score: {response.validation.score}/100
          </p>
        )}
      </div>
    </div>
  );
}
