"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

const INPUT_CLASS =
  "h-[50px] w-full rounded-[4px] border border-[#D8D4D3] bg-white px-4 text-sm text-[#30231E] outline-none transition-colors placeholder:text-[#9F9995] focus-visible:border-[#C8321D] focus-visible:ring-2 focus-visible:ring-[#C8321D]/20";

const LABEL_CLASS =
  "block text-[12px] font-semibold uppercase tracking-[0.14em] text-[#30231E]";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FormValues = {
  name: string;
  gender: string;
  email: string;
  dateOfBirth: string;
  timeOfBirth: string;
  placeOfBirth: string;
  chartStyle: string;
  question: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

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
  answer: string;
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

const INITIAL_VALUES: FormValues = {
  name: "",
  gender: "",
  email: "",
  dateOfBirth: "",
  timeOfBirth: "",
  placeOfBirth: "",
  chartStyle: "South Indian",
  question: "Generate a detailed analysis of marriage and career prospects.",
};

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Please enter your full name.";
  }

  if (!values.gender) {
    errors.gender = "Please select your gender.";
  }

  if (values.email.trim() && !EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.dateOfBirth) {
    errors.dateOfBirth = "Please enter your date of birth.";
  }

  if (!values.timeOfBirth) {
    errors.timeOfBirth = "Please enter your time of birth.";
  }

  if (!values.placeOfBirth.trim()) {
    errors.placeOfBirth = "Please enter your place of birth.";
  }

  return errors;
}

