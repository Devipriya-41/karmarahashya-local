"use client";

import * as React from "react";
import { Flame, RotateCcw, ShieldAlert } from "lucide-react";
import { NativeDetailsForm } from "@/features/prasna/components/native-details-form";
import { QuestionBox } from "@/features/prasna/components/question-box";
import { AnswerPanel } from "@/features/prasna/components/answer-panel";
import { detectAndSplitQuestions } from "@/features/prasna/lib/detect-multiple-questions";
import {
  fetchPrediction,
  type NativeDetails,
  type PredictResponse,
} from "@/features/prasna/lib/predict-client";

const SERIF = "Georgia, 'Times New Roman', serif";

type QuestionStatus = "idle" | "loading" | "done" | "error";

interface ConsultationState {
  q1Text: string;
  q2Text: string;
  q1Status: QuestionStatus;
  q2Status: QuestionStatus;
  q1Response: PredictResponse | null;
  q2Response: PredictResponse | null;
  q1AutoFilled: boolean;
  q2AutoFilled: boolean;
  /** Whether Q2 box should be visible (after Q1 is answered, or was auto-split) */
  q2Visible: boolean;
}

const EMPTY_NATIVE: NativeDetails = {
  name: "",
  gender: "male",
  dob: "",
  tob: "",
  place: "",
};

function validateNative(n: NativeDetails): string | null {
  if (!n.name.trim()) return "Please enter your full name.";
  if (!n.dob) return "Please enter your date of birth.";
  if (!n.tob) return "Please enter your time of birth.";
  if (!n.place.trim()) return "Please enter your place of birth.";
  return null;
}

