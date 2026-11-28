"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { DatePickerField } from "@/features/compatibility/components/date-picker-field";
import { TimePickerField } from "@/features/compatibility/components/time-picker-field";
import type { AstrologicalChartData, GrahaName, RasiSign } from "@/lib/astrology/types";
import type { FullChartRagReport } from "@/lib/rag/full-chart-report";
import {
  formatDisplayDate,
  formatDms,
  GRAHA_SHORT,
  toGrahaIast,
  toNakshatraIast,
  toRasiIast,
} from "../lib/iast";
import { ChartOccupants, VedicChartGrid } from "./vedic-chart-grid";
import { RagEvidenceBlock } from "./rag-evidence-block";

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

function trySplitTwoQuestions(text: string): [string, string] | null {
  const t = text.trim();
  const numbered = t.match(/^(?:1[.)][\s]*)([^\n]+?)(?:[\s]*2[.)][\s]*)([^\n]+)$/i);
  if (numbered) return [numbered[1].trim(), numbered[2].trim()];
  const twoQ = t.match(/^([\s\S]+?\?)[ \t]+([\s\S]+?\?)[ \t]*$/);
  if (twoQ) return [twoQ[1].trim(), twoQ[2].trim()];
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
  chartStyle: "South Indian" | "North Indian";
};

type FormErrors = Partial<Record<keyof FormValues | "question", string>>;

interface FullReportResponse {
  success: boolean;
  astrologyData: AstrologicalChartData;
  report: FullChartRagReport;
}

interface PredictResponse {
  success: boolean;
  answer1: string;
}

interface ParsedAnswer {
  prose: string;
  shloka?: string;
  source?: string;
}

