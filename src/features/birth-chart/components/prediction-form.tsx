"use client";

import * as React from "react";
import { BookOpen, ChevronDown } from "lucide-react";
import { DatePickerField } from "@/features/compatibility/components/date-picker-field";
import { TimePickerField } from "@/features/compatibility/components/time-picker-field";
import type { AstrologicalChartData } from "@/lib/astrology/types";
import type { FullChartRagReport } from "@/lib/rag/full-chart-report";
import type { VerifiedReference } from "@/lib/rag/chart-prediction";
import { buildD1Occupants, buildD9Occupants } from "../lib/chart-occupants";
import {
  formatDisplayDate,
  formatDms,
  toGrahaIast,
  toNakshatraIast,
  toRasiIast,
} from "../lib/iast";
import { RagEvidenceBlock } from "./rag-evidence-block";
import { VedicChartGrid } from "./vedic-chart-grid";
import { parseAnswerBlock, VedhaAnswerCard } from "./vedha-answer-card";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

const INPUT_CLASS =
  "h-[50px] w-full rounded-[4px] border border-[#D8D4D3] bg-white px-4 text-sm text-[#30231E] outline-none transition-colors placeholder:text-[#9F9995] focus-visible:border-[#C8321D] focus-visible:ring-2 focus-visible:ring-[#C8321D]/20";

const LABEL_CLASS =
  "block text-[12px] font-semibold uppercase tracking-[0.14em] text-[#30231E]";

const CARD_CLASS =
  "mt-10 rounded-[4px] border border-[#D8E5D9] border-t-2 border-t-[#C8321D] bg-white px-5 py-7 shadow-[0_10px_30px_-20px_rgba(48,35,30,0.28)] sm:px-6 sm:py-8";

const TEXTAREA_CLASS =
  "mt-2 w-full rounded-[4px] border px-4 py-3 text-sm text-[#30231E] outline-none transition-colors placeholder:text-[#9F9995] focus-visible:border-[#C8321D] focus-visible:ring-2 focus-visible:ring-[#C8321D]/20";

const CONSULTATION_NEXT_BUTTON_CLASS =
  "mt-4 inline-flex h-[42px] cursor-pointer items-center justify-center rounded-[4px] border border-[#C8321D] bg-white px-5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#C8321D] transition-colors duration-200 hover:bg-[#FDF1E8]";

