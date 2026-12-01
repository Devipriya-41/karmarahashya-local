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

const CARD_CLASS =
  "mt-10 rounded-[4px] border border-[#D8E5D9] border-t-2 border-t-[#C8321D] bg-white px-5 py-7 shadow-[0_10px_30px_-20px_rgba(48,35,30,0.28)] sm:px-6 sm:py-8";

const TEXTAREA_CLASS =
  "mt-2 w-full rounded-[4px] border px-4 py-3 text-sm text-[#30231E] outline-none transition-colors placeholder:text-[#9F9995] focus-visible:border-[#C8321D] focus-visible:ring-2 focus-visible:ring-[#C8321D]/20";

const CONSULTATION_NEXT_BUTTON_CLASS =
  "mt-4 inline-flex h-[46px] cursor-pointer items-center justify-center rounded-[4px] bg-[#C8321D] px-7 text-[12px] font-bold uppercase tracking-[0.16em] text-white shadow-[0_10px_20px_-12px_rgba(200,50,29,0.85)] transition-colors duration-200 hover:bg-[#A82614]";

const CONSULTATION_BACK_BUTTON_CLASS =
  "mt-4 inline-flex h-[46px] cursor-pointer items-center justify-center rounded-[4px] border border-[#D8E5D9] bg-white px-7 text-[12px] font-bold uppercase tracking-[0.16em] text-[#6B5A4E] transition-colors duration-200 hover:border-[#C8321D] hover:text-[#C8321D]";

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

interface PredictionResponse {
  success: boolean;
  answer1: string;
  answer2?: string;
  sources?: unknown[];
  model?: string;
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

export function PredictionForm() {
  const [values, setValues] = React.useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [status, setStatus] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<PredictionResponse | null>(null);
  const [isDatePickerOpen, setIsDatePickerOpen] = React.useState(false);

  const [consultationStep, setConsultationStep] = React.useState<1 | 2>(1);
  const [consultationFirst, setConsultationFirst] = React.useState("");
  const [consultationSecond, setConsultationSecond] = React.useState("");
  const [consultationError, setConsultationError] = React.useState<string | null>(null);

  const closeDatePicker = React.useCallback(() => setIsDatePickerOpen(false), []);

  const updateField = <K extends keyof FormValues>(field: K, value: FormValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setStatus(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    closeDatePicker();

    const validationErrors = validateDetails(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setResult(null);
      return;
    }

    setErrors({});
    setResult(null);
    setLoading(true);
    setStatus("Preparing your chart-grounded reading...");

    try {
      const response = await fetch("/api/astrology/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          gender: values.gender,
          email: values.email.trim() || null,
          dob: values.dateOfBirth,
          tob: values.timeOfBirth.length === 5 ? `${values.timeOfBirth}:00` : values.timeOfBirth,
          place: values.placeOfBirth.trim(),
          chartStyle: values.chartStyle,
          firstQuery: "Generate a detailed chart-grounded Vedic prediction for my life.",
          secondQuery: "",
          mode: "referenced",
        }),
      });

      const data = (await response.json()) as PredictionResponse;
      if (!response.ok || !data.success) {
        throw new Error(data.error || `Prediction request failed (${response.status})`);
      }

      setResult(data);
      setStatus(null);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to generate prediction.";
      setStatus(`Error: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  const errorClass = (field: keyof FormValues) => (errors[field] ? "border-[#C8321D]" : "");

  const handleConsultationNext = () => {
    if (consultationStep === 1) {
      if (!consultationFirst.trim()) {
        setConsultationError("Please enter your first question.");
        return;
      }
      setConsultationError(null);
      setConsultationStep(2);
      return;
    }

    if (!consultationSecond.trim()) {
      setConsultationError("Please enter your second question.");
      return;
    }
    setConsultationError(null);
  };

  const handleConsultationBack = () => {
    setConsultationError(null);
    setConsultationStep(1);
  };

  return (
    <div style={{ fontFamily: SERIF_FONT }}>
      <form
        noValidate
        onSubmit={handleSubmit}
        className={`${CARD_CLASS} prediction-form-card`}
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE6] pb-3">
          <span className="text-xs text-[#6B5A4E]">
            Your birth details ground the reading in sidereal Lahiri placements.
          </span>
          <span className="text-[10px] text-[#8E8682]">Required fields</span>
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
            {errors.name && <p className="mt-1.5 text-xs text-[#C8321D]">{errors.name}</p>}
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
            {errors.gender && <p className="mt-1.5 text-xs text-[#C8321D]">{errors.gender}</p>}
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
            {errors.email && <p className="mt-1.5 text-xs text-[#C8321D]">{errors.email}</p>}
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
              <p className="mt-1.5 text-xs text-[#C8321D]">{errors.dateOfBirth}</p>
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
              <p className="mt-1.5 text-xs text-[#C8321D]">{errors.timeOfBirth}</p>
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
              <p className="mt-1.5 text-xs text-[#C8321D]">{errors.placeOfBirth}</p>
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
                    event.target.value === "North Indian" ? "North Indian" : "South Indian"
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
          aria-label="Veda Consultation"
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
              {consultationStep === 1 ? "FIRST QUESTION" : "SECOND QUESTION"}{" "}
              <span className="text-[#C8321D]">*</span>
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
            {consultationStep === 2 && (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleConsultationBack}
                  className={CONSULTATION_BACK_BUTTON_CLASS}
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleConsultationNext}
                  className={CONSULTATION_NEXT_BUTTON_CLASS}
                >
                  Next
                </button>
              </div>
            )}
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

      {result && (
        <div
          aria-live="polite"
          className="prediction-result-card mt-8 rounded-[4px] border border-[#D8E5D9] border-t-2 border-t-[#C8321D] bg-white px-5 py-7 shadow-[0_10px_30px_-20px_rgba(48,35,30,0.28)] sm:px-6 sm:py-8"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE6] pb-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C8321D]">
              Vedha Reading
            </span>
            <span className="text-[10px] text-[#8E8682]">Chart-grounded</span>
          </div>
          <p className="whitespace-pre-line text-sm leading-7 text-[#30231E]">
            {result.answer1}
          </p>
          {result.answer2 && (
            <p className="mt-5 whitespace-pre-line border-t border-[#EFEAE6] pt-5 text-sm leading-7 text-[#30231E]">
              {result.answer2}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
