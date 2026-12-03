"use client";

import * as React from "react";
import { BookOpen } from "lucide-react";
import type { RagSectionOutput } from "@/lib/rag/full-chart-report";

export function RagEvidenceBlock({
  section,
  title,
}: {
  section: RagSectionOutput;
  title?: string;
}) {
  const [showRefs, setShowRefs] = React.useState(false);

  return (
    <div className="mt-4 rounded-[4px] border border-[#E6E0DA] bg-[#FFFEFA] p-4 sm:p-5">
      {title && (
        <h4 className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-[#C8321D]">
          {title}
        </h4>
      )}

      <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#30231E]">
        {section.summary}
      </p>

      {section.shloka && (
        <div className="mt-3 rounded-[4px] border border-[#D9A94F]/40 bg-[#FFFBF0] px-4 py-3">
          <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B8860B]">
            ॥ Classical Verse ॥
          </div>
          <p className="whitespace-pre-wrap text-xs leading-relaxed text-[#30231E]">
            {section.shloka}
          </p>
        </div>
      )}

      {section.citations.length > 0 && (
        <div className="mt-3 border-t border-[#EFEAE6] pt-2.5">
          <button
            type="button"
            onClick={() => setShowRefs((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#6B5A4E] hover:text-[#C8321D]"
          >
            <BookOpen className="size-3.5 text-[#C8321D]" />
            <span>
              {showRefs ? "Hide" : "View"} PDF Book Sources ({section.citations.length})
            </span>
          </button>

          {showRefs && (
            <ul className="mt-2.5 space-y-2">
              {section.citations.map((c) => (
                <li
                  key={c.chunkId}
                  className="rounded border border-[#EFEAE6] bg-white p-2.5 text-xs text-[#4A3B32]"
                >
                  <div className="font-semibold text-[#C8321D]">
                    {c.bookTitle}
                    {c.chapter ? ` · ${c.chapter}` : ""}
                    {c.slokaRef ? ` · ${c.slokaRef}` : ""}
                    {` · p. ${c.page}`}
                  </div>
                  <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-[#6B5A4E]">
                    {c.excerpt}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
