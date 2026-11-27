"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { DatePickerField } from "@/features/compatibility/components/date-picker-field";
import { TimePickerField } from "@/features/compatibility/components/time-picker-field";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

const INPUT_CLASS =
  "h-[50px] w-full rounded-[4px] border border-[#D8D4D3] bg-white px-4 text-sm text-[#30231E] outline-none transition-colors placeholder:text-[#9F9995] focus-visible:border-[#C8321D] focus-visible:ring-2 focus-visible:ring-[#C8321D]/20";

const LABEL_CLASS =
  "block text-[12px] font-semibold uppercase tracking-[0.14em] text-[#30231E]";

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

/**
 * Heuristic: detect if a single field has two questions packed in.
 * Returns [q1, q2] if a split is found, otherwise null.
 */
function trySplitTwoQuestions(text: string): [string, string] | null {
  const t = text.trim();

  // Pattern 1: "1. ... 2. ..."  or  "1) ... 2) ..."
  const numbered = t.match(/^(?:1[.)][\s]*)([^\n]+?)(?:[\s]*2[.)][\s]*)([^\n]+)$/i);
  if (numbered) return [numbered[1].trim(), numbered[2].trim()];

  // Pattern 2: two sentences each ending with "?"
  const twoQ = t.match(/^([\s\S]+?\?)[ \t]+([\s\S]+?\?)[ \t]*$/);
  if (twoQ) return [twoQ[1].trim(), twoQ[2].trim()];

  // Pattern 3: separated by newline
  const lines = t.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  if (lines.length === 2) return [lines[0], lines[1]];

  return null;
}

type QStep = "q1_idle" | "q1_loading" | "q2_idle" | "q2_loading" | "closed";

type FormValues = {
  name: string;
  gender: string;
  email: string;
  dateOfBirth: string;
  timeOfBirth: string;
  placeOfBirth: string;
  chartStyle: string;
};

type FormErrors = Partial<Record<keyof FormValues | "question", string>>;

interface PredictionSource {
  refId: string;
  chunkId: number;
  bookTitle: string;
  filename?: string | null;
  author: string | null;
  authority: string | null;
  chapter: string | null;
  slokaRef?: string | null;
  page: number;
  score: number;
  content: string;
}

interface PredictionResponse {
  success: boolean;
  answer1: string;
  answer2?: string;
  sources: PredictionSource[];
  model?: string;
  astrologyData: {
    native: { name: string; dob: string; tob: string; place: string };
    astronomy: {
      ayanamsa: string;
      lagna: { rasi: string; degree: number; nakshatra: string; pada: number; lord: string };
      planets: Record<
        string,
        {
          rasi: string;
          house: number;
          degree: number;
          dignity: string;
          nakshatra: string;
          pada: number;
          isRetrograde?: boolean;
          navamsaRasi: string;
        }
      >;
    };
    runningDasha: {
      mahadasha: string;
      antardasha: string;
      pratyantardasha: string;
      startDate: string;
      endDate: string;
    };
  };
}

/** Extracted parts of a single-question LLM answer */
interface ParsedAnswer {
  prose: string;
  shloka?: string;
  source?: string;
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
  if (values.email.trim() && !EMAIL_PATTERN.test(values.email.trim()))
    errors.email = "Please enter a valid email address.";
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
  if (!values.placeOfBirth.trim()) errors.placeOfBirth = "Please enter your place of birth.";
  return errors;
}

/**
 * Splits a raw LLM answer block into { prose, shloka, source }.
 * The LLM is prompted to embed a shloka banner and a "— Source:" attribution line.
 */
function parseAnswerBlock(raw: string): ParsedAnswer {
  if (!raw) return { prose: "" };

  // Extract shloka block between ॥ markers
  const shlokaMatch = raw.match(/॥[\s\S]*?॥(?:[\s\S]*?(?=—\s*Source:|$))?/);
  const sourceMatch = raw.match(/—\s*Source:\s*(.+)/);

  let prose = raw;
  let shloka: string | undefined;
  let source: string | undefined;

  if (shlokaMatch) {
    shloka = shlokaMatch[0].replace(/—\s*Source:[\s\S]*$/, "").trim();
    prose = raw.replace(shlokaMatch[0], "").replace(/—\s*Source:[\s\S]*$/, "").trim();
  }
  if (sourceMatch) source = sourceMatch[1].trim();

  return { prose, shloka, source };
}

