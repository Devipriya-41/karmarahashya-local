"use client";

import * as React from "react";

export interface ParsedAnswer {
  prose: string;
  shloka?: string;
  source?: string;
}

/**
 * Splits a raw Vedha/Jyotisa answer string into prose, optional Sanskrit shloka block,
 * and optional Source attribution line.
 */
export function parseAnswerBlock(raw: string): ParsedAnswer {
  if (!raw) return { prose: "" };
  const shlokaMatch = raw.match(/॥[\s\S]*?॥(?:[\s\S]*?(?=—\s*Source:|$))?/);
  const sourceMatch = raw.match(/—\s*Source:\s*(.+)/);
  let prose = raw;
  let shloka: string | undefined;
  let source: string | undefined;
  if (shlokaMatch) {
    shloka = shlokaMatch[0].replace(/—\s*Source:[\s\S]*$/, "").trim();
    prose = raw
      .replace(shlokaMatch[0], "")
      .replace(/—\s*Source:[\s\S]*$/, "")
      .trim();
  }
  if (sourceMatch) source = sourceMatch[1].trim();
  return { prose, shloka, source };
}

export function VedhaAnswerCard({
  index,
  question,
  parsed,
}: {
  index: 1 | 2;
  question: string;
  parsed: ParsedAnswer;
}) {
  const { prose, shloka, source } = parsed;
  return (
    <div>
      <div className="mb-4 flex items-start gap-3">
        <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C8321D] text-[11px] font-bold text-white">
          {index}
        </span>
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8E8682]">
            Question {index}
          </div>
          <p className="mt-0.5 text-sm font-medium italic text-[#30231E]">
            &ldquo;{question}&rdquo;
          </p>
        </div>
      </div>

      <div className="mb-4 h-px bg-[#EFEAE6]" />

      {prose && (
        <div className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#30231E]">
          {prose}
        </div>
      )}

      {shloka && (
        <div className="mt-5 rounded-[4px] border border-[#D9A94F]/40 bg-[#FFFBF0] px-5 py-4">
          <div className="mb-2 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B8860B]">
            ॥ Sanskrit Verse ॥
          </div>
          <p className="whitespace-pre-wrap text-center font-sans text-sm leading-loose text-[#30231E]">
            {shloka}
          </p>
          {source && (
            <p className="mt-3 text-center text-xs text-[#8E8682]">
              <span className="font-semibold text-[#6B5A4E]">Source:</span> {source}
            </p>
          )}
        </div>
      )}

      {!shloka && source && (
        <p className="mt-3 text-xs text-[#8E8682]">
          <span className="font-semibold text-[#6B5A4E]">Source:</span> {source}
        </p>
      )}
    </div>
  );
}
