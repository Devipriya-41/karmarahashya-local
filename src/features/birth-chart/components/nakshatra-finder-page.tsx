"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { DatePickerField } from "@/features/compatibility/components/date-picker-field";
import { TimePickerField } from "@/features/compatibility/components/time-picker-field";
import { COUNTRY_NAMES } from "@/features/birth-chart/data/countries";
import { DOSHA_INDIAN_STATES } from "@/features/birth-chart/data/dosha-indian-states";
import { getCities, getStates } from "@/features/birth-chart/data/locations";
import type { AstrologicalChartData, GrahaName, RasiSign } from "@/lib/astrology/types";
import type { NakshatraRagReport } from "@/lib/rag/nakshatra-report";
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

type FormValues = {
  name: string;
  gender: string;
  dateOfBirth: string;
  timeOfBirth: string;
  country: string;
  customCountry: string;
  state: string;
  customState: string;
  city: string;
  customCity: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const DEFAULT_COUNTRY = "India";
const DEFAULT_STATE = "Tamil Nadu";
const DEFAULT_CITY = "Chennai";
const OTHER_COUNTRY = "Other";
const OTHER_STATE = "Other State / Province";
const OTHER_CITY = "Other";
const FALLBACK_CITY = OTHER_CITY;
const TAMIL_NADU_DISTRICTS = [
  "Ariyalur",
  "Chengalpattu",
  "Chennai",
  "Coimbatore",
  "Cuddalore",
  "Dharmapuri",
  "Dindigul",
  "Erode",
  "Kallakurichi",
  "Kanchipuram",
  "Kanniyakumari",
  "Karur",
  "Krishnagiri",
  "Madurai",
  "Mayiladuthurai",
  "Nagapattinam",
  "Namakkal",
  "Nilgiris",
  "Perambalur",
  "Pudukkottai",
  "Ramanathapuram",
  "Ranipet",
  "Salem",
  "Sivaganga",
  "Tenkasi",
  "Thanjavur",
  "Theni",
  "Thoothukudi",
  "Tiruchirappalli",
  "Tirunelveli",
  "Tirupattur",
  "Tiruppur",
  "Tiruvallur",
  "Tiruvannamalai",
  "Tiruvarur",
  "Vellore",
  "Viluppuram",
  "Virudhunagar",
] as const;
const COUNTRY_OPTIONS = [
  ...COUNTRY_NAMES.filter((country) => country !== OTHER_COUNTRY),
  OTHER_COUNTRY,
];
const GOLD_ICON_CLASS =
  "absolute right-3 top-1/2 flex size-4 -translate-y-1/2 items-center justify-center text-[#D9A94F] transition-colors hover:text-[#C8321D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]";

const INITIAL_VALUES: FormValues = {
  name: "",
  gender: "",
  dateOfBirth: "",
  timeOfBirth: "",
  country: DEFAULT_COUNTRY,
  customCountry: "",
  state: DEFAULT_STATE,
  customState: "",
  city: DEFAULT_CITY,
  customCity: "",
};

const LABEL_CLASS =
  "mb-2 block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B5A4E]";
const INPUT_CLASS =
  "h-[50px] w-full rounded-[4px] border border-[#D8E5D9] bg-white px-3 text-sm text-[#30231E] outline-none transition-colors focus-visible:border-[#C8321D] focus-visible:ring-2 focus-visible:ring-[#C8321D]/20";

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

function getLocationStates(country: string, currentState = ""): string[] {
  if (country === DEFAULT_COUNTRY) {
    return [
      ...DOSHA_INDIAN_STATES.map((state) => state.name),
      OTHER_STATE,
    ];
  }
  if (country === OTHER_COUNTRY) {
    return currentState
      ? [...new Set([currentState, OTHER_STATE])]
      : [OTHER_STATE];
  }

  return [...new Set([...getStates(country).map((state) => state.name), OTHER_STATE])];
}

function getLocationCities(
  country: string,
  state: string,
  currentCity = ""
): string[] {
  const withCurrentCity = (options: string[]) =>
    [
      ...new Set([
        ...options,
        ...(currentCity ? [currentCity] : []),
        FALLBACK_CITY,
      ]),
    ];

  if (state === OTHER_STATE) return withCurrentCity([]);

  if (country === DEFAULT_COUNTRY && state === DEFAULT_STATE) {
    return withCurrentCity([...TAMIL_NADU_DISTRICTS]);
  }

  const cities =
    country === DEFAULT_COUNTRY
      ? DOSHA_INDIAN_STATES.find((entry) => entry.name === state)?.cities ?? []
      : getCities(country, state);

  return withCurrentCity(cities);
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Please enter your full name.";
  }

  if (!values.gender) {
    errors.gender = "Please select your gender.";
  }

  if (!values.dateOfBirth) {
    errors.dateOfBirth = "Please enter your date of birth.";
  } else if (!isRealDate(values.dateOfBirth)) {
    errors.dateOfBirth = "Please enter a valid date of birth.";
  } else if (values.dateOfBirth > todayAsIsoDate()) {
    errors.dateOfBirth = "Date of birth cannot be in the future.";
  }

  if (
    values.timeOfBirth &&
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(values.timeOfBirth)
  ) {
    errors.timeOfBirth = "Please enter a valid time of birth.";
  }

  if (!values.country) {
    errors.country = "Please select a country.";
  } else if (values.country === OTHER_COUNTRY && !values.customCountry.trim()) {
    errors.customCountry = "Please enter a country name.";
  }

  if (!values.state) {
    errors.state = "Please select a state or province.";
  } else if (values.state === OTHER_STATE && !values.customState.trim()) {
    errors.customState = "Please enter a state or province name.";
  }

  if (!values.city) {
    errors.city = "Please select a city or town.";
  } else if (values.city === OTHER_CITY && !values.customCity.trim()) {
    errors.customCity = "Please enter a city or town.";
  }

  return errors;
}