export function JatakaForm() {
  const [values, setValues] = React.useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [status, setStatus] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [isDatePickerOpen, setIsDatePickerOpen] = React.useState(false);

  // Sequential question state machine
  const [qStep, setQStep] = React.useState<QStep>("q1_idle");
  const [currentQuestion, setCurrentQuestion] = React.useState("");
  const [q1Text, setQ1Text] = React.useState("");
  const [q1Result, setQ1Result] = React.useState<PredictionResponse | null>(null);
  const [q2Text, setQ2Text] = React.useState("");
  const [q2Result, setQ2Result] = React.useState<PredictionResponse | null>(null);
  const resultsRef = React.useRef<HTMLDivElement>(null);

  const closeDatePicker = React.useCallback(() => setIsDatePickerOpen(false), []);

  const updateField = <K extends keyof FormValues>(field: K, value: FormValues[K]) => {
    setValues((cur) => ({ ...cur, [field]: value }));
    setErrors((cur) => {
      if (!cur[field]) return cur;
      const next = { ...cur };
      delete next[field];
      return next;
    });
    setStatus(null);
  };

  const fillSampleDevipriya = () => {
    setValues({
      name: "Devipriya",
      gender: "female",
      email: "",
      dateOfBirth: "1997-01-24",
      timeOfBirth: "13:55",
      placeOfBirth: "Tiruvannamalai, Tamil Nadu, India",
      chartStyle: "South Indian",
    });
    setErrors({});
    setStatus(null);
    setQStep("q1_idle");
    setCurrentQuestion("What are my marriage prospects and the nature of my future partner?");
    setQ1Text("");
    setQ1Result(null);
    setQ2Text("");
    setQ2Result(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    closeDatePicker();

    if (qStep === "closed" || qStep === "q1_loading" || qStep === "q2_loading") {
      return;
    }

    // Validate birth details first
    const detailErrors = validateDetails(values);
    if (Object.keys(detailErrors).length > 0) {
      setErrors(detailErrors);
      return;
    }

    // Validate single question
    const questionText = currentQuestion.trim();
    if (!questionText) {
      setErrors((e) => ({ ...e, question: "Please enter your question before submitting." }));
      return;
    }
    if (trySplitTwoQuestions(questionText)) {
      setErrors((e) => ({
        ...e,
        question: "Please ask only one question at a time. You may ask your second question after receiving this answer.",
      }));
      return;
    }
    setErrors({});

    const isQ1 = qStep === "q1_idle";

    if (isQ1) {
      setQStep("q1_loading");
      setQ1Text(questionText);
    } else {
      setQStep("q2_loading");
      setQ2Text(questionText);
    }

    setLoading(true);
    setStatus("Calculating sidereal birth chart and retrieving classical scripture references...");
    setCurrentQuestion("");

    try {
      const res = await fetch("/api/astrology/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          gender: values.gender,
          dob: values.dateOfBirth,
          tob: values.timeOfBirth.length === 5 ? `${values.timeOfBirth}:00` : values.timeOfBirth,
          place: values.placeOfBirth.trim(),
          firstQuery: questionText,
          secondQuery: "",
          mode: "referenced",
        }),
      });
      const data: PredictionResponse = await res.json();
      if (!res.ok) throw new Error((data as { error?: string }).error || `Prediction request failed (${res.status})`);

      if (isQ1) {
        setQ1Result(data);
        setQStep("q2_idle");
        setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
      } else {
        setQ2Result(data);
        setQStep("closed");
        setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
      }
      setStatus(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to generate birth chart reading.";
      setStatus(`Error: ${msg}`);
      setCurrentQuestion(questionText);
      setQStep(isQ1 ? "q1_idle" : "q2_idle");
    } finally {
      setLoading(false);
    }
  };

  const chartResult = q1Result ?? q2Result;
  const a1 = q1Result ? parseAnswerBlock(q1Result.answer1) : null;
  const a2 = q2Result ? parseAnswerBlock(q2Result.answer1) : null;

  return (
    <div className="space-y-8">
      <form
        noValidate
        onSubmit={handleSubmit}
        className="mt-16 rounded-[4px] border border-[#D8E5D9] border-t-2 border-t-[#C8321D] bg-white px-5 py-7 shadow-[0_10px_30px_-20px_rgba(48,35,30,0.28)] sm:px-6 sm:py-8"
        style={{ fontFamily: SERIF_FONT }}
      >
        {/* Header */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE6] pb-3">
          <span className="text-xs text-[#6B5A4E]">
            Computes sidereal Lahiri placements &amp; retrieves references from classical Jyotiṣa texts.
          </span>
          <button
            type="button"
            onClick={fillSampleDevipriya}
            className="cursor-pointer text-xs font-semibold text-[#C8321D] underline underline-offset-4 hover:text-[#A82614]"
          >
            Load Sample (Devipriya · 24 Jan 1997)
          </button>
        </div>

        {/* Birth Details Grid */}
        <div className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2 md:gap-x-5 md:gap-y-3">
          {/* Name */}
          <div>
            <label htmlFor="jataka-name" className={LABEL_CLASS}>
              Name <span className="text-[#C8321D]">*</span>
            </label>
            <input
              id="jataka-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              aria-required="true"
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? "jataka-name-error" : undefined}
              placeholder="Full name"
              value={values.name}
              onChange={(e) => updateField("name", e.target.value)}
              className={`mt-2 ${INPUT_CLASS} ${errors.name ? "border-[#C8321D]" : ""}`}
            />
            {errors.name && (
              <p id="jataka-name-error" className="mt-1.5 text-xs text-[#C8321D]">{errors.name}</p>
            )}
          </div>

          {/* Gender */}
          <div>
            <label htmlFor="jataka-gender" className={LABEL_CLASS}>
              Gender <span className="text-[#C8321D]">*</span>
            </label>
            <div className="relative mt-2">
              <select
                id="jataka-gender"
                name="gender"
                required
                aria-required="true"
                aria-invalid={errors.gender ? true : undefined}
                aria-describedby={errors.gender ? "jataka-gender-error" : undefined}
                value={values.gender}
                onChange={(e) => updateField("gender", e.target.value)}
                className={`${INPUT_CLASS} appearance-none pr-10 ${errors.gender ? "border-[#C8321D]" : ""} ${values.gender ? "" : "text-[#9F9995]"}`}
              >
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#D9A94F]" aria-hidden="true" />
            </div>
            {errors.gender && (
              <p id="jataka-gender-error" className="mt-1.5 text-xs text-[#C8321D]">{errors.gender}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="jataka-email" className={LABEL_CLASS}>
              Email Address <span className="text-[#9F9995]">(Optional)</span>
            </label>
            <input
              id="jataka-email"
              name="email"
              type="email"
              autoComplete="email"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? "jataka-email-error" : undefined}
              placeholder="name@example.com"
              value={values.email}
              onChange={(e) => updateField("email", e.target.value)}
              className={`mt-2 ${INPUT_CLASS} ${errors.email ? "border-[#C8321D]" : ""}`}
            />
            {errors.email && (
              <p id="jataka-email-error" className="mt-1.5 text-xs text-[#C8321D]">{errors.email}</p>
            )}
          </div>

          {/* Date of Birth */}
          <div>
            <label htmlFor="jataka-date-of-birth" className={LABEL_CLASS}>
              Date of Birth <span className="text-[#C8321D]">*</span>
            </label>
            <DatePickerField
              id="jataka-date-of-birth"
              personLabel="your"
              inputName="dateOfBirth"
              isoValue={values.dateOfBirth}
              invalid={Boolean(errors.dateOfBirth)}
              describedBy={errors.dateOfBirth ? "jataka-date-of-birth-error" : undefined}
              isOpen={isDatePickerOpen}
              onOpen={() => setIsDatePickerOpen(true)}
              onClose={closeDatePicker}
              onChange={(iso) => updateField("dateOfBirth", iso)}
              inputClassName={`${INPUT_CLASS} pr-11 ${errors.dateOfBirth ? "border-[#C8321D]" : ""}`}
              iconClassName="absolute right-3 top-1/2 flex size-4 -translate-y-1/2 items-center justify-center text-[#D9A94F] transition-colors hover:text-[#C8321D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]"
            />
            {errors.dateOfBirth && (
              <p id="jataka-date-of-birth-error" className="mt-1.5 text-xs text-[#C8321D]">{errors.dateOfBirth}</p>
            )}
          </div>

          {/* Time of Birth */}
          <div>
            <label htmlFor="jataka-time-of-birth" className={LABEL_CLASS}>
              Time of Birth <span className="text-[#C8321D]">*</span>
            </label>
            <TimePickerField
              id="jataka-time-of-birth"
              personLabel="your"
              inputName="timeOfBirth"
              value={values.timeOfBirth}
              invalid={Boolean(errors.timeOfBirth)}
              describedBy={errors.timeOfBirth ? "jataka-time-of-birth-error" : undefined}
              onChange={(value) => updateField("timeOfBirth", value)}
              inputClassName={`${INPUT_CLASS} pr-11`}
              iconColorClassName="text-[#D9A94F]"
            />
            {errors.timeOfBirth && (
              <p id="jataka-time-of-birth-error" className="mt-1.5 text-xs text-[#C8321D]">{errors.timeOfBirth}</p>
            )}
          </div>

          {/* Place of Birth */}
          <div>
            <label htmlFor="jataka-place-of-birth" className={LABEL_CLASS}>
              Place of Birth <span className="text-[#C8321D]">*</span>
            </label>
            <input
              id="jataka-place-of-birth"
              name="placeOfBirth"
              type="text"
              autoComplete="address-level2"
              required
              aria-required="true"
              aria-invalid={errors.placeOfBirth ? true : undefined}
              aria-describedby={errors.placeOfBirth ? "jataka-place-of-birth-error" : undefined}
              placeholder="e.g. Tiruvannamalai, Tamil Nadu, India"
              value={values.placeOfBirth}
              onChange={(e) => updateField("placeOfBirth", e.target.value)}
              className={`mt-2 ${INPUT_CLASS} ${errors.placeOfBirth ? "border-[#C8321D]" : ""}`}
            />
            {errors.placeOfBirth && (
              <p id="jataka-place-of-birth-error" className="mt-1.5 text-xs text-[#C8321D]">{errors.placeOfBirth}</p>
            )}
          </div>

          {/* Chart Style */}
          <div>
            <label htmlFor="jataka-chart-style" className={LABEL_CLASS}>Chart Style</label>
            <div className="relative mt-2">
              <select
                id="jataka-chart-style"
                name="chartStyle"
                value={values.chartStyle}
                onChange={(e) => updateField("chartStyle", e.target.value)}
                className={`${INPUT_CLASS} appearance-none pr-10`}
              >
                <option value="South Indian">South Indian</option>
                <option value="North Indian">North Indian</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#D9A94F]" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* ── Initial Vedha Consultation (before Q1 is answered) ── */}
        {!q1Result && (
          <>
            <div className="mt-6 rounded-[4px] border border-[#D8E5D9] bg-[#FFFEFA] px-4 py-4">
              <div className="mb-3 flex items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C8321D]">
                  Vedha Consultation
                </span>
                <span className="h-px flex-1 bg-[#EFEAE6]" />
                <span className="text-[10px] text-[#8E8682]">Question 1 of 2</span>
              </div>

              <p className="mb-3 text-[11px] leading-relaxed text-[#8A6050]">
                Ask one question at a time. Submit your first question and receive its answer, then ask
                your second in the same consultation. No more than 2 questions are allowed.
              </p>

              <div>
                <label htmlFor="jataka-question" className={LABEL_CLASS}>
                  <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#C8321D] text-[10px] font-bold text-white">
                    1
                  </span>
                  First Question
                  <span className="ml-1 text-[#C8321D]">*</span>
                </label>
                <textarea
                  id="jataka-question"
                  rows={2}
                  value={currentQuestion}
                  onChange={(e) => {
                    setCurrentQuestion(e.target.value);
                    if (errors.question) setErrors((c) => { const n = { ...c }; delete n.question; return n; });
                  }}
                  placeholder="e.g. What are my marriage prospects and the nature of my future partner?"
                  disabled={qStep === "q1_loading"}
                  aria-invalid={errors.question ? true : undefined}
                  aria-describedby={errors.question ? "jataka-question-error" : undefined}
                  className={`mt-2 w-full rounded-[4px] border bg-white px-4 py-3 text-sm text-[#30231E] outline-none transition-colors placeholder:text-[#9F9995] focus-visible:border-[#C8321D] focus-visible:ring-2 focus-visible:ring-[#C8321D]/20 disabled:opacity-60 ${errors.question ? "border-[#C8321D]" : "border-[#D8D4D3]"}`}
                />
                {errors.question && (
                  <p id="jataka-question-error" className="mt-1.5 text-xs text-[#C8321D]">
                    {errors.question}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-7 inline-flex h-[50px] cursor-pointer items-center justify-center rounded-[4px] bg-[#C8321D] px-8 text-[13px] font-bold uppercase tracking-[0.16em] text-white shadow-[0_10px_20px_-12px_rgba(200,50,29,0.85)] transition-colors duration-200 hover:bg-[#A82614] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8321D]"
            >
              {loading ? "Consulting Scriptures..." : "Cast Chart & Get Answer"}
            </button>

            {status && (
              <p role="status" className="mt-4 text-xs leading-6 text-[#6B5A4E] sm:text-sm">
                {status}
              </p>
            )}
          </>
        )}
      </form>


      {/* ── Results ── */}
      {chartResult && (
        <div ref={resultsRef} className="space-y-6" style={{ fontFamily: SERIF_FONT }}>

          {/* Sidereal Chart Table */}
          <div className="rounded-[4px] border border-[#D8E5D9] bg-white p-6 shadow-[0_10px_30px_-20px_rgba(48,35,30,0.28)]">
            <h2 className="text-lg font-bold text-[#C8321D]">
              Calculated Sidereal Chart · {chartResult.astrologyData.native.name}
            </h2>
            <p className="mt-1 text-xs text-[#6B5A4E]">
              {chartResult.astrologyData.native.dob} · {chartResult.astrologyData.native.tob} ·{" "}
              {chartResult.astrologyData.native.place} · Ayanāṁśa:{" "}
              {chartResult.astrologyData.astronomy.ayanamsa}
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded border border-[#EFEAE6] bg-[#FFFEFA] p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8682]">Ascendant (Lagna)</div>
                <div className="mt-1 text-sm font-bold text-[#30231E]">
                  {chartResult.astrologyData.astronomy.lagna.rasi} ({chartResult.astrologyData.astronomy.lagna.degree}°)
                </div>
                <div className="text-xs text-[#6B5A4E]">
                  Lord: {chartResult.astrologyData.astronomy.lagna.lord} · {chartResult.astrologyData.astronomy.lagna.nakshatra} (P{chartResult.astrologyData.astronomy.lagna.pada})
                </div>
              </div>

              <div className="rounded border border-[#EFEAE6] bg-[#FFFEFA] p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8682]">Moon Sign &amp; Nakṣatra</div>
                <div className="mt-1 text-sm font-bold text-[#30231E]">
                  {chartResult.astrologyData.astronomy.planets.Moon?.rasi} ({chartResult.astrologyData.astronomy.planets.Moon?.degree}°)
                </div>
                <div className="text-xs text-[#6B5A4E]">
                  {chartResult.astrologyData.astronomy.planets.Moon?.nakshatra} (Pada {chartResult.astrologyData.astronomy.planets.Moon?.pada})
                </div>
              </div>

              <div className="rounded border border-[#EFEAE6] bg-[#FFFEFA] p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8682]">Running Vimśottarī Daśā</div>
                <div className="mt-1 text-sm font-bold text-[#30231E]">
                  {chartResult.astrologyData.runningDasha.mahadasha} – {chartResult.astrologyData.runningDasha.antardasha} – {chartResult.astrologyData.runningDasha.pratyantardasha}
                </div>
                <div className="text-xs text-[#6B5A4E]">
                  {chartResult.astrologyData.runningDasha.startDate} to {chartResult.astrologyData.runningDasha.endDate}
                </div>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#D8E5D9] text-[#8E8682]">
                    <th className="py-2 pr-3 font-semibold">Graha</th>
                    <th className="py-2 pr-3 font-semibold">House</th>
                    <th className="py-2 pr-3 font-semibold">Rāśi</th>
                    <th className="py-2 pr-3 font-semibold">Degree</th>
                    <th className="py-2 pr-3 font-semibold">Nakṣatra</th>
                    <th className="py-2 pr-3 font-semibold">Navāṁśa (D9)</th>
                    <th className="py-2 font-semibold">Dignity</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(chartResult.astrologyData.astronomy.planets).map(([graha, pos]) => (
                    <tr key={graha} className="border-b border-[#EFEAE6] text-[#30231E]">
                      <td className="py-2 pr-3 font-semibold">{graha}{pos.isRetrograde ? " (R)" : ""}</td>
                      <td className="py-2 pr-3">{pos.house}</td>
                      <td className="py-2 pr-3">{pos.rasi}</td>
                      <td className="py-2 pr-3">{pos.degree}°</td>
                      <td className="py-2 pr-3">{pos.nakshatra} (P{pos.pada})</td>
                      <td className="py-2 pr-3">{pos.navamsaRasi}</td>
                      <td className="py-2">{pos.dignity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Unified Vedha Consultation Chat Box */}
          <div className="rounded-[4px] border border-[#D8E5D9] border-t-2 border-t-[#C8321D] bg-white p-6 shadow-[0_10px_30px_-20px_rgba(48,35,30,0.28)]">
            <div className="mb-5 flex items-center gap-2 border-b border-[#EFEAE6] pb-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C8321D]">
                Vedha Consultation
              </span>
              <span className="h-px flex-1 bg-[#EFEAE6]" />
              <span className="text-[10px] text-[#8E8682]">
                {qStep === "closed" ? "Consultation complete (2 / 2)" : "Question 2 of 2"}
              </span>
            </div>

            <div className="space-y-6">
              {a1 && <AnswerCard index={1} question={q1Text} parsed={a1} />}

              {a2 && (
                <>
                  <div className="h-px bg-[#EFEAE6]" />
                  <AnswerCard index={2} question={q2Text} parsed={a2} />
                </>
              )}
            </div>

            <div className="mt-6 border-t border-[#EFEAE6] pt-5">
              {qStep !== "closed" ? (
                <form noValidate onSubmit={handleSubmit}>
                  <label htmlFor="jataka-question" className={LABEL_CLASS}>
                    <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#C8321D] text-[10px] font-bold text-white">
                      2
                    </span>
                    Second Question
                    <span className="ml-1 text-[#C8321D]">*</span>
                  </label>
                  <textarea
                    id="jataka-question"
                    rows={2}
                    value={currentQuestion}
                    onChange={(e) => {
                      setCurrentQuestion(e.target.value);
                      if (errors.question) setErrors((c) => { const n = { ...c }; delete n.question; return n; });
                    }}
                    placeholder="e.g. What is the trajectory of my professional career in the coming years?"
                    disabled={qStep === "q2_loading"}
                    aria-invalid={errors.question ? true : undefined}
                    aria-describedby={errors.question ? "jataka-question-error" : undefined}
                    className={`mt-2 w-full rounded-[4px] border bg-[#FFFEFA] px-4 py-3 text-sm text-[#30231E] outline-none transition-colors placeholder:text-[#9F9995] focus-visible:border-[#C8321D] focus-visible:ring-2 focus-visible:ring-[#C8321D]/20 disabled:opacity-60 ${errors.question ? "border-[#C8321D]" : "border-[#D8D4D3]"}`}
                  />
                  {errors.question && (
                    <p id="jataka-question-error" className="mt-1.5 text-xs text-[#C8321D]">
                      {errors.question}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-4 inline-flex h-[46px] cursor-pointer items-center justify-center rounded-[4px] bg-[#C8321D] px-7 text-[12px] font-bold uppercase tracking-[0.16em] text-white shadow-[0_10px_20px_-12px_rgba(200,50,29,0.85)] transition-colors duration-200 hover:bg-[#A82614] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8321D]"
                  >
                    {loading ? "Consulting Scriptures..." : "Ask Second Question"}
                  </button>

                  {status && (
                    <p role="status" className="mt-3 text-xs leading-6 text-[#6B5A4E] sm:text-sm">
                      {status}
                    </p>
                  )}
                </form>
              ) : (
                <div className="rounded-[4px] border border-[#2F6B4F]/30 bg-[#F6FBF5] px-4 py-3 text-center">
                  <p className="text-sm font-semibold text-[#2F6B4F]">
                    ॥ Consultation Complete ॥
                  </p>
                  <p className="mt-1 text-[12px] text-[#4A7A5A]">
                    Both questions have been asked and answered as per the Vedha rule. No additional questions are allowed in this consultation.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Answer Card ── */
interface AnswerCardProps {
  index: 1 | 2;
  question: string;
  parsed: ParsedAnswer;
}

function AnswerCard({ index, question, parsed }: AnswerCardProps) {
  const { prose, shloka, source } = parsed;
  return (
    <div>
      {/* Question Echo */}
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

      {/* Prose answer */}
      {prose && (
        <div className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#30231E]">
          {prose}
        </div>
      )}

      {/* Sanskrit Śloka Block */}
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

      {/* Source without shloka */}
      {!shloka && source && (
        <p className="mt-3 text-xs text-[#8E8682]">
          <span className="font-semibold text-[#6B5A4E]">Source:</span> {source}
        </p>
      )}
    </div>
  );
}