function parseAnswerBlock(raw: string): ParsedAnswer {
  if (!raw) return { prose: "" };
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

const INITIAL_VALUES: FormValues = {
  name: "",
  gender: "",
  email: "",
  dateOfBirth: "",
  timeOfBirth: "",
  placeOfBirth: "",
  chartStyle: "South Indian",
};

const GRAHA_ORDER: GrahaName[] = [
  "Sun",
  "Moon",
  "Mars",
  "Mercury",
  "Jupiter",
  "Venus",
  "Saturn",
  "Rahu",
  "Ketu",
];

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

function buildD1Occupants(astro: AstrologicalChartData): ChartOccupants {
  const byRasi: Partial<Record<RasiSign, string[]>> = {};
  const add = (rasi: RasiSign, label: string) => {
    if (!byRasi[rasi]) byRasi[rasi] = [];
    byRasi[rasi]!.push(label);
  };

  for (const graha of GRAHA_ORDER) {
    const p = astro.astronomy.planets[graha];
    if (!p) continue;
    const retro = p.isRetrograde && graha !== "Rahu" && graha !== "Ketu" ? " (R)" : "";
    add(p.rasi, `${GRAHA_SHORT[graha]}${retro}`);
  }
  add(astro.astronomy.mandi.rasi, "Mā");

  const moon = astro.astronomy.planets.Moon;
  return {
    lagnaRasi: astro.astronomy.lagna.rasi,
    byRasi,
    moonNakshatraIast: toNakshatraIast(moon.nakshatra),
    moonRasiIast: toRasiIast(moon.rasi),
    nativeName: astro.native.name,
  };
}

function buildD9Occupants(astro: AstrologicalChartData): ChartOccupants {
  const byRasi: Partial<Record<RasiSign, string[]>> = {};
  const add = (rasi: RasiSign, label: string) => {
    if (!byRasi[rasi]) byRasi[rasi] = [];
    byRasi[rasi]!.push(label);
  };

  for (const graha of GRAHA_ORDER) {
    const p = astro.astronomy.planets[graha];
    if (!p) continue;
    add(p.navamsaRasi, GRAHA_SHORT[graha]);
  }
  if (astro.astronomy.mandi.navamsaRasi) {
    add(astro.astronomy.mandi.navamsaRasi, "Mā");
  }

  const moon = astro.astronomy.planets.Moon;
  return {
    lagnaRasi: astro.astronomy.lagna.navamsaRasi || astro.astronomy.lagna.rasi,
    byRasi,
    moonNakshatraIast: toNakshatraIast(moon.nakshatra),
    moonRasiIast: toRasiIast(moon.rasi),
    nativeName: astro.native.name,
  };
}

export function JatakaForm() {
  const [values, setValues] = React.useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [status, setStatus] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [isDatePickerOpen, setIsDatePickerOpen] = React.useState(false);

  const [qStep, setQStep] = React.useState<QStep>("q1_idle");
  const [currentQuestion, setCurrentQuestion] = React.useState("");
  const [q1Text, setQ1Text] = React.useState("");
  const [q1Answer, setQ1Answer] = React.useState<string | null>(null);
  const [q2Text, setQ2Text] = React.useState("");
  const [q2Answer, setQ2Answer] = React.useState<string | null>(null);

  const [result, setResult] = React.useState<FullReportResponse | null>(null);
  const [displayStyle, setDisplayStyle] = React.useState<"south" | "north">("south");
  const [expandedDasha, setExpandedDasha] = React.useState<string | null>(null);
  const resultsRef = React.useRef<HTMLDivElement>(null);

  const closeDatePicker = React.useCallback(() => setIsDatePickerOpen(false), []);

  const updateField = <K extends keyof FormValues>(field: K, value: FormValues[K]) => {
    setValues((cur) => ({ ...cur, [field]: value }));
    if (field === "chartStyle") {
      setDisplayStyle(value === "North Indian" ? "north" : "south");
    }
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
    setStatus(null);
    setQStep("q1_idle");
    setCurrentQuestion("What are my marriage prospects and the nature of my future partner?");
    setQ1Text("");
    setQ1Answer(null);
    setQ2Text("");
    setQ2Answer(null);
    setResult(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    closeDatePicker();

    if (qStep === "closed" || qStep === "q1_loading" || qStep === "q2_loading") {
      return;
    }

    const detailErrors = validateDetails(values);
    if (Object.keys(detailErrors).length > 0) {
      setErrors(detailErrors);
      return;
    }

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

    const isQ1 = qStep === "q1_idle";
    setErrors({});
    setLoading(true);
    setCurrentQuestion("");

    if (isQ1) {
      setQStep("q1_loading");
      setQ1Text(questionText);
      setStatus("Casting sidereal birth chart and retrieving interpretations from imported PDF books...");
    } else {
      setQStep("q2_loading");
      setQ2Text(questionText);
      setStatus("Retrieving answer for your second question from imported PDF books...");
    }

    const payloadBase = {
      name: values.name.trim(),
      gender: values.gender,
      dob: values.dateOfBirth,
      tob: values.timeOfBirth.length === 5 ? `${values.timeOfBirth}:00` : values.timeOfBirth,
      place: values.placeOfBirth.trim(),
    };

    try {
      if (isQ1) {
        const [fullRes, predictRes] = await Promise.all([
          fetch("/api/astrology/full-report", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payloadBase),
          }),
          fetch("/api/astrology/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...payloadBase,
              firstQuery: questionText,
              secondQuery: "",
              mode: "referenced",
            }),
          }),
        ]);

        const fullData = (await fullRes.json()) as FullReportResponse & { error?: string };
        const predictData = (await predictRes.json()) as PredictResponse & { error?: string };

        if (!fullRes.ok) throw new Error(fullData?.error || `Chart request failed (${fullRes.status})`);
        if (!predictRes.ok) throw new Error(predictData?.error || `Prediction request failed (${predictRes.status})`);

        setResult(fullData);
        setQ1Answer(predictData.answer1);
        const currentMaha = fullData.astrologyData?.dashaTimeline?.find((d) => d.isCurrent);
        if (currentMaha) setExpandedDasha(currentMaha.lord);
        setQStep("q2_idle");
        setStatus(null);
        setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
      } else {
        const predictRes = await fetch("/api/astrology/predict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...payloadBase,
            firstQuery: questionText,
            secondQuery: "",
            mode: "referenced",
          }),
        });
        const predictData = (await predictRes.json()) as PredictResponse & { error?: string };
        if (!predictRes.ok) throw new Error(predictData?.error || `Prediction request failed (${predictRes.status})`);

        setQ2Answer(predictData.answer1);
        setQStep("closed");
        setStatus(null);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to generate birth chart reading.";
      setStatus(`Error: ${msg}`);
      setCurrentQuestion(questionText);
      setQStep(isQ1 ? "q1_idle" : "q2_idle");
    } finally {
      setLoading(false);
    }
  };

  const astro = result?.astrologyData;
  const report = result?.report;
  const styleLabel = displayStyle === "south" ? "South Indian style" : "North Indian style";
  const cityShort = astro ? astro.native.place.split(",")[0].trim() : "";
  const a1 = q1Answer ? parseAnswerBlock(q1Answer) : null;
  const a2 = q2Answer ? parseAnswerBlock(q2Answer) : null;

  // Birth details bar is sticky at the top ONLY while Answer 1 is displayed (before moving to Answer 2)
  const showFixedBirthDetailsBar = Boolean(astro && qStep === "q2_idle");

  return (
    <div className="space-y-10">
      {/* Birth Details & First Question Form (shown before Q1 is answered) */}
      {!result && (
        <form
          noValidate
          onSubmit={handleSubmit}
          className="mt-10 rounded-[4px] border border-[#D8E5D9] border-t-2 border-t-[#C8321D] bg-white px-5 py-7 shadow-[0_10px_30px_-20px_rgba(48,35,30,0.28)] sm:px-6 sm:py-8"
          style={{ fontFamily: SERIF_FONT }}
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE6] pb-3">
            <span className="text-xs text-[#6B5A4E]">
              Computes sidereal Lahiri placements &amp; retrieves all interpretations from imported PDF Jyotiṣa books.
            </span>
            <button
              type="button"
              onClick={fillSampleDevipriya}
              className="cursor-pointer text-xs font-semibold text-[#C8321D] underline underline-offset-4 hover:text-[#A82614]"
            >
              Load Sample (Devipriya V · 24 Jan 1997)
            </button>
          </div>

          <div className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2 md:gap-x-5 md:gap-y-3">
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
                placeholder="Full name"
                value={values.name}
                onChange={(e) => updateField("name", e.target.value)}
                className={`mt-2 ${INPUT_CLASS} ${errors.name ? "border-[#C8321D]" : ""}`}
              />
              {errors.name && <p className="mt-1.5 text-xs text-[#C8321D]">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="jataka-gender" className={LABEL_CLASS}>
                Gender <span className="text-[#C8321D]">*</span>
              </label>
              <div className="relative mt-2">
                <select
                  id="jataka-gender"
                  name="gender"
                  required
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
              {errors.gender && <p className="mt-1.5 text-xs text-[#C8321D]">{errors.gender}</p>}
            </div>

            <div>
              <label htmlFor="jataka-email" className={LABEL_CLASS}>
                Email Address <span className="text-[#9F9995]">(Optional)</span>
              </label>
              <input
                id="jataka-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                value={values.email}
                onChange={(e) => updateField("email", e.target.value)}
                className={`mt-2 ${INPUT_CLASS} ${errors.email ? "border-[#C8321D]" : ""}`}
              />
              {errors.email && <p className="mt-1.5 text-xs text-[#C8321D]">{errors.email}</p>}
            </div>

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
                isOpen={isDatePickerOpen}
                onOpen={() => setIsDatePickerOpen(true)}
                onClose={closeDatePicker}
                onChange={(iso) => updateField("dateOfBirth", iso)}
                inputClassName={`${INPUT_CLASS} pr-11 ${errors.dateOfBirth ? "border-[#C8321D]" : ""}`}
                iconClassName="absolute right-3 top-1/2 flex size-4 -translate-y-1/2 items-center justify-center text-[#D9A94F]"
              />
              {errors.dateOfBirth && <p className="mt-1.5 text-xs text-[#C8321D]">{errors.dateOfBirth}</p>}
            </div>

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
                onChange={(value) => updateField("timeOfBirth", value)}
                inputClassName={`${INPUT_CLASS} pr-11`}
                iconColorClassName="text-[#D9A94F]"
              />
              {errors.timeOfBirth && <p className="mt-1.5 text-xs text-[#C8321D]">{errors.timeOfBirth}</p>}
            </div>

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
                placeholder="e.g. Tiruvannamalai, Tamil Nadu, India"
                value={values.placeOfBirth}
                onChange={(e) => updateField("placeOfBirth", e.target.value)}
                className={`mt-2 ${INPUT_CLASS} ${errors.placeOfBirth ? "border-[#C8321D]" : ""}`}
              />
              {errors.placeOfBirth && <p className="mt-1.5 text-xs text-[#C8321D]">{errors.placeOfBirth}</p>}
            </div>

            <div>
              <label htmlFor="jataka-chart-style" className={LABEL_CLASS}>
                Chart Style
              </label>
              <div className="relative mt-2">
                <select
                  id="jataka-chart-style"
                  name="chartStyle"
                  value={values.chartStyle}
                  onChange={(e) =>
                    updateField(
                      "chartStyle",
                      e.target.value === "North Indian" ? "North Indian" : "South Indian"
                    )
                  }
                  className={`${INPUT_CLASS} appearance-none pr-10`}
                >
                  <option value="South Indian">South Indian</option>
                  <option value="North Indian">North Indian</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#D9A94F]" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-[4px] border border-[#D8E5D9] bg-[#FFFEFA] px-4 py-4">
            <div className="mb-3 flex items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C8321D]">
                Vedha Consultation
              </span>
              <span className="h-px flex-1 bg-[#EFEAE6]" />
              <span className="text-[10px] text-[#8E8682]">Question 1 of 2</span>
            </div>
            <label htmlFor="jataka-question" className={LABEL_CLASS}>
              <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#C8321D] text-[10px] font-bold text-white">
                1
              </span>
              First Question <span className="text-[#C8321D]">*</span>
            </label>
            <textarea
              id="jataka-question"
              rows={2}
              value={currentQuestion}
              onChange={(e) => {
                setCurrentQuestion(e.target.value);
                if (errors.question) {
                  setErrors((c) => {
                    const n = { ...c };
                    delete n.question;
                    return n;
                  });
                }
              }}
              placeholder="e.g. What are my marriage prospects and the nature of my future partner?"
              disabled={qStep === "q1_loading"}
              className={`mt-2 w-full rounded-[4px] border bg-white px-4 py-3 text-sm text-[#30231E] outline-none transition-colors placeholder:text-[#9F9995] focus-visible:border-[#C8321D] focus-visible:ring-2 focus-visible:ring-[#C8321D]/20 disabled:opacity-60 ${
                errors.question ? "border-[#C8321D]" : "border-[#D8D4D3]"
              }`}
            />
            {errors.question && <p className="mt-1.5 text-xs text-[#C8321D]">{errors.question}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-7 inline-flex h-[48px] cursor-pointer items-center justify-center rounded-[4px] bg-[#C8321D] px-8 text-[13px] font-bold uppercase tracking-[0.16em] text-white shadow-[0_10px_20px_-12px_rgba(200,50,29,0.85)] transition-colors duration-200 hover:bg-[#A82614] disabled:opacity-60"
          >
            {loading ? "CASTING CHART..." : "CAST THE CHART"}
          </button>

          {status && (
            <p role="status" className="mt-4 text-xs leading-6 text-[#6B5A4E] sm:text-sm">
              {status}
            </p>
          )}
        </form>
      )}

      {astro && report && (
        <div ref={resultsRef} className="space-y-10 pt-2" style={{ fontFamily: SERIF_FONT }}>
          {/* Sticky Birth Details Bar — fixed at top ONLY while Answer 1 is displayed; hidden when moving to Answer 2 */}
          {showFixedBirthDetailsBar && (
            <div className="sticky top-[73px] z-40 rounded-[4px] border border-[#E8A79A] bg-[#FFFEFA]/95 px-4 py-3 shadow-[0_6px_20px_-10px_rgba(48,35,30,0.28)] backdrop-blur-sm md:top-[85px] lg:top-[93px]">
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                <div>
                  <div className="text-xs font-bold uppercase tracking-[0.08em] text-[#C8321D]">
                    Birth Details · {astro.native.name}
                  </div>
                  <div className="mt-0.5 text-xs text-[#6B5A4E]">
                    {formatDisplayDate(astro.native.dob)} · {astro.native.tob.slice(0, 5)} local time · {cityShort}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#30231E]">
                  <span>
                    <strong className="text-[#8E8682]">Lagna:</strong> {toRasiIast(astro.astronomy.lagna.rasi)}{" "}
                    {formatDms(astro.astronomy.lagna.degree)}
                  </span>
                  <span>
                    <strong className="text-[#8E8682]">Moon:</strong> {toRasiIast(astro.astronomy.planets.Moon.rasi)} ·{" "}
                    {toNakshatraIast(astro.astronomy.planets.Moon.nakshatra)}
                  </span>
                  <span>
                    <strong className="text-[#8E8682]">Daśā:</strong> {toGrahaIast(astro.runningDasha.mahadasha)}–
                    {toGrahaIast(astro.runningDasha.antardasha)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Vedha Consultation Answers & Second Question */}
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
                  <label htmlFor="jataka-question-2" className={LABEL_CLASS}>
                    <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#C8321D] text-[10px] font-bold text-white">
                      2
                    </span>
                    Second Question <span className="text-[#C8321D]">*</span>
                  </label>
                  <textarea
                    id="jataka-question-2"
                    rows={2}
                    value={currentQuestion}
                    onChange={(e) => {
                      setCurrentQuestion(e.target.value);
                      if (errors.question) {
                        setErrors((c) => {
                          const n = { ...c };
                          delete n.question;
                          return n;
                        });
                      }
                    }}
                    placeholder="e.g. What is the trajectory of my professional career in the coming years?"
                    disabled={qStep === "q2_loading"}
                    className={`mt-2 w-full rounded-[4px] border bg-[#FFFEFA] px-4 py-3 text-sm text-[#30231E] outline-none transition-colors placeholder:text-[#9F9995] focus-visible:border-[#C8321D] focus-visible:ring-2 focus-visible:ring-[#C8321D]/20 disabled:opacity-60 ${
                      errors.question ? "border-[#C8321D]" : "border-[#D8D4D3]"
                    }`}
                  />
                  {errors.question && <p className="mt-1.5 text-xs text-[#C8321D]">{errors.question}</p>}
                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-4 inline-flex h-[46px] cursor-pointer items-center justify-center rounded-[4px] bg-[#C8321D] px-7 text-[12px] font-bold uppercase tracking-[0.16em] text-white shadow-[0_10px_20px_-12px_rgba(200,50,29,0.85)] transition-colors duration-200 hover:bg-[#A82614] disabled:opacity-60"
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
                  <p className="text-sm font-semibold text-[#2F6B4F]">॥ Consultation Complete ॥</p>
                  <p className="mt-1 text-[12px] text-[#4A7A5A]">
                    Both questions have been asked and answered as per the Vedha rule.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Greeting & Header */}
          <div>
            <p className="text-sm font-medium text-[#C8321D]">
              Dear {astro.native.firstName},
            </p>
            <h2 className="mt-4 text-base font-bold uppercase tracking-[0.06em] text-[#C8321D] sm:text-lg">
              BIRTH CHART OF {astro.native.name.toUpperCase()}
            </h2>
            <p className="mt-1.5 text-xs text-[#6B5A4E]">
              {formatDisplayDate(astro.native.dob)}, {astro.native.tob.slice(0, 5)} local time,{" "}
              {cityShort}. Lagna: {toRasiIast(astro.astronomy.lagna.rasi)}{" "}
              {formatDms(astro.astronomy.lagna.degree)}.
            </p>
          </div>

          {/* Rāśi Chart (D1) */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-[0.08em] text-[#C8321D]">
              RĀŚI CHART (D1)
            </h3>
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Chart style">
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

            <div className="mt-4">
              <VedicChartGrid
                style={displayStyle}
                data={buildD1Occupants(astro)}
                chartLabel="Rāśi chart (D1)"
              />
              <p className="mt-2 text-[11px] text-[#6B5A4E]">
                Rāśi chart (D1), {styleLabel}: the signs keep fixed cells, Meṣa is the second cell of the top row, read clockwise. The lagna cell is marked La; (R) marks a retrograde graha.
              </p>
            </div>
          </div>

          {/* Navāṁśa Chart (D9) */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-[0.08em] text-[#C8321D]">
              NAVĀṂŚA CHART (D9)
            </h3>
            <div className="mt-3">
              <VedicChartGrid
                style={displayStyle}
                data={buildD9Occupants(astro)}
                chartLabel="Navāṁśa chart (D9)"
              />
              <p className="mt-2 text-[11px] text-[#6B5A4E]">
                Navāṁśa chart (D9), {styleLabel}: the 9th harmonic divisional chart.
              </p>
            </div>
          </div>

          {/* Planets Table */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-[0.08em] text-[#C8321D]">
              PLANETS
            </h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs text-[#30231E]">
                <thead>
                  <tr className="border-b border-[#E8A79A] bg-[#FDF1E8] text-[10px] font-bold uppercase tracking-[0.12em] text-[#C8321D]">
                    <th className="px-3 py-2.5">GRAHA</th>
                    <th className="px-3 py-2.5">RĀŚI</th>
                    <th className="px-3 py-2.5">DEGREE</th>
                    <th className="px-3 py-2.5">RETROGRADE</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-[#EFEAE6]">
                    <td className="px-3 py-2.5 font-medium">Lagna</td>
                    <td className="px-3 py-2.5">{toRasiIast(astro.astronomy.lagna.rasi)}</td>
                    <td className="px-3 py-2.5">{formatDms(astro.astronomy.lagna.degree)}</td>
                    <td className="px-3 py-2.5"></td>
                  </tr>
                  {GRAHA_ORDER.map((graha) => {
                    const p = astro.astronomy.planets[graha];
                    return (
                      <tr key={graha} className="border-b border-[#EFEAE6]">
                        <td className="px-3 py-2.5 font-medium">{toGrahaIast(graha)}</td>
                        <td className="px-3 py-2.5">{toRasiIast(p.rasi)}</td>
                        <td className="px-3 py-2.5">{formatDms(p.degree)}</td>
                        <td className="px-3 py-2.5">{p.isRetrograde ? "Yes" : "No"}</td>
                      </tr>
                    );
                  })}
                  <tr className="border-b border-[#EFEAE6]">
                    <td className="px-3 py-2.5 font-medium">Māndi</td>
                    <td className="px-3 py-2.5">{toRasiIast(astro.astronomy.mandi.rasi)}</td>
                    <td className="px-3 py-2.5">{formatDms(astro.astronomy.mandi.degree)}</td>
                    <td className="px-3 py-2.5">No</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* 1. Pañcāṅga at birth */}
          <section id="panchanga" className="border-t border-[#EFEAE6] pt-8">
            <h3 className="text-sm font-bold uppercase tracking-[0.08em] text-[#C8321D]">
              PAÑCĀṄGA AT BIRTH
            </h3>
            {astro.panchanga && (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
                <div className="rounded-[4px] border border-[#E6E0DA] bg-white p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8E8682]">Vāra (Weekday)</div>
                  <div className="mt-1 text-xs font-bold text-[#30231E]">{astro.panchanga.vara.sanskrit}</div>
                  <div className="text-[11px] text-[#6B5A4E]">{astro.panchanga.vara.name} ({toGrahaIast(astro.panchanga.vara.lord)})</div>
                </div>
                <div className="rounded-[4px] border border-[#E6E0DA] bg-white p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8E8682]">Tithi</div>
                  <div className="mt-1 text-xs font-bold text-[#30231E]">{astro.panchanga.tithi.name}</div>
                  <div className="text-[11px] text-[#6B5A4E]">Lord: {toGrahaIast(astro.panchanga.tithi.lord)}</div>
                </div>
                <div className="rounded-[4px] border border-[#E6E0DA] bg-white p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8E8682]">Nakṣatra</div>
                  <div className="mt-1 text-xs font-bold text-[#30231E]">{toNakshatraIast(astro.panchanga.nakshatra.name)}</div>
                  <div className="text-[11px] text-[#6B5A4E]">Pada {astro.panchanga.nakshatra.pada} · {toGrahaIast(astro.panchanga.nakshatra.lord)}</div>
                </div>
                <div className="rounded-[4px] border border-[#E6E0DA] bg-white p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8E8682]">Yoga</div>
                  <div className="mt-1 text-xs font-bold text-[#30231E]">{astro.panchanga.yoga.name}</div>
                  <div className="text-[11px] text-[#6B5A4E]">Nityayoga #{astro.panchanga.yoga.number}</div>
                </div>
                <div className="rounded-[4px] border border-[#E6E0DA] bg-white p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8E8682]">Karaṇa</div>
                  <div className="mt-1 text-xs font-bold text-[#30231E]">{astro.panchanga.karana.name}</div>
                  <div className="text-[11px] text-[#6B5A4E]">Half-tithi #{astro.panchanga.karana.number}</div>
                </div>
              </div>
            )}
            <RagEvidenceBlock section={report.panchanga} />
          </section>

          {/* 2. Daśā-Bhukti */}
          <section id="dasha-bhukti" className="border-t border-[#EFEAE6] pt-8">
            <h3 className="text-sm font-bold uppercase tracking-[0.08em] text-[#C8321D]">
              DAŚĀ-BHUKTI (VIṂŚOTTARĪ)
            </h3>
            <div className="mt-3 rounded-[4px] border border-[#E8A79A] bg-[#FDF1E8] px-4 py-3 text-xs text-[#30231E]">
              <span className="font-bold text-[#C8321D]">Active Period: </span>
              {toGrahaIast(astro.runningDasha.mahadasha)} Mahādaśā –{" "}
              {toGrahaIast(astro.runningDasha.antardasha)} Bhukti –{" "}
              {toGrahaIast(astro.runningDasha.pratyantardasha)} Pratyantardaśā (
              {astro.runningDasha.startDate} to {astro.runningDasha.endDate})
            </div>

            {astro.dashaTimeline && (
              <div className="mt-4 space-y-2">
                {astro.dashaTimeline.map((maha) => {
                  const isOpen = expandedDasha === maha.lord;
                  return (
                    <div
                      key={`${maha.lord}-${maha.startDate}`}
                      className={`rounded-[4px] border ${
                        maha.isCurrent ? "border-[#C8321D] bg-[#FFF8F5]" : "border-[#E6E0DA] bg-white"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedDasha(isOpen ? null : maha.lord)}
                        className="flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left text-xs"
                      >
                        <span className="font-bold text-[#30231E]">
                          {toGrahaIast(maha.lord)} Mahādaśā{" "}
                          {maha.isCurrent && (
                            <span className="ml-2 rounded-full bg-[#C8321D] px-2 py-0.5 text-[10px] text-white">
                              Current
                            </span>
                          )}
                        </span>
                        <span className="text-[#6B5A4E]">
                          {maha.startDate} → {maha.endDate} ({maha.years} yrs)
                        </span>
                      </button>

                      {isOpen && (
                        <div className="border-t border-[#EFEAE6] px-4 py-3">
                          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                            {maha.antardashas.map((ad) => (
                              <div
                                key={`${ad.lord}-${ad.startDate}`}
                                className={`rounded border px-2.5 py-1.5 text-[11px] ${
                                  ad.isCurrent
                                    ? "border-[#C8321D] bg-[#FDF1E8] font-semibold text-[#C8321D]"
                                    : "border-[#EFEAE6] bg-[#FFFEFA] text-[#30231E]"
                                }`}
                              >
                                {toGrahaIast(maha.lord)} / {toGrahaIast(ad.lord)}: {ad.startDate} – {ad.endDate}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <RagEvidenceBlock section={report.dashaBhukti} />
          </section>

          {/* 3. Graha status in your horoscope */}
          <section id="graha-status" className="border-t border-[#EFEAE6] pt-8">
            <h3 className="text-sm font-bold uppercase tracking-[0.08em] text-[#C8321D]">
              GRAHA STATUS IN YOUR HOROSCOPE
            </h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs text-[#30231E]">
                <thead>
                  <tr className="border-b border-[#E8A79A] bg-[#FDF1E8] text-[10px] font-bold uppercase tracking-[0.1em] text-[#C8321D]">
                    <th className="px-3 py-2.5">Graha</th>
                    <th className="px-3 py-2.5">House</th>
                    <th className="px-3 py-2.5">Rāśi</th>
                    <th className="px-3 py-2.5">Nakṣatra</th>
                    <th className="px-3 py-2.5">D9</th>
                    <th className="px-3 py-2.5">Dignity</th>
                    <th className="px-3 py-2.5">Maitrī</th>
                  </tr>
                </thead>
                <tbody>
                  {GRAHA_ORDER.map((graha) => {
                    const p = astro.astronomy.planets[graha];
                    return (
                      <tr key={graha} className="border-b border-[#EFEAE6]">
                        <td className="px-3 py-2 font-semibold">
                          {toGrahaIast(graha)}
                          {p.isRetrograde ? " (R)" : ""}
                        </td>
                        <td className="px-3 py-2">{p.house}</td>
                        <td className="px-3 py-2">{toRasiIast(p.rasi)}</td>
                        <td className="px-3 py-2">{toNakshatraIast(p.nakshatra)} (P{p.pada})</td>
                        <td className="px-3 py-2">{toRasiIast(p.navamsaRasi)}</td>
                        <td className="px-3 py-2">{p.dignity}</td>
                        <td className="px-3 py-2">{p.maitriWithLagnesha}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <RagEvidenceBlock section={report.grahaStatus} />
          </section>

          {/* 4. Vedic Horoscope Predictions */}
          <section id="vedic-predictions" className="border-t border-[#EFEAE6] pt-8">
            <h3 className="text-sm font-bold uppercase tracking-[0.08em] text-[#C8321D]">
              VEDIC HOROSCOPE PREDICTIONS
            </h3>
            <RagEvidenceBlock section={report.vedicPredictions.overview} title="Chart Overview" />
            <RagEvidenceBlock section={report.vedicPredictions.lagnaPersonality} title="Lagna & Personality" />
            <RagEvidenceBlock section={report.vedicPredictions.careerKarma} title="Career & Karma (10th / 11th Bhāva)" />
            <RagEvidenceBlock section={report.vedicPredictions.marriageRelationships} title="Marriage & Relationships (7th Bhāva / Upapada)" />
            <RagEvidenceBlock section={report.vedicPredictions.wealthFortune} title="Wealth, Dharma & Fortune" />
          </section>

          {/* 5. Doṣas in your horoscope */}
          <section id="doshas" className="border-t border-[#EFEAE6] pt-8">
            <h3 className="text-sm font-bold uppercase tracking-[0.08em] text-[#C8321D]">
              DOṢAS IN YOUR HOROSCOPE
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-[4px] border border-[#E6E0DA] bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#30231E]">Kuja (Maṅgala) Doṣa</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      astro.diagnostics.kujaDosha.present
                        ? "bg-[#FDF1E8] text-[#C8321D]"
                        : "bg-[#F6FBF5] text-[#2F6B4F]"
                    }`}
                  >
                    {astro.diagnostics.kujaDosha.present
                      ? astro.diagnostics.kujaDosha.exemptions.length > 0
                        ? "Present (Exempted)"
                        : "Present"
                      : "Absent"}
                  </span>
                </div>
                {astro.diagnostics.kujaDosha.exemptions.length > 0 && (
                  <p className="mt-2 text-xs text-[#6B5A4E]">
                    {astro.diagnostics.kujaDosha.exemptions.join(" ")}
                  </p>
                )}
              </div>

              <div className="rounded-[4px] border border-[#E6E0DA] bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#30231E]">Pitṛ Doṣa</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      astro.diagnostics.pitruDosha.present
                        ? "bg-[#FDF1E8] text-[#C8321D]"
                        : "bg-[#F6FBF5] text-[#2F6B4F]"
                    }`}
                  >
                    {astro.diagnostics.pitruDosha.present ? "Present" : "Absent"}
                  </span>
                </div>
                {astro.diagnostics.pitruDosha.reasons.length > 0 && (
                  <p className="mt-2 text-xs text-[#6B5A4E]">
                    {astro.diagnostics.pitruDosha.reasons.join(" ")}
                  </p>
                )}
              </div>

              <div className="rounded-[4px] border border-[#E6E0DA] bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#30231E]">Kula Devatā Śāpa</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      astro.diagnostics.kulaDevataSapa.present
                        ? "bg-[#FDF1E8] text-[#C8321D]"
                        : "bg-[#F6FBF5] text-[#2F6B4F]"
                    }`}
                  >
                    {astro.diagnostics.kulaDevataSapa.present ? "Indicated" : "Absent"}
                  </span>
                </div>
                {astro.diagnostics.kulaDevataSapa.reasons.length > 0 && (
                  <p className="mt-2 text-xs text-[#6B5A4E]">
                    {astro.diagnostics.kulaDevataSapa.reasons.join(" ")}
                  </p>
                )}
              </div>

              <div className="rounded-[4px] border border-[#E6E0DA] bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#30231E]">Upapada Marital Sustenance</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      astro.diagnostics.upapadaViyoga.present
                        ? "bg-[#FDF1E8] text-[#C8321D]"
                        : "bg-[#F6FBF5] text-[#2F6B4F]"
                    }`}
                  >
                    {astro.diagnostics.upapadaViyoga.present ? "Afflicted" : "Supported"}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#6B5A4E]">
                  Upapada Lagna: {toRasiIast(astro.diagnostics.upapadaViyoga.upapadaRasi)} · 2nd from UL:{" "}
                  {toRasiIast(astro.diagnostics.upapadaViyoga.secondFromULRasi)}
                </p>
              </div>
            </div>
            <RagEvidenceBlock section={report.doshas} />
          </section>

          {/* 6. The eight chara karakas */}
          <section id="chara-karakas" className="border-t border-[#EFEAE6] pt-8">
            <h3 className="text-sm font-bold uppercase tracking-[0.08em] text-[#C8321D]">
              THE EIGHT CHARA KARAKAS
            </h3>
            {astro.charaKarakas && (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs text-[#30231E]">
                  <thead>
                    <tr className="border-b border-[#E8A79A] bg-[#FDF1E8] text-[10px] font-bold uppercase tracking-[0.1em] text-[#C8321D]">
                      <th className="px-3 py-2.5">Kāraka</th>
                      <th className="px-3 py-2.5">Graha</th>
                      <th className="px-3 py-2.5">Rāśi</th>
                      <th className="px-3 py-2.5">Degree</th>
                      <th className="px-3 py-2.5">House</th>
                      <th className="px-3 py-2.5">D9</th>
                      <th className="px-3 py-2.5">Signification</th>
                    </tr>
                  </thead>
                  <tbody>
                    {astro.charaKarakas.map((ck) => (
                      <tr key={ck.shortCode} className="border-b border-[#EFEAE6]">
                        <td className="px-3 py-2 font-semibold">
                          {ck.karaka} ({ck.shortCode})
                        </td>
                        <td className="px-3 py-2">{toGrahaIast(ck.graha)}</td>
                        <td className="px-3 py-2">{toRasiIast(ck.rasi)}</td>
                        <td className="px-3 py-2">{formatDms(ck.degree)}</td>
                        <td className="px-3 py-2">{ck.house}</td>
                        <td className="px-3 py-2">{toRasiIast(ck.navamsaRasi)}</td>
                        <td className="px-3 py-2 text-[#6B5A4E]">{ck.signification}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <RagEvidenceBlock section={report.charaKarakas} />
          </section>
        </div>
      )}
    </div>
  );
}

function AnswerCard({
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
          <p className="mt-0.5 text-sm font-medium italic text-[#30231E]">&ldquo;{question}&rdquo;</p>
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