const CONSULTATION_BACK_BUTTON_CLASS =
  "mt-4 inline-flex h-[42px] cursor-pointer items-center justify-center rounded-[4px] border border-[#D8E5D9] bg-white px-5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6B5A4E] transition-colors duration-200 hover:border-[#C8321D] hover:text-[#C8321D]";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function isRealDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(0);
  parsed.setHours(0, 0, 0, 0);
  parsed.setFullYear(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

function todayAsIsoDate() {
  const now = new Date();
  return `${pad(now.getFullYear())}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

type FormValues = {
  name: string;
  gender: string;
  email: string;
  dateOfBirth: string;
  timeOfBirth: string;
  placeOfBirth: string;
  chartStyle: "South Indian" | "North Indian";
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

interface PredictApiResponse {
  success: boolean;
  astrologyData?: AstrologicalChartData;
  answer1: string;
  answer2?: string;
  sources?: VerifiedReference[];
  model?: string;
  error?: string;
}

interface FullReportApiResponse {
  success: boolean;
  astrologyData: AstrologicalChartData;
  report: FullChartRagReport;
  error?: string;
}

const INITIAL_VALUES: FormValues = {
  name: "",
  gender: "",
  email: "",
  dateOfBirth: "",
  timeOfBirth: "",
  placeOfBirth: "",
  chartStyle: "South Indian",
};

function validateDetails(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (!values.name.trim()) errors.name = "Please enter your full name.";
  if (!values.gender) errors.gender = "Please select your gender.";
  if (values.email.trim() && !EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (!values.dateOfBirth) {
    errors.dateOfBirth = "Please enter your date of birth.";
  } else if (!isRealDate(values.dateOfBirth)) {
    errors.dateOfBirth = "Please enter a valid date of birth.";
  } else if (values.dateOfBirth > todayAsIsoDate()) {
    errors.dateOfBirth = "Date of birth cannot be in the future.";
  }
  if (!values.timeOfBirth) {
    errors.timeOfBirth = "Please enter your time of birth.";
  } else if (!TIME_PATTERN.test(values.timeOfBirth)) {
    errors.timeOfBirth = "Please enter a valid time of birth.";
  }
  if (!values.placeOfBirth.trim()) {
    errors.placeOfBirth = "Please enter your place of birth.";
  }
  return errors;
}

function mergeUniqueSources(
  existing: VerifiedReference[],
  incoming: VerifiedReference[]
): VerifiedReference[] {
  const byChunkId = new Map<number, VerifiedReference>();
  for (const item of existing) byChunkId.set(item.chunkId, item);
  for (const item of incoming) {
    const prev = byChunkId.get(item.chunkId);
    if (!prev || item.score > prev.score) {
      byChunkId.set(item.chunkId, item);
    }
  }
  return Array.from(byChunkId.values()).sort((a, b) => b.score - a.score);
}

export function PredictionForm() {
  const [values, setValues] = React.useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [status, setStatus] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [isDatePickerOpen, setIsDatePickerOpen] = React.useState(false);

  const [consultationStep, setConsultationStep] = React.useState<1 | 2>(1);
  const [consultationFirst, setConsultationFirst] = React.useState("");
  const [consultationSecond, setConsultationSecond] = React.useState("");
  const [consultationError, setConsultationError] = React.useState<string | null>(null);

  const [predictResult, setPredictResult] = React.useState<PredictApiResponse | null>(null);
  const [fullReportResult, setFullReportResult] = React.useState<FullReportApiResponse | null>(null);
  const [submittedQuestions, setSubmittedQuestions] = React.useState<{
    q1: string;
    q2: string;
  }>({ q1: "", q2: "" });
  const [followUpQ2, setFollowUpQ2] = React.useState("");
  const [followUpLoading, setFollowUpLoading] = React.useState(false);
  const [followUpError, setFollowUpError] = React.useState<string | null>(null);
  const [showVedhaSources, setShowVedhaSources] = React.useState(false);
  const [displayStyle, setDisplayStyle] = React.useState<"south" | "north">("south");

  const resultsRef = React.useRef<HTMLDivElement>(null);
  const closeDatePicker = React.useCallback(() => setIsDatePickerOpen(false), []);

  const updateField = <K extends keyof FormValues>(field: K, value: FormValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (field === "chartStyle") {
      setDisplayStyle(value === "North Indian" ? "north" : "south");
    }
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setStatus(null);
  };

  const fillSampleDevipriya = () => {
    setValues({
      name: "Devipriya V",
      gender: "female",
      email: "",
      dateOfBirth: "1997-01-24",
      timeOfBirth: "13:55",
      placeOfBirth: "Tiruvannamalai, Tamil Nadu, India",
      chartStyle: "South Indian",
    });
    setDisplayStyle("south");
    setErrors({});
    setConsultationError(null);
    setStatus(null);
    setConsultationStep(1);
    setConsultationFirst(
      "What are my marriage prospects and the nature of my future partner?"
    );
    setConsultationSecond(
      "What is the trajectory of my professional career in the coming years?"
    );
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    closeDatePicker();

    const validationErrors = validateDetails(values);
    const q1 = consultationFirst.trim();
    const q2 = consultationSecond.trim();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
    } else {
      setErrors({});
    }

    if (!q1) {
      setConsultationStep(1);
      setConsultationError("Please enter your first question.");
    } else {
      setConsultationError(null);
    }

    if (Object.keys(validationErrors).length > 0 || !q1) {
      return;
    }

    setPredictResult(null);
    setFullReportResult(null);
    setShowVedhaSources(false);
    setFollowUpQ2("");
    setFollowUpError(null);
    setLoading(true);
    setStatus(
      "Casting your sidereal birth chart and retrieving interpretations from imported PDF Jyotiṣa books..."
    );

    const payloadBase = {
      name: values.name.trim(),
      gender: values.gender,
      email: values.email.trim() || null,
      dob: values.dateOfBirth,
      tob:
        values.timeOfBirth.length === 5
          ? `${values.timeOfBirth}:00`
          : values.timeOfBirth,
      place: values.placeOfBirth.trim(),
      chartStyle: values.chartStyle,
    };

    try {
      const [predictRes, fullRes] = await Promise.all([
        fetch("/api/astrology/predict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...payloadBase,
            firstQuery: q1,
            secondQuery: q2,
            mode: "referenced",
          }),
        }),
        fetch("/api/astrology/full-report", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payloadBase),
        }),
      ]);

      const predictData = (await predictRes.json()) as PredictApiResponse;
      if (!predictRes.ok || !predictData.success) {
        throw new Error(
          predictData.error || `Prediction request failed (${predictRes.status})`
        );
      }

      const fullData = (await fullRes.json()) as FullReportApiResponse;
      if (!fullRes.ok || !fullData.success) {
        throw new Error(
          fullData.error || `Full chart report failed (${fullRes.status})`
        );
      }

      setSubmittedQuestions({ q1, q2 });
      setPredictResult(predictData);
      setFullReportResult(fullData);
      setStatus(null);
      setTimeout(
        () =>
          resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
        100
      );
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to generate prediction.";
      setStatus(`Error: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowUpQ2Submit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    const q2 = followUpQ2.trim();
    if (!q2) {
      setFollowUpError("Please enter your second question.");
      return;
    }

    setFollowUpError(null);
    setFollowUpLoading(true);

    try {
      const res = await fetch("/api/astrology/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          gender: values.gender,
          dob: values.dateOfBirth,
          tob:
            values.timeOfBirth.length === 5
              ? `${values.timeOfBirth}:00`
              : values.timeOfBirth,
          place: values.placeOfBirth.trim(),
          firstQuery: q2,
          secondQuery: "",
          mode: "referenced",
        }),
      });

      const data = (await res.json()) as PredictApiResponse;
      if (!res.ok || !data.success) {
        throw new Error(data.error || `Prediction request failed (${res.status})`);
      }

      setSubmittedQuestions((prev) => ({ ...prev, q2 }));
      setPredictResult((prev) =>
        prev
          ? {
              ...prev,
              answer2: data.answer1,
              sources: mergeUniqueSources(
                prev.sources ?? [],
                data.sources ?? []
              ),
            }
          : prev
      );
      setFollowUpQ2("");
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to answer second question.";
      setFollowUpError(message);
    } finally {
      setFollowUpLoading(false);
    }
  };

  const errorClass = (field: keyof FormValues) =>
    errors[field] ? "border-[#C8321D]" : "";

  const handleConsultationNext = () => {
    if (!consultationFirst.trim()) {
      setConsultationError("Please enter your first question.");
      return;
    }
    setConsultationError(null);
    setConsultationStep(2);
  };

  const handleConsultationBack = () => {
    setConsultationError(null);
    setConsultationStep(1);
  };

  const astro = fullReportResult?.astrologyData;
  const report = fullReportResult?.report;
  const sources = predictResult?.sources ?? [];
  const a1 = predictResult?.answer1 ? parseAnswerBlock(predictResult.answer1) : null;
  const a2 = predictResult?.answer2 ? parseAnswerBlock(predictResult.answer2) : null;
  const cityShort = astro ? astro.native.place.split(",")[0].trim() : "";

  return (
    <div style={{ fontFamily: SERIF_FONT }}>
      <form
        noValidate
        onSubmit={handleSubmit}
        className={`${CARD_CLASS} prediction-form-card`}
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE6] pb-3">
          <span className="text-xs text-[#6B5A4E]">
            Your birth details ground the reading in sidereal Lahiri placements &amp; imported PDF Jyotiṣa books.
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={fillSampleDevipriya}
              className="cursor-pointer text-xs font-semibold text-[#C8321D] underline underline-offset-4 hover:text-[#A82614]"
            >
              Load Sample (Devipriya V · 24 Jan 1997)
            </button>
            <span className="text-[10px] text-[#8E8682]">Required fields</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2 md:gap-x-5 md:gap-y-3">
          <div>
            <label htmlFor="prediction-full-name" className={LABEL_CLASS}>
              Full Name <span className="text-[#C8321D]">*</span>
            </label>
            <input
              id="prediction-full-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              placeholder="Enter your full name"
              value={values.name}
              onChange={(event) => updateField("name", event.target.value)}
              className={`mt-2 ${INPUT_CLASS} ${errorClass("name")}`}
            />
            {errors.name && (
              <p className="mt-1.5 text-xs text-[#C8321D]">{errors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="prediction-gender" className={LABEL_CLASS}>
              Gender <span className="text-[#C8321D]">*</span>
            </label>
            <div className="relative mt-2">
              <select
                id="prediction-gender"
                name="gender"
                required
                value={values.gender}
                onChange={(event) => updateField("gender", event.target.value)}
                className={`${INPUT_CLASS} appearance-none pr-10 ${errorClass("gender")} ${
                  values.gender ? "" : "text-[#9F9995]"
                }`}
              >
                <option value="">Select your gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#D9A94F]"
                aria-hidden="true"
              />
            </div>
            {errors.gender && (
              <p className="mt-1.5 text-xs text-[#C8321D]">{errors.gender}</p>
            )}
          </div>

          <div>
            <label htmlFor="prediction-email" className={LABEL_CLASS}>
              Email Address <span className="text-[#9F9995]">(Optional)</span>
            </label>
            <input
              id="prediction-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email address"
              value={values.email}
              onChange={(event) => updateField("email", event.target.value)}
              className={`mt-2 ${INPUT_CLASS} ${errorClass("email")}`}
            />
            {errors.email && (
              <p className="mt-1.5 text-xs text-[#C8321D]">{errors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="prediction-date-of-birth" className={LABEL_CLASS}>
              Date of Birth <span className="text-[#C8321D]">*</span>
            </label>
            <DatePickerField
              id="prediction-date-of-birth"
              personLabel="your"
              inputName="dateOfBirth"
              isoValue={values.dateOfBirth}
              invalid={Boolean(errors.dateOfBirth)}
              isOpen={isDatePickerOpen}
              onOpen={() => setIsDatePickerOpen(true)}
              onClose={closeDatePicker}
              onChange={(iso) => updateField("dateOfBirth", iso)}
              inputClassName={`${INPUT_CLASS} pr-11 ${errorClass("dateOfBirth")}`}
              iconClassName="absolute right-3 top-1/2 flex size-4 -translate-y-1/2 items-center justify-center text-[#D9A94F]"
            />
            {errors.dateOfBirth && (
              <p className="mt-1.5 text-xs text-[#C8321D]">
                {errors.dateOfBirth}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="prediction-time-of-birth" className={LABEL_CLASS}>
              Time of Birth <span className="text-[#C8321D]">*</span>
            </label>
            <TimePickerField
              id="prediction-time-of-birth"
              personLabel="your"
              inputName="timeOfBirth"
              value={values.timeOfBirth}
              invalid={Boolean(errors.timeOfBirth)}
              onChange={(value) => updateField("timeOfBirth", value)}
              inputClassName={`${INPUT_CLASS} pr-11 ${errorClass("timeOfBirth")}`}
              iconColorClassName="text-[#D9A94F]"
            />
            {errors.timeOfBirth && (
              <p className="mt-1.5 text-xs text-[#C8321D]">
                {errors.timeOfBirth}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="prediction-place-of-birth" className={LABEL_CLASS}>
              Place of Birth <span className="text-[#C8321D]">*</span>
            </label>
            <input
              id="prediction-place-of-birth"
              name="placeOfBirth"
              type="text"
              autoComplete="address-level2"
              required
              placeholder="e.g. Tiruvannamalai, Tamil Nadu, India"
              value={values.placeOfBirth}
              onChange={(event) => updateField("placeOfBirth", event.target.value)}
              className={`mt-2 ${INPUT_CLASS} ${errorClass("placeOfBirth")}`}
            />
            {errors.placeOfBirth && (
              <p className="mt-1.5 text-xs text-[#C8321D]">
                {errors.placeOfBirth}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="prediction-chart-style" className={LABEL_CLASS}>
              Chart Style
            </label>
            <div className="relative mt-2">
              <select
                id="prediction-chart-style"
                name="chartStyle"
                value={values.chartStyle}
                onChange={(event) =>
                  updateField(
                    "chartStyle",
                    event.target.value === "North Indian"
                      ? "North Indian"
                      : "South Indian"
                  )
                }
                className={`${INPUT_CLASS} appearance-none pr-10`}
              >
                <option value="South Indian">South Indian</option>
                <option value="North Indian">North Indian</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#D9A94F]"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        <section
          aria-label="Vedha Consultation"
          className="veda-consultation-card mt-6 rounded-[4px] border border-[#D8E5D9] bg-[#FFFEFA] px-4 py-4"
        >
          <div className="mb-3 flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C8321D]">
              VEDHA CONSULTATION
            </span>
            <span className="h-px flex-1 bg-[#EFEAE6]" />
            <span className="text-[10px] text-[#8E8682]">
              Question {consultationStep} of 2
            </span>
          </div>

          <div>
            <label
              htmlFor={`prediction-vedha-question-${consultationStep}`}
              className={LABEL_CLASS}
            >
              <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#C8321D] text-[10px] font-bold text-white">
                {consultationStep}
              </span>
              {consultationStep === 1 ? (
                <>
                  FIRST QUESTION <span className="text-[#C8321D]">*</span>
                </>
              ) : (
                <>
                  SECOND QUESTION{" "}
                  <span className="text-[#9F9995]">(Optional)</span>
                </>
              )}
            </label>
            <textarea
              id={`prediction-vedha-question-${consultationStep}`}
              rows={2}
              value={consultationStep === 1 ? consultationFirst : consultationSecond}
              onChange={(event) => {
                if (consultationStep === 1) {
                  setConsultationFirst(event.target.value);
                } else {
                  setConsultationSecond(event.target.value);
                }
                if (consultationError) setConsultationError(null);
              }}
              placeholder={
                consultationStep === 1
                  ? "e.g. What are my marriage prospects and the nature of my future partner?"
                  : "e.g. What is the trajectory of my professional career in the coming years?"
              }
              className={`${TEXTAREA_CLASS} ${
                consultationStep === 1 ? "bg-white" : "bg-[#FFFEFA]"
              } ${consultationError ? "border-[#C8321D]" : "border-[#D8D4D3]"}`}
            />
            {consultationError && (
              <p className="mt-1.5 text-xs text-[#C8321D]">{consultationError}</p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {consultationStep === 1 ? (
                <button
                  type="button"
                  onClick={handleConsultationNext}
                  className={CONSULTATION_NEXT_BUTTON_CLASS}
                >
                  Next: Second Question (Optional)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleConsultationBack}
                  className={CONSULTATION_BACK_BUTTON_CLASS}
                >
                  Back to First Question
                </button>
              )}
            </div>
          </div>
        </section>

        <button
          type="submit"
          disabled={loading}
          className="mt-7 inline-flex h-[48px] cursor-pointer items-center justify-center rounded-[4px] bg-[#C8321D] px-8 text-[13px] font-bold uppercase tracking-[0.16em] text-white shadow-[0_10px_20px_-12px_rgba(200,50,29,0.85)] transition-colors duration-200 hover:bg-[#A82614] disabled:opacity-60"
        >
          {loading ? "GENERATING PREDICTION..." : "GENERATE PREDICTION"}
        </button>

        {status && (
          <p
            role={status.startsWith("Error") ? "alert" : "status"}
            className="mt-4 text-xs leading-6 text-[#6B5A4E] sm:text-sm"
          >
            {status}
          </p>
        )}
      </form>

      {predictResult && astro && report && (
        <div
          ref={resultsRef}
          aria-live="polite"
          className="mt-10 space-y-10"
        >
          {/* 1. Vedha Consultation Answers + Retrieved Book Sources */}
          <div className="prediction-result-card rounded-[4px] border border-[#D8E5D9] border-t-2 border-t-[#C8321D] bg-white px-5 py-7 shadow-[0_10px_30px_-20px_rgba(48,35,30,0.28)] sm:px-6 sm:py-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE6] pb-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C8321D]">
                Vedha Reading
              </span>
              <span className="text-[10px] text-[#8E8682]">
                Chart-grounded · {a2 ? "Consultation complete (2 / 2)" : "Question 1 of 2"}
              </span>
            </div>

            <div className="space-y-6">
              {a1 && (
                <VedhaAnswerCard
                  index={1}
                  question={submittedQuestions.q1}
                  parsed={a1}
                />
              )}
              {a2 && (
                <>
                  <div className="h-px bg-[#EFEAE6]" />
                  <VedhaAnswerCard
                    index={2}
                    question={submittedQuestions.q2}
                    parsed={a2}
                  />
                </>
              )}
            </div>

            {/* Inline Question 2 prompt if only Question 1 was asked */}
            {!a2 && (
              <div className="mt-6 border-t border-[#EFEAE6] pt-5">
                <form noValidate onSubmit={handleFollowUpQ2Submit}>
                  <label htmlFor="prediction-followup-q2" className={LABEL_CLASS}>
                    <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#C8321D] text-[10px] font-bold text-white">
                      2
                    </span>
                    Second Question <span className="text-[#C8321D]">*</span>
                  </label>
                  <textarea
                    id="prediction-followup-q2"
                    rows={2}
                    value={followUpQ2}
                    onChange={(e) => {
                      setFollowUpQ2(e.target.value);
                      if (followUpError) setFollowUpError(null);
                    }}
                    placeholder="e.g. What is the trajectory of my professional career in the coming years?"
                    disabled={followUpLoading}
                    className={`${TEXTAREA_CLASS} bg-[#FFFEFA] disabled:opacity-60 ${
                      followUpError ? "border-[#C8321D]" : "border-[#D8D4D3]"
                    }`}
                  />
                  {followUpError && (
                    <p className="mt-1.5 text-xs text-[#C8321D]">
                      {followUpError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={followUpLoading}
                    className="mt-4 inline-flex h-[46px] cursor-pointer items-center justify-center rounded-[4px] bg-[#C8321D] px-7 text-[12px] font-bold uppercase tracking-[0.16em] text-white shadow-[0_10px_20px_-12px_rgba(200,50,29,0.85)] transition-colors duration-200 hover:bg-[#A82614] disabled:opacity-60"
                  >
                    {followUpLoading
                      ? "Consulting Scriptures..."
                      : "Ask Second Question"}
                  </button>
                </form>
              </div>
            )}

            {sources.length > 0 && (
              <div className="mt-6 border-t border-[#EFEAE6] pt-4">
                <button
                  type="button"
                  onClick={() => setShowVedhaSources((v) => !v)}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#6B5A4E] hover:text-[#C8321D]"
                >
                  <BookOpen className="size-3.5 text-[#C8321D]" />
                  <span>
                    {showVedhaSources ? "Hide" : "View"} PDF Book Sources (
                    {sources.length})
                  </span>
                </button>

                {showVedhaSources && (
                  <ul className="mt-3 space-y-2">
                    {sources.map((src) => (
                      <li
                        key={src.chunkId}
                        className="rounded border border-[#EFEAE6] bg-[#FFFEFA] p-3 text-xs text-[#4A3B32]"
                      >
                        <div className="font-semibold text-[#C8321D]">
                          {src.bookTitle}
                          {src.chapter ? ` · ${src.chapter}` : ""}
                          {src.slokaRef ? ` · ${src.slokaRef}` : ""}
                          {` · p. ${src.page}`}
                        </div>
                        <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-[#6B5A4E]">
                          {src.content.replace(/\s+/g, " ").trim()}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* 2. Chart Summary & Sidereal Charts (D1 & D9) */}
          <section className="border-t border-[#EFEAE6] pt-8">
            <p className="text-sm font-medium text-[#C8321D]">
              Dear {astro.native.firstName},
            </p>
            <h2 className="mt-3 text-base font-bold uppercase tracking-[0.06em] text-[#C8321D] sm:text-lg">
              CHART SUMMARY OF {astro.native.name.toUpperCase()}
            </h2>
            <p className="mt-1.5 text-xs text-[#6B5A4E]">
              {formatDisplayDate(astro.native.dob)}, {astro.native.tob.slice(0, 5)} local time,{" "}
              {cityShort}. Lagna: {toRasiIast(astro.astronomy.lagna.rasi)}{" "}
              {formatDms(astro.astronomy.lagna.degree)} · Moon:{" "}
              {toRasiIast(astro.astronomy.planets.Moon.rasi)} (
              {toNakshatraIast(astro.astronomy.planets.Moon.nakshatra)}) · Daśā:{" "}
              {toGrahaIast(astro.runningDasha.mahadasha)}–
              {toGrahaIast(astro.runningDasha.antardasha)}.
            </p>

            <div
              className="mt-4 flex flex-wrap gap-2"
              role="group"
              aria-label="Chart style"
            >
              <button
                type="button"
                onClick={() => setDisplayStyle("south")}
                className={`cursor-pointer rounded-[2px] px-4 py-2 text-xs font-semibold transition-colors ${
                  displayStyle === "south"
                    ? "bg-[#C8321D] text-white"
                    : "border border-[#D8E5D9] bg-[#F6FAF7] text-[#30231E]"
                }`}
              >
                South Indian style
              </button>
              <button
                type="button"
                onClick={() => setDisplayStyle("north")}
                className={`cursor-pointer rounded-[2px] px-4 py-2 text-xs font-semibold transition-colors ${
                  displayStyle === "north"
                    ? "bg-[#C8321D] text-white"
                    : "border border-[#D8E5D9] bg-[#F6FAF7] text-[#30231E]"
                }`}
              >
                North Indian style
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-8 md:grid-cols-2">
              <div>
                <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.08em] text-[#C8321D]">
                  RĀŚI CHART (D1)
                </h3>
                <VedicChartGrid
                  style={displayStyle}
                  data={buildD1Occupants(astro)}
                  chartLabel="Rāśi Chart (D1)"
                />
              </div>
              <div>
                <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.08em] text-[#C8321D]">
                  NAVĀṀŚA CHART (D9)
                </h3>
                <VedicChartGrid
                  style={displayStyle}
                  data={buildD9Occupants(astro)}
                  chartLabel="Navāṁśa Chart (D9)"
                />
              </div>
            </div>
          </section>

          {/* 3. Vedic Horoscope Predictions (RAG Evidence Blocks) */}
          <section className="border-t border-[#EFEAE6] pt-8">
            <h3 className="text-sm font-bold uppercase tracking-[0.08em] text-[#C8321D]">
              VEDIC HOROSCOPE PREDICTIONS
            </h3>
            <RagEvidenceBlock
              section={report.vedicPredictions.overview}
              title="Chart Overview"
            />
            <RagEvidenceBlock
              section={report.vedicPredictions.lagnaPersonality}
              title="Lagna & Personality"
            />
            <RagEvidenceBlock
              section={report.vedicPredictions.careerKarma}
              title="Career & Karma (10th / 11th Bhāva)"
            />
            <RagEvidenceBlock
              section={report.vedicPredictions.marriageRelationships}
              title="Marriage & Relationships (7th Bhāva / Upapada)"
            />
            <RagEvidenceBlock
              section={report.vedicPredictions.wealthFortune}
              title="Wealth, Dharma & Fortune"
            />
            <RagEvidenceBlock
              section={report.dashaBhukti}
              title="Daśā-Bhukti & Transits"
            />
            <RagEvidenceBlock
              section={report.doshas}
              title="Doṣas & Remedial Insights"
            />
          </section>
        </div>
      )}
    </div>
  );
}