interface NakshatraReportResponse {
  success: boolean;
  hasTime: boolean;
  astrologyData: AstrologicalChartData;
  report: NakshatraRagReport;
}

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

export function NakshatraFinderPage() {
  const [values, setValues] = React.useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [status, setStatus] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<NakshatraReportResponse | null>(null);
  const [displayStyle, setDisplayStyle] = React.useState<"south" | "north">("south");
  const [isDatePickerOpen, setIsDatePickerOpen] = React.useState(false);
  const resultsRef = React.useRef<HTMLDivElement>(null);

  const closeDatePicker = React.useCallback(() => {
    setIsDatePickerOpen(false);
  }, []);

  const states = React.useMemo(
    () => getLocationStates(values.country, values.state),
    [values.country, values.state]
  );
  const cities = React.useMemo(
    () => getLocationCities(values.country, values.state, values.city),
    [values.country, values.state, values.city]
  );

  const clearErrors = (fields: (keyof FormValues)[]) => {
    setErrors((current) => {
      if (!fields.some((field) => current[field])) return current;
      const next = { ...current };
      fields.forEach((field) => delete next[field]);
      return next;
    });
    setStatus(null);
  };

  const updateField = <K extends keyof FormValues>(
    field: K,
    value: FormValues[K]
  ) => {
    setValues((current) => ({ ...current, [field]: value }));
    clearErrors([field]);
  };

  const handleCountryChange = (country: string) => {
    if (country === OTHER_COUNTRY) {
      setValues((current) => ({ ...current, country }));
      clearErrors(["country", "customCountry"]);
      return;
    }

    const nextStates = getLocationStates(country);
    const nextState =
      nextStates.find((state) => state !== OTHER_STATE) ?? OTHER_STATE;
    const nextCities = getLocationCities(country, nextState);

    setValues((current) => ({
      ...current,
      country,
      state: nextState,
      city: nextCities[0] ?? FALLBACK_CITY,
    }));
    clearErrors([
      "country",
      "customCountry",
      "state",
      "customState",
      "city",
      "customCity",
    ]);
  };

  const handleStateChange = (state: string) => {
    const nextCities = getLocationCities(values.country, state);

    setValues((current) => ({
      ...current,
      state,
      city: nextCities[0] ?? FALLBACK_CITY,
    }));
    clearErrors(["state", "customState", "city", "customCity"]);
  };

  const handleCityChange = (city: string) => {
    setValues((current) => ({ ...current, city }));
    clearErrors(["city", "customCity"]);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    closeDatePicker();

    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setStatus(null);
      return;
    }

    const country = values.country === OTHER_COUNTRY ? values.customCountry.trim() : values.country;
    const state = values.state === OTHER_STATE ? values.customState.trim() : values.state;
    const city = values.city === OTHER_CITY ? values.customCity.trim() : values.city;

    setLoading(true);
    setStatus("Computing sidereal Moon Nakṣatra & retrieving classical interpretations from imported PDF books...");

    try {
      const res = await fetch("/api/astrology/nakshatra-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          gender: values.gender,
          dob: values.dateOfBirth,
          tob: values.timeOfBirth.trim(),
          place: `${city}, ${state}, ${country}`,
        }),
      });
      const data = (await res.json()) as NakshatraReportResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data?.error || `Nakṣatra calculation failed (${res.status})`);
      }
      setResult(data);
      setStatus(null);
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to compute Nakṣatra report.";
      setStatus(`Error: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  const renderError = (field: keyof FormValues) =>
    errors[field] ? (
      <p
        id={`nakshatra-${field}-error`}
        className="mt-1.5 text-xs text-[#C8321D]"
      >
        {errors[field]}
      </p>
    ) : null;

  const renderSelect = (
    field: "gender" | "country" | "state" | "city",
    options: string[],
    value: string,
    onChange: (value: string) => void,
    placeholder?: string
  ) => (
    <div className="relative">
      <select
        id={`nakshatra-${field}`}
        name={field}
        required
        aria-required="true"
        aria-invalid={errors[field] ? true : undefined}
        aria-describedby={errors[field] ? `nakshatra-${field}-error` : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${INPUT_CLASS} appearance-none pr-10 ${
          errors[field] ? "border-[#C8321D]" : ""
        }`}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((option) => (
          <option value={option} key={option}>
            {option}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#D9A94F]"
      />
    </div>
  );

  return (
    <section className="w-full bg-[#FFFEFA] px-4 py-10 sm:px-6 sm:py-14">
      <div
        className="mx-auto w-full max-w-[1026px]"
        style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
      >
        <h1 className="text-center text-[30px] font-bold leading-tight text-[#C8321D] sm:text-[38px]">
          Nakṣatra Finder
        </h1>

        <div
          aria-hidden="true"
          className="mx-auto mt-5 flex items-center justify-center gap-2"
        >
          <span className="h-px w-12 bg-[#C8321D]/50" />
          <span className="size-1.5 rotate-45 border border-[#C8321D]" />
          <span className="h-px w-12 bg-[#C8321D]/50" />
        </div>

        <form
          noValidate
          onSubmit={handleSubmit}
          className="mt-16 rounded-[4px] border border-[#D8E5D9] border-t-2 border-t-[#C8321D] bg-white px-5 py-7 shadow-[0_10px_30px_-20px_rgba(48,35,30,0.28)] sm:px-6 sm:py-8"
        >
          <div className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2 md:gap-x-5 md:gap-y-3">
            <div>
              <label htmlFor="nakshatra-name" className={LABEL_CLASS}>
                Name <span className="text-[#C8321D]">*</span>
              </label>
              <input
                id="nakshatra-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                aria-required="true"
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? "nakshatra-name-error" : undefined}
                placeholder="Full name"
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                className={`${INPUT_CLASS} ${
                  errors.name ? "border-[#C8321D]" : ""
                }`}
              />
              {renderError("name")}
            </div>

            <div>
              <label htmlFor="nakshatra-gender" className={LABEL_CLASS}>
                Gender <span className="text-[#C8321D]">*</span>
              </label>
              {renderSelect(
                "gender",
                ["Male", "Female", "Other"],
                values.gender,
                (value) => updateField("gender", value),
                "Select"
              )}
              {renderError("gender")}
            </div>

            <div>
              <label htmlFor="nakshatra-dateOfBirth" className={LABEL_CLASS}>
                Date of Birth <span className="text-[#C8321D]">*</span>
              </label>
              <DatePickerField
                id="nakshatra-dateOfBirth"
                personLabel="your"
                inputName="dateOfBirth"
                isoValue={values.dateOfBirth}
                invalid={Boolean(errors.dateOfBirth)}
                describedBy={
                  errors.dateOfBirth ? "nakshatra-dateOfBirth-error" : undefined
                }
                isOpen={isDatePickerOpen}
                onOpen={() => setIsDatePickerOpen(true)}
                onClose={closeDatePicker}
                onChange={(iso) => updateField("dateOfBirth", iso)}
                inputClassName={`${INPUT_CLASS} pr-11 ${
                  errors.dateOfBirth ? "border-[#C8321D]" : ""
                }`}
                iconClassName={GOLD_ICON_CLASS}
              />
              {renderError("dateOfBirth")}
            </div>

            <div>
              <label htmlFor="nakshatra-timeOfBirth" className={LABEL_CLASS}>
                Time of Birth (Optional)
              </label>
              <TimePickerField
                id="nakshatra-timeOfBirth"
                personLabel="your"
                inputName="timeOfBirth"
                value={values.timeOfBirth}
                invalid={Boolean(errors.timeOfBirth)}
                describedBy={
                  errors.timeOfBirth ? "nakshatra-timeOfBirth-error" : undefined
                }
                onChange={(value) => updateField("timeOfBirth", value)}
                inputClassName={`${INPUT_CLASS} pr-11`}
                iconColorClassName="text-[#D9A94F]"
              />
              {renderError("timeOfBirth")}
            </div>

            <div>
              <label htmlFor="nakshatra-country" className={LABEL_CLASS}>
                Country <span className="text-[#C8321D]">*</span>
              </label>
              {renderSelect(
                "country",
                COUNTRY_OPTIONS,
                values.country,
                handleCountryChange
              )}
              {renderError("country")}
              {values.country === OTHER_COUNTRY ? (
                <div className="mt-2">
                  <input
                    id="nakshatra-customCountry"
                    name="customCountry"
                    type="text"
                    required
                    aria-required="true"
                    aria-label="Custom country name"
                    aria-invalid={errors.customCountry ? true : undefined}
                    aria-describedby={
                      errors.customCountry
                        ? "nakshatra-customCountry-error"
                        : undefined
                    }
                    placeholder="Enter country name"
                    value={values.customCountry}
                    onChange={(event) =>
                      updateField("customCountry", event.target.value)
                    }
                    className={`${INPUT_CLASS} ${
                      errors.customCountry ? "border-[#C8321D]" : ""
                    }`}
                  />
                  {renderError("customCountry")}
                </div>
              ) : null}
            </div>

            <div>
              <label htmlFor="nakshatra-state" className={LABEL_CLASS}>
                State / Province <span className="text-[#C8321D]">*</span>
              </label>
              {renderSelect("state", states, values.state, handleStateChange)}
              {renderError("state")}
              {values.state === OTHER_STATE ? (
                <div className="mt-2">
                  <input
                    id="nakshatra-customState"
                    name="customState"
                    type="text"
                    required
                    aria-required="true"
                    aria-label="Custom state or province name"
                    aria-invalid={errors.customState ? true : undefined}
                    aria-describedby={
                      errors.customState
                        ? "nakshatra-customState-error"
                        : undefined
                    }
                    placeholder="Enter state or province"
                    value={values.customState}
                    onChange={(event) =>
                      updateField("customState", event.target.value)
                    }
                    className={`${INPUT_CLASS} ${
                      errors.customState ? "border-[#C8321D]" : ""
                    }`}
                  />
                  {renderError("customState")}
                </div>
              ) : null}
            </div>

            <div>
              <label htmlFor="nakshatra-city" className={LABEL_CLASS}>
                City / Town <span className="text-[#C8321D]">*</span>
              </label>
              {renderSelect("city", cities, values.city, handleCityChange)}
              {renderError("city")}
              {values.city === OTHER_CITY ? (
                <div className="mt-2">
                  <input
                    id="nakshatra-customCity"
                    name="customCity"
                    type="text"
                    required
                    aria-required="true"
                    aria-label="Custom city or town"
                    aria-invalid={errors.customCity ? true : undefined}
                    aria-describedby={
                      errors.customCity ? "nakshatra-customCity-error" : undefined
                    }
                    placeholder="Enter city or town"
                    value={values.customCity}
                    onChange={(event) =>
                      updateField("customCity", event.target.value)
                    }
                    className={`${INPUT_CLASS} ${
                      errors.customCity ? "border-[#C8321D]" : ""
                    }`}
                  />
                  {renderError("customCity")}
                </div>
              ) : null}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-3 cursor-pointer rounded-[3px] border border-[#E8A79A] bg-white px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C8321D] transition-colors hover:border-[#C8321D] hover:bg-[#FFF8F3] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8321D]"
          >
            {loading ? "Finding Nakṣatra..." : "Find My Nakṣatra"}
          </button>

          <div className="mt-4 space-y-2.5 text-[13px] leading-6 text-[#6B5A4E]">
            <p>
              If you do not know the time of birth, leave it blank: the tool will
              say whether the day alone decides your star.
            </p>
            <p>
              Sidereal positions by the Lahiri ayanāṁśa calibrated to standard
              Lahiri pañcāṅga timings. Interpretations and ślokas are retrieved
              from imported classical PDF Jyotiṣa books.
            </p>
          </div>

          {status ? (
            <p
              role="status"
              className="mt-4 rounded-sm border border-[#E8A79A] bg-[#FFF8F3] px-3 py-2 text-sm text-[#8A3A2A]"
            >
              {status}
            </p>
          ) : null}
        </form>

        {result && (
          <div
            ref={resultsRef}
            className="mt-10 space-y-10 pt-2"
            style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
          >
            <div>
              <p className="text-sm font-medium text-[#C8321D]">
                Dear {result.astrologyData.native.firstName},
              </p>
              <h2 className="mt-4 text-base font-bold uppercase tracking-[0.06em] text-[#C8321D] sm:text-lg">
                JANMA NAKṢATRA OF {result.astrologyData.native.name.toUpperCase()}
              </h2>
              <p className="mt-1.5 text-xs text-[#6B5A4E]">
                {formatDisplayDate(result.astrologyData.native.dob)},{" "}
                {result.hasTime
                  ? `${result.astrologyData.native.tob.slice(0, 5)} local time`
                  : "12:00 noon (birth time not provided)"}
                , {result.astrologyData.native.place.split(",")[0].trim()}. Janma Nakṣatra:{" "}
                {toNakshatraIast(result.report.attributes.nakshatra)} (Pada{" "}
                {result.report.attributes.pada}) ·{" "}
                {toRasiIast(result.report.attributes.rasi as RasiSign)}.
              </p>

              {!result.hasTime &&
                result.report.attributes.dayAloneDecides !== undefined && (
                  <div className="mt-3 rounded-[4px] border border-[#D9A94F]/50 bg-[#FFFBF0] px-4 py-2.5 text-xs text-[#4A3B32]">
                    {result.report.attributes.dayAloneDecides ? (
                      <span>
                        The day alone decides your star: the Moon remains in{" "}
                        <strong>
                          {toNakshatraIast(result.report.attributes.nakshatra)}
                        </strong>{" "}
                        throughout {formatDisplayDate(result.astrologyData.native.dob)}.
                      </span>
                    ) : (
                      <span>
                        Because birth time was left blank, note that the Moon transitions from{" "}
                        <strong>
                          {toNakshatraIast(
                            result.report.attributes.startOfDayNakshatra || ""
                          )}
                        </strong>{" "}
                        to{" "}
                        <strong>
                          {toNakshatraIast(
                            result.report.attributes.endOfDayNakshatra || ""
                          )}
                        </strong>{" "}
                        during {formatDisplayDate(result.astrologyData.native.dob)}.
                      </span>
                    )}
                  </div>
                )}
            </div>

            {/* Nakṣatra Attributes Grid */}
            <section>
              <h3 className="text-sm font-bold uppercase tracking-[0.08em] text-[#C8321D]">
                NAKṢATRA ATTRIBUTES
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-[4px] border border-[#E6E0DA] bg-white p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8E8682]">
                    Janma Nakṣatra
                  </div>
                  <div className="mt-1 text-xs font-bold text-[#30231E]">
                    {toNakshatraIast(result.report.attributes.nakshatra)} (Pada{" "}
                    {result.report.attributes.pada})
                  </div>
                  <div className="text-[11px] text-[#6B5A4E]">
                    Lord: {toGrahaIast(result.report.attributes.starLord as GrahaName)}
                  </div>
                </div>
                <div className="rounded-[4px] border border-[#E6E0DA] bg-white p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8E8682]">
                    Moon Rāśi
                  </div>
                  <div className="mt-1 text-xs font-bold text-[#30231E]">
                    {toRasiIast(result.report.attributes.rasi as RasiSign)}
                  </div>
                  <div className="text-[11px] text-[#6B5A4E]">
                    Lord: {toGrahaIast(result.report.attributes.rasiLord as GrahaName)} ·{" "}
                    {formatDms(result.astrologyData.astronomy.planets.Moon.degree)}
                  </div>
                </div>
                <div className="rounded-[4px] border border-[#E6E0DA] bg-white p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8E8682]">
                    Gaṇa · Yoni · Nāḍī
                  </div>
                  <div className="mt-1 text-xs font-bold text-[#30231E]">
                    {result.report.attributes.gana} · {result.report.attributes.yoni}
                  </div>
                  <div className="text-[11px] text-[#6B5A4E]">
                    Nāḍī: {result.report.attributes.nadi}
                  </div>
                </div>
                <div className="rounded-[4px] border border-[#E6E0DA] bg-white p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8E8682]">
                    Deity &amp; Symbol
                  </div>
                  <div className="mt-1 text-xs font-bold text-[#30231E]">
                    {result.report.attributes.deity}
                  </div>
                  <div className="text-[11px] text-[#6B5A4E]">
                    {result.report.attributes.symbol}
                  </div>
                </div>
              </div>
            </section>

            {/* Rāśi Chart (D1) */}
            {result.hasTime && (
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
                    data={buildD1Occupants(result.astrologyData)}
                    chartLabel="Rāśi chart (D1)"
                  />
                  <p className="mt-2 text-[11px] text-[#6B5A4E]">
                    Rāśi chart (D1),{" "}
                    {displayStyle === "south" ? "South Indian style" : "North Indian style"}.
                  </p>
                </div>
              </div>
            )}

            {/* RAG-Grounded Nakṣatra Predictions */}
            <section className="border-t border-[#EFEAE6] pt-8">
              <h3 className="text-sm font-bold uppercase tracking-[0.08em] text-[#C8321D]">
                CLASSICAL NAKṢATRA INTERPRETATIONS
              </h3>
              <RagEvidenceBlock
                section={result.report.janmaPhala}
                title="Janma Nakṣatra &amp; Pada Phala"
              />
              <RagEvidenceBlock
                section={result.report.temperament}
                title="Temperament &amp; Character"
              />
              <RagEvidenceBlock
                section={result.report.careerCompatibility}
                title="Strengths, Career &amp; Compatibility"
              />
              <RagEvidenceBlock
                section={result.report.dashaWorship}
                title="Birth Daśā Lord &amp; Presiding Deity"
              />
            </section>
          </div>
        )}
      </div>
    </section>
  );
}