export function JatakaForm() {
  const [values, setValues] = React.useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [status, setStatus] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<PredictionResponse | null>(null);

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

  const fillSampleDevipriya = () => {
    setValues({
      name: "Devipriya",
      gender: "female",
      email: "",
      dateOfBirth: "1997-01-24",
      timeOfBirth: "13:55",
      placeOfBirth: "Tiruvannamalai, Tamil Nadu, India",
      chartStyle: "South Indian",
      question: "Generate a detailed analysis of marriage and career prospects.",
    });
    setErrors({});
    setStatus(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setStatus(null);
      return;
    }

    setLoading(true);
    setStatus("Calculating sidereal birth chart and retrieving classical book references...");
    setResult(null);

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
          firstQuery:
            values.question.trim() ||
            "Generate a detailed analysis of marriage and career prospects.",
          secondQuery: "",
          mode: "referenced",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Prediction request failed (${res.status})`);
      }

      setResult(data);
      setStatus(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to generate birth chart reading.";
      setStatus(`Error: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <form
        noValidate
        onSubmit={handleSubmit}
        className="mt-16 rounded-[4px] border border-[#D8E5D9] border-t-2 border-t-[#C8321D] bg-white px-5 py-7 shadow-[0_10px_30px_-20px_rgba(48,35,30,0.28)] sm:px-6 sm:py-8"
        style={{ fontFamily: SERIF_FONT }}
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE6] pb-3">
          <span className="text-xs text-[#6B5A4E]">
            Computes sidereal Lahiri placements &amp; retrieves references from classical Jyotiṣa texts.
          </span>
          <button
            type="button"
            onClick={fillSampleDevipriya}
            className="text-xs font-semibold text-[#C8321D] underline underline-offset-4 hover:text-[#A82614] cursor-pointer"
          >
            Load Sample (Devipriya · 24 Jan 1997)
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
              aria-required="true"
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? "jataka-name-error" : undefined}
              placeholder="Full name"
              value={values.name}
              onChange={(event) => updateField("name", event.target.value)}
              className={`mt-2 ${INPUT_CLASS} ${errors.name ? "border-[#C8321D]" : ""}`}
            />
            {errors.name ? (
              <p id="jataka-name-error" className="mt-1.5 text-xs text-[#C8321D]">
                {errors.name}
              </p>
            ) : null}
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
                aria-required="true"
                aria-invalid={errors.gender ? true : undefined}
                aria-describedby={errors.gender ? "jataka-gender-error" : undefined}
                value={values.gender}
                onChange={(event) => updateField("gender", event.target.value)}
                className={`${INPUT_CLASS} appearance-none pr-10 ${
                  errors.gender ? "border-[#C8321D]" : ""
                } ${values.gender ? "" : "text-[#9F9995]"}`}
              >
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#D9A94F]"
                aria-hidden="true"
              />
            </div>
            {errors.gender ? (
              <p id="jataka-gender-error" className="mt-1.5 text-xs text-[#C8321D]">
                {errors.gender}
              </p>
            ) : null}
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
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? "jataka-email-error" : undefined}
              placeholder="name@example.com"
              value={values.email}
              onChange={(event) => updateField("email", event.target.value)}
              className={`mt-2 ${INPUT_CLASS} ${errors.email ? "border-[#C8321D]" : ""}`}
            />
            {errors.email ? (
              <p id="jataka-email-error" className="mt-1.5 text-xs text-[#C8321D]">
                {errors.email}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="jataka-date-of-birth" className={LABEL_CLASS}>
              Date of Birth <span className="text-[#C8321D]">*</span>
            </label>
            <input
              id="jataka-date-of-birth"
              name="dateOfBirth"
              type="date"
              autoComplete="bday"
              required
              aria-required="true"
              aria-invalid={errors.dateOfBirth ? true : undefined}
              aria-describedby={errors.dateOfBirth ? "jataka-date-of-birth-error" : undefined}
              value={values.dateOfBirth}
              onChange={(event) => updateField("dateOfBirth", event.target.value)}
              className={`mt-2 ${INPUT_CLASS} ${
                errors.dateOfBirth ? "border-[#C8321D]" : ""
              }`}
            />
            {errors.dateOfBirth ? (
              <p id="jataka-date-of-birth-error" className="mt-1.5 text-xs text-[#C8321D]">
                {errors.dateOfBirth}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="jataka-time-of-birth" className={LABEL_CLASS}>
              Time of Birth <span className="text-[#C8321D]">*</span>
            </label>
            <input
              id="jataka-time-of-birth"
              name="timeOfBirth"
              type="time"
              required
              aria-required="true"
              aria-invalid={errors.timeOfBirth ? true : undefined}
              aria-describedby={errors.timeOfBirth ? "jataka-time-of-birth-error" : undefined}
              value={values.timeOfBirth}
              onChange={(event) => updateField("timeOfBirth", event.target.value)}
              className={`mt-2 ${INPUT_CLASS} ${
                errors.timeOfBirth ? "border-[#C8321D]" : ""
              }`}
            />
            {errors.timeOfBirth ? (
              <p id="jataka-time-of-birth-error" className="mt-1.5 text-xs text-[#C8321D]">
                {errors.timeOfBirth}
              </p>
            ) : null}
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
              aria-required="true"
              aria-invalid={errors.placeOfBirth ? true : undefined}
              aria-describedby={
                errors.placeOfBirth ? "jataka-place-of-birth-error" : undefined
              }
              placeholder="e.g. Tiruvannamalai, Tamil Nadu, India"
              value={values.placeOfBirth}
              onChange={(event) => updateField("placeOfBirth", event.target.value)}
              className={`mt-2 ${INPUT_CLASS} ${
                errors.placeOfBirth ? "border-[#C8321D]" : ""
              }`}
            />
            {errors.placeOfBirth ? (
              <p id="jataka-place-of-birth-error" className="mt-1.5 text-xs text-[#C8321D]">
                {errors.placeOfBirth}
              </p>
            ) : null}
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
                onChange={(event) => updateField("chartStyle", event.target.value)}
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

          <div className="md:col-span-2">
            <label htmlFor="jataka-question" className={LABEL_CLASS}>
              Specific Question / Reading Focus
            </label>
            <textarea
              id="jataka-question"
              name="question"
              rows={2}
              value={values.question}
              onChange={(event) => updateField("question", event.target.value)}
              placeholder="e.g. Marriage and career prospects"
              className="mt-2 w-full rounded-[4px] border border-[#D8D4D3] bg-white px-4 py-3 text-sm text-[#30231E] outline-none transition-colors placeholder:text-[#9F9995] focus-visible:border-[#C8321D] focus-visible:ring-2 focus-visible:ring-[#C8321D]/20"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-7 inline-flex h-[50px] cursor-pointer items-center justify-center rounded-[4px] bg-[#C8321D] px-8 text-[13px] font-bold uppercase tracking-[0.16em] text-white shadow-[0_10px_20px_-12px_rgba(200,50,29,0.85)] transition-colors duration-200 hover:bg-[#A82614] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8321D]"
        >
          {loading ? "Consulting Scriptures..." : "Cast Chart & Generate Reading"}
        </button>

        {status ? (
          <p
            role="status"
            className="mt-4 text-xs leading-6 text-[#6B5A4E] sm:text-sm"
          >
            {status}
          </p>
        ) : null}
      </form>

      {result && (
        <div
          className="space-y-6 rounded-[4px] border border-[#D8E5D9] bg-white p-6 shadow-[0_10px_30px_-20px_rgba(48,35,30,0.28)]"
          style={{ fontFamily: SERIF_FONT }}
        >
          {/* Calculated Chart Table */}
          <div>
            <h2 className="text-lg font-bold text-[#C8321D]">
              Calculated Sidereal Chart · {result.astrologyData.native.name}
            </h2>
            <p className="mt-1 text-xs text-[#6B5A4E]">
              {result.astrologyData.native.dob} · {result.astrologyData.native.tob} ·{" "}
              {result.astrologyData.native.place} · Ayanāṁśa:{" "}
              {result.astrologyData.astronomy.ayanamsa}
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded border border-[#EFEAE6] bg-[#FFFEFA] p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8682]">
                  Ascendant (Lagna)
                </div>
                <div className="mt-1 text-sm font-bold text-[#30231E]">
                  {result.astrologyData.astronomy.lagna.rasi} (
                  {result.astrologyData.astronomy.lagna.degree}°)
                </div>
                <div className="text-xs text-[#6B5A4E]">
                  Lord: {result.astrologyData.astronomy.lagna.lord} ·{" "}
                  {result.astrologyData.astronomy.lagna.nakshatra} (P
                  {result.astrologyData.astronomy.lagna.pada})
                </div>
              </div>

              <div className="rounded border border-[#EFEAE6] bg-[#FFFEFA] p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8682]">
                  Moon Sign &amp; Nakṣatra
                </div>
                <div className="mt-1 text-sm font-bold text-[#30231E]">
                  {result.astrologyData.astronomy.planets.Moon?.rasi} (
                  {result.astrologyData.astronomy.planets.Moon?.degree}°)
                </div>
                <div className="text-xs text-[#6B5A4E]">
                  {result.astrologyData.astronomy.planets.Moon?.nakshatra} (Pada{" "}
                  {result.astrologyData.astronomy.planets.Moon?.pada})
                </div>
              </div>

              <div className="rounded border border-[#EFEAE6] bg-[#FFFEFA] p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8682]">
                  Running Vimśottarī Daśā
                </div>
                <div className="mt-1 text-sm font-bold text-[#30231E]">
                  {result.astrologyData.runningDasha.mahadasha} –{" "}
                  {result.astrologyData.runningDasha.antardasha} –{" "}
                  {result.astrologyData.runningDasha.pratyantardasha}
                </div>
                <div className="text-xs text-[#6B5A4E]">
                  {result.astrologyData.runningDasha.startDate} to{" "}
                  {result.astrologyData.runningDasha.endDate}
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
                  {Object.entries(result.astrologyData.astronomy.planets).map(
                    ([graha, pos]) => (
                      <tr key={graha} className="border-b border-[#EFEAE6] text-[#30231E]">
                        <td className="py-2 pr-3 font-semibold">
                          {graha}
                          {pos.isRetrograde ? " (R)" : ""}
                        </td>
                        <td className="py-2 pr-3">{pos.house}</td>
                        <td className="py-2 pr-3">{pos.rasi}</td>
                        <td className="py-2 pr-3">{pos.degree}°</td>
                        <td className="py-2 pr-3">
                          {pos.nakshatra} (P{pos.pada})
                        </td>
                        <td className="py-2 pr-3">{pos.navamsaRasi}</td>
                        <td className="py-2">{pos.dignity}</td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Personalized Narrative Reading */}
          <div className="border-t border-[#EFEAE6] pt-5">
            <h3 className="text-base font-bold text-[#C8321D]">
              Personalized Astrological Reading
            </h3>
            <div className="mt-3 whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#30231E]">
              {result.answer}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