export function PrasnaPage() {
  const [native, setNative] = React.useState<NativeDetails>(EMPTY_NATIVE);
  const [nativeError, setNativeError] = React.useState<string | null>(null);

  const [state, setState] = React.useState<ConsultationState>({
    q1Text: "",
    q2Text: "",
    q1Status: "idle",
    q2Status: "idle",
    q1Response: null,
    q2Response: null,
    q1AutoFilled: false,
    q2AutoFilled: false,
    q2Visible: false,
  });

  const setPartial = (patch: Partial<ConsultationState>) =>
    setState((s) => ({ ...s, ...patch }));

  // ── Submit Q1 ──────────────────────────────────────────────────────────────
  const handleQ1Submit = React.useCallback(
    async (raw: string) => {
      const error = validateNative(native);
      if (error) {
        setNativeError(error);
        return;
      }
      setNativeError(null);

      // Bypass detection
      const split = detectAndSplitQuestions(raw);

      if (!split.isSingle && split.second) {
        // User tried to put two questions in Q1 → split and auto-fill Q2
        setPartial({
          q1Text: split.first,
          q2Text: split.second,
          q2Visible: true,
          q2AutoFilled: true,
          q1Status: "loading",
        });

        try {
          const res = await fetchPrediction({
            native,
            first_query: split.first,
          });
          setPartial({ q1Status: "done", q1Response: res });
        } catch {
          setPartial({ q1Status: "error" });
        }
        return;
      }

      // Single question path
      setPartial({ q1Status: "loading" });
      try {
        const res = await fetchPrediction({ native, first_query: raw });
        setPartial({ q1Status: "done", q1Response: res, q2Visible: true });
      } catch {
        setPartial({ q1Status: "error" });
      }
    },
    [native]
  );

  // ── Submit Q2 ──────────────────────────────────────────────────────────────
  const handleQ2Submit = React.useCallback(
    async (raw: string) => {
      setPartial({ q2Status: "loading" });
      try {
        const res = await fetchPrediction({ native, first_query: raw });
        setPartial({ q2Status: "done", q2Response: res });
      } catch {
        setPartial({ q2Status: "error" });
      }
    },
    [native]
  );

  // ── Reset ──────────────────────────────────────────────────────────────────
  const handleReset = () => {
    setState({
      q1Text: "",
      q2Text: "",
      q1Status: "idle",
      q2Status: "idle",
      q1Response: null,
      q2Response: null,
      q1AutoFilled: false,
      q2AutoFilled: false,
      q2Visible: false,
    });
    setNativeError(null);
  };

  const consultationComplete =
    state.q1Status === "done" && (!state.q2Visible || state.q2Status === "done");

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFFEFA] via-[#FFF8F0] to-[#FFF3E8]">
      {/* ── Hero Header ─────────────────────────────────────────────────────── */}
      <header
        className="relative overflow-hidden border-b border-[#E8C8BE] bg-gradient-to-br from-[#1A0A06] via-[#2D0F08] to-[#1A0A06] px-6 py-14 text-center sm:py-20"
        style={{ fontFamily: SERIF }}
      >
        {/* Background mandala-like radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <div className="size-[500px] rounded-full bg-[#C8321D]/8 blur-[80px]" />
        </div>

        <div className="relative">
          <p className="mb-3 text-sm font-semibold tracking-[0.3em] text-[#D9A94F] uppercase">
            Karmarahasya
          </p>
          <h1 className="mb-2 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
            Praśna Jyotiṣa
          </h1>
          <p className="mb-1 text-base text-[#D9A94F] sm:text-lg">
            प्रश्न ज्योतिषम्
          </p>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#C8A898]">
            As per the sacred Vedha rule, two questions and two questions only may
            be asked per consultation. Each answer is drawn from the classical
            canon of Mahāṛṣi Parāśara, Varāhamihira, and Mantreśvara.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-[11px]">
            {[
              "BPHS · Bṛhat Jātaka",
              "Phaladīpikā",
              "Praśna Mārga",
              "Jyothisha Brahmarahasyam",
            ].map((book) => (
              <span
                key={book}
                className="rounded-full border border-[#D9A94F]/40 bg-[#D9A94F]/10 px-3 py-1 text-[#D9A94F]"
              >
                {book}
              </span>
            ))}
          </div>
        </div>
      </header>

      {/* ── Main Consultation Form ───────────────────────────────────────────── */}
      <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
        {/* ── Consultation Rules ─────────────────────────────────────────────── */}
        <div
          className="mb-8 overflow-hidden rounded-2xl border border-[#D9A94F]/50 bg-gradient-to-br from-[#FFFEF0] to-[#FFF8DC] shadow-[0_8px_28px_-16px_rgba(217,169,79,0.3)]"
          style={{ fontFamily: SERIF }}
          aria-label="Consultation rules"
        >
          {/* Top rule strip */}
          <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-[#D9A94F] to-transparent" />

          <div className="px-6 py-5 sm:px-7">
            <div className="mb-4 flex items-center gap-2">
              <span className="text-base text-[#D9A94F]" aria-hidden="true">📜</span>
              <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A6A00]">
                Consultation Rules — Please Read Before Proceeding
              </h2>
            </div>

            <ol className="space-y-3" style={{ listStyleType: "none", padding: 0 }}>
              {[
                {
                  n: "01",
                  rule: "A consultation allows a maximum of 2 questions only.",
                  detail:
                    "As per the Vedha rule of Praśna Jyotiṣa, no more than two questions may be asked in a single sitting.",
                },
                {
                  n: "02",
                  rule: "Ask one question at a time.",
                  detail:
                    "Submit your first question and wait for its answer before asking your second question. Both questions will not be answered together.",
                },
                {
                  n: "03",
                  rule: "Answers are strictly based on our canonical documents.",
                  detail:
                    "Every answer is drawn directly from our classical texts — BPHS, Bṛhat Jātaka, Phaladīpikā, Praśna Mārga, and Jyothisha Brahmarahasyam. No outside knowledge is used.",
                },
                {
                  n: "04",
                  rule: "Every answer will include the relevant Sanskrit verse.",
                  detail:
                    "The applicable classical verse (śloka) in Devanāgarī with transliteration will be shown alongside your answer.",
                },
              ].map(({ n, rule, detail }) => (
                <li key={n} className="flex gap-3">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#D9A94F]/20 text-[10px] font-bold tabular-nums text-[#8A6A00]">
                    {n}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#30231E]">{rule}</p>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-[#6B5A4E]">
                      {detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-[#D9A94F] to-transparent" />
        </div>

        {/* Native Details */}

        <section aria-labelledby="native-heading">
          <h2 id="native-heading" className="sr-only">
            Native Details
          </h2>
          <NativeDetailsForm
            value={native}
            onChange={setNative}
            disabled={state.q1Status === "loading" || state.q2Status === "loading"}
          />

          {/* Native validation error */}
          {nativeError && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-lg border border-[#C8321D]/30 bg-[#FFF3F0] px-4 py-3"
              style={{ fontFamily: SERIF }}
            >
              <ShieldAlert
                className="mt-0.5 size-4 shrink-0 text-[#C8321D]"
                aria-hidden="true"
              />
              <p className="text-sm text-[#C8321D]">{nativeError}</p>
            </div>
          )}
        </section>

        {/* Divider */}
        <div
          className="my-8 flex items-center gap-4"
          aria-hidden="true"
          style={{ fontFamily: SERIF }}
        >
          <div className="flex-1 border-t border-dashed border-[#C8321D]/30" />
          <Flame className="size-5 text-[#C8321D]" />
          <div className="flex-1 border-t border-dashed border-[#C8321D]/30" />
        </div>

        {/* Questions & Answers */}
        <section aria-labelledby="questions-heading" className="space-y-8">
          <h2 id="questions-heading" className="sr-only">
            Your Questions
          </h2>

          {/* ─ Question 1 ─ */}
          <div>
            <QuestionBox
              number={1}
              value={state.q1Text}
              onChange={(v) => setPartial({ q1Text: v })}
              onSubmit={handleQ1Submit}
              status={state.q1Status}
              autoFilled={state.q1AutoFilled}
              disabled={state.q1Status === "loading"}
            />

            {state.q1Response && state.q1Status === "done" && (
              <AnswerPanel
                number={1}
                question={state.q1Text}
                response={state.q1Response}
              />
            )}
          </div>

          {/* ─ Question 2 ─ */}
          {state.q2Visible && (
            <div>
              <QuestionBox
                number={2}
                value={state.q2Text}
                onChange={(v) => setPartial({ q2Text: v })}
                onSubmit={handleQ2Submit}
                status={state.q2Status}
                autoFilled={state.q2AutoFilled}
                disabled={state.q1Status !== "done" || state.q2Status === "loading"}
              />

              {state.q2Response && state.q2Status === "done" && (
                <AnswerPanel
                  number={2}
                  question={state.q2Text}
                  response={state.q2Response}
                />
              )}
            </div>
          )}

          {/* Consultation Complete Message */}
          {consultationComplete && (
            <div
              className="rounded-2xl border border-[#2F6B4F]/30 bg-gradient-to-br from-[#F6FBF5] to-[#EAF5E7] px-6 py-6 text-center shadow-[0_8px_28px_-16px_rgba(47,107,79,0.25)]"
              style={{ fontFamily: SERIF }}
              role="status"
              aria-live="polite"
            >
              <p className="text-lg font-semibold text-[#2F6B4F]">
                ॥ Consultation Complete ॥
              </p>
              <p className="mt-2 text-sm text-[#4A7A5A]">
                As per the Vedha rule, your two questions have been answered. May
                the light of Jyotiṣa guide your path.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#2F6B4F]/50 px-5 py-2.5 text-sm font-semibold text-[#2F6B4F] transition-colors hover:bg-[#2F6B4F]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F6B4F]"
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Start New Consultation
              </button>
            </div>
          )}
        </section>

        {/* Footer note */}
        <p
          className="mt-12 text-center text-[11px] leading-relaxed text-[#B0A098] italic"
          style={{ fontFamily: SERIF }}
        >
          Answers are generated from the Karmarahasya canonical knowledge base using
          Retrieval-Augmented Generation (RAG). They are guidance, not prophecy.
          Consult a qualified Jyotiṣī for formal readings.
        </p>
      </main>
    </div>
  );
}
