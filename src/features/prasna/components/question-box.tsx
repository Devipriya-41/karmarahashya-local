"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, Loader2, Sparkles } from "lucide-react";

const SERIF = "Georgia, 'Times New Roman', serif";

interface QuestionBoxProps {
  /** 1 or 2 */
  number: 1 | 2;
  value: string;
  onChange: (value: string) => void;
  /** Called when the user wants to submit this question */
  onSubmit: (value: string) => void;
  status: "idle" | "loading" | "done" | "error";
  /** If we detected a split and auto-populated this box */
  autoFilled?: boolean;
  disabled?: boolean;
  /** Set to true to hide the submit button (e.g. question 2 when Q1 not done) */
  hidden?: boolean;
}

const MAX_CHARS = 300;

const STATUS_LABEL: Record<QuestionBoxProps["status"], string> = {
  idle: "",
  loading: "Consulting the śāstra…",
  done: "Answer received",
  error: "Could not fetch answer. Please try again.",
};

export function QuestionBox({
  number,
  value,
  onChange,
  onSubmit,
  status,
  autoFilled,
  disabled,
  hidden,
}: QuestionBoxProps) {
  const id = `prasna-question-${number}`;
  const remaining = MAX_CHARS - value.length;
  const isOverLimit = remaining < 0;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && !disabled && value.trim() && !isOverLimit) {
      e.preventDefault();
      onSubmit(value.trim());
    }
  };

  if (hidden) return null;

  return (
    <div
      className={`relative rounded-2xl border-2 transition-all duration-300 ${
        status === "done"
          ? "border-[#2F6B4F]/40 bg-gradient-to-br from-[#F6FBF5] to-[#EAF5E7]"
          : status === "error"
            ? "border-[#C8321D]/40 bg-[#FFF8F6]"
            : status === "loading"
              ? "border-[#D9A94F]/60 bg-[#FFFDF5] animate-pulse"
              : autoFilled
                ? "border-[#D9A94F]/70 bg-[#FFFEF2]"
                : "border-[#C8321D]/25 bg-[#FFFEFA] hover:border-[#C8321D]/50"
      }`}
      style={{ fontFamily: SERIF }}
    >
      {/* Auto-fill badge */}
      {autoFilled && status === "idle" && (
        <div className="absolute -top-3 left-4 flex items-center gap-1 rounded-full border border-[#D9A94F]/60 bg-[#FFFDE8] px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8A6A00]">
          <Sparkles className="size-3" aria-hidden="true" />
          Auto-detected from Question 1
        </div>
      )}

      <div className="p-5 sm:p-6">
        {/* Label row */}
        <div className="mb-3 flex items-center justify-between">
          <label
            htmlFor={id}
            className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.12em] text-[#C8321D]"
          >
            <span className="flex size-6 items-center justify-center rounded-full bg-[#C8321D] text-xs font-bold text-white">
              {number}
            </span>
            Question {number}
          </label>

          {/* Character counter */}
          <span
            className={`text-[11px] tabular-nums ${
              isOverLimit
                ? "font-bold text-[#C8321D]"
                : remaining <= 30
                  ? "text-[#D9A94F]"
                  : "text-[#A89080]"
            }`}
          >
            {remaining < 0 ? `−${Math.abs(remaining)}` : remaining} chars left
          </span>
        </div>

        {/* Textarea */}
        <textarea
          id={id}
          rows={3}
          maxLength={MAX_CHARS + 50} // soft enforce via UI
          placeholder={
            number === 1
              ? "Ask your first question… (Ctrl+Enter to submit)"
              : "Ask your second question… (Ctrl+Enter to submit)"
          }
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled || status === "loading" || status === "done"}
          aria-describedby={`${id}-hint`}
          className="w-full resize-none rounded-lg border border-[#C8321D]/25 bg-white/70 px-4 py-3 text-sm leading-relaxed text-[#30231E] placeholder:text-[#C0A090]/70 outline-none transition-all focus:border-[#C8321D] focus:ring-2 focus:ring-[#C8321D]/12 disabled:cursor-not-allowed disabled:opacity-60"
        />

        {/* Status / hint row */}
        <div id={`${id}-hint`} className="mt-2 flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-[11px]">
            {status === "loading" && (
              <>
                <Loader2 className="size-3.5 animate-spin text-[#D9A94F]" aria-hidden="true" />
                <span className="text-[#8A6A00]">{STATUS_LABEL.loading}</span>
              </>
            )}
            {status === "done" && (
              <>
                <CheckCircle2 className="size-3.5 text-[#2F6B4F]" aria-hidden="true" />
                <span className="text-[#2F6B4F] font-semibold">{STATUS_LABEL.done}</span>
              </>
            )}
            {status === "error" && (
              <>
                <AlertCircle className="size-3.5 text-[#C8321D]" aria-hidden="true" />
                <span className="text-[#C8321D]">{STATUS_LABEL.error}</span>
              </>
            )}
          </span>

          {/* Submit button */}
          {status !== "done" && (
            <button
              type="button"
              onClick={() => onSubmit(value.trim())}
              disabled={
                disabled ||
                status === "loading" ||
                !value.trim() ||
                isOverLimit
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C8321D] px-5 py-2 text-[12px] font-bold uppercase tracking-[0.12em] text-white shadow-[0_4px_14px_-6px_rgba(200,50,29,0.5)] transition-all hover:bg-[#A82614] hover:shadow-[0_6px_18px_-6px_rgba(200,50,29,0.6)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
            >
              {status === "loading" ? (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="size-3.5" aria-hidden="true" />
              )}
              {status === "loading" ? "Consulting…" : "Seek Answer"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
