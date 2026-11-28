"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { DatePickerField } from "@/features/compatibility/components/date-picker-field";
import { TimePickerField } from "@/features/compatibility/components/time-picker-field";
import { COUNTRY_NAMES } from "@/features/birth-chart/data/countries";
import { DOSHA_INDIAN_STATES } from "@/features/birth-chart/data/dosha-indian-states";
import { getStates } from "@/features/birth-chart/data/locations";
import type { AstrologicalChartData, GrahaName, RasiSign } from "@/lib/astrology/types";
import type { DoshaRagReport } from "@/lib/rag/dosha-report";
import {
  formatDisplayDate,
  formatDms,
  GRAHA_SHORT,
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

const SELECT_INDICATOR_CLASS =
  "pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#D9A94F]";

type FormValues = {
  name: string;
  dateOfBirth: string;
  timeOfBirth: string;
  gender: string;
  country: string;
  state: string;
  city: string;
  customCountry: string;
  customState: string;
  customCity: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const DEFAULT_COUNTRY = "India";
const DEFAULT_STATE = "Tamil Nadu";
const DEFAULT_CITY = "Chennai";

const INITIAL_VALUES: FormValues = {
  name: "",
  dateOfBirth: "",
  timeOfBirth: "",
  gender: "",
  country: DEFAULT_COUNTRY,
  state: DEFAULT_STATE,
  city: DEFAULT_CITY,
  customCountry: "",
  customState: "",
  customCity: "",
};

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

// "Other" is appended to every location select so users can enter a value that
// is not covered by the curated dataset. The three fields are independent:
// choosing "Other" never resets the other location fields.
const OTHER_OPTION = "Other";

function getCountryStates(country: string) {
  if (country === DEFAULT_COUNTRY) return DOSHA_INDIAN_STATES;

  const states = getStates(country);
  return states.length > 0
    ? states
    : [{ name: OTHER_OPTION, cities: [OTHER_OPTION] }];
}

function getCountryCities(country: string, state: string) {
  const cities =
    getCountryStates(country).find((entry) => entry.name === state)?.cities ?? [];
  return cities.length > 0 ? cities : [OTHER_OPTION];
}

// The option lists keep using the last regular selection as their source when
// the parent field is set to "Other". That way switching a parent to "Other"
// leaves the dependent dropdowns and their current values untouched.
function getStateOptions(
  country: string,
  sourceCountry: string,
  currentState: string
) {
  const base = getCountryStates(
    country === OTHER_OPTION ? sourceCountry : country
  );
  const options = base.filter((entry) => entry.name !== OTHER_OPTION);

  if (
    currentState &&
    currentState !== OTHER_OPTION &&
    !options.some((entry) => entry.name === currentState)
  ) {
    options.unshift({ name: currentState, cities: [] });
  }

  options.push({ name: OTHER_OPTION, cities: [OTHER_OPTION] });
  return options;
}

function getCityOptions(
  country: string,
  state: string,
  sourceCountry: string,
  sourceState: string,
  currentCity: string
) {
  const resolvedCountry = country === OTHER_OPTION ? sourceCountry : country;
  const resolvedState = state === OTHER_OPTION ? sourceState : state;
  const options = getCountryCities(resolvedCountry, resolvedState).filter(
    (city) => city !== OTHER_OPTION
  );

  if (
    currentCity &&
    currentCity !== OTHER_OPTION &&
    !options.includes(currentCity)
  ) {
    options.unshift(currentCity);
  }

  options.push(OTHER_OPTION);
  return options;
}

function resolveLocationValue(selected: string, custom: string) {
  return selected === OTHER_OPTION ? custom.trim() : selected;
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Please enter your full name.";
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
  } else if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(values.timeOfBirth)) {
    errors.timeOfBirth = "Please enter a valid time of birth.";
  }

  if (!values.gender) {
    errors.gender = "Please select your gender.";
  }

  if (!values.country) {
    errors.country = "Please select a country.";
  } else if (
    values.country === OTHER_OPTION &&
    !values.customCountry.trim()
  ) {
    errors.customCountry = "Please enter your country name.";
  }

  if (!values.state) {
    errors.state = "Please select a state or province.";
  } else if (values.state === OTHER_OPTION && !values.customState.trim()) {
    errors.customState = "Please enter your state or province.";
  }

  if (!values.city) {
    errors.city = "Please select a city or town.";
  } else if (values.city === OTHER_OPTION && !values.customCity.trim()) {
    errors.customCity = "Please enter your city or town.";
  }

  return errors;
}

type DosaAnalysisInput = {
  name: string;
  dateOfBirth: string;
  timeOfBirth: string;
  gender: string;
  country: string;
  state: string;
  city: string;
};

function buildAnalysisInput(values: FormValues): DosaAnalysisInput {
  return {
    name: values.name.trim(),
    dateOfBirth: values.dateOfBirth,
    timeOfBirth: values.timeOfBirth,
    gender: values.gender,
    country: resolveLocationValue(values.country, values.customCountry),
    state: resolveLocationValue(values.state, values.customState),
    city: resolveLocationValue(values.city, values.customCity),
  };
}

interface DoshaReportResponse {
  success: boolean;
  astrologyData: AstrologicalChartData;
  report: DoshaRagReport;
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

export function DoshaForm() {
  const [values, setValues] = React.useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [status, setStatus] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<DoshaReportResponse | null>(null);
  const [displayStyle, setDisplayStyle] = React.useState<"south" | "north">("south");
  const [isDatePickerOpen, setIsDatePickerOpen] = React.useState(false);
  const [lastRegularCountry, setLastRegularCountry] =
    React.useState(DEFAULT_COUNTRY);
  const [lastRegularState, setLastRegularState] =
    React.useState(DEFAULT_STATE);
  const resultsRef = React.useRef<HTMLDivElement>(null);

  const fillSampleDevipriya = () => {
    setValues({
      name: "Devipriya V",
      dateOfBirth: "1997-01-24",
      timeOfBirth: "13:55",
      gender: "female",
      country: "India",
      state: "Tamil Nadu",
      city: "Tiruvannamalai",
      customCountry: "",
      customState: "",
      customCity: "",
    });
    setLastRegularCountry("India");
    setLastRegularState("Tamil Nadu");
    setErrors({});
    setStatus(null);
  };

  const closeDatePicker = React.useCallback(() => {
    setIsDatePickerOpen(false);
  }, []);

  const states = React.useMemo(
    () => getStateOptions(values.country, lastRegularCountry, values.state),
    [values.country, values.state, lastRegularCountry]
  );
  const cities = React.useMemo(
    () =>
      getCityOptions(
        values.country,
        values.state,
        lastRegularCountry,
        lastRegularState,
        values.city
      ),
    [
      values.country,
      values.state,
      values.city,
      lastRegularCountry,
      lastRegularState,
    ]
  );

  const clearErrors = (fields: (keyof FormValues)[]) => {
    setErrors((current) => {
      if (!fields.some((field) => current[field])) return current;
      const next = { ...current };
      for (const field of fields) {
        delete next[field];
      }
      return next;
    });
    setStatus(null);
  };

  const updateField = <K extends keyof FormValues>(field: K, value: FormValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
    clearErrors([field]);
  };

  const handleCountryChange = (country: string) => {
    // Selecting "Other" only reveals the custom country input; the state and
    // city fields keep their current selections.
    if (country === OTHER_OPTION) {
      setValues((current) => ({ ...current, country }));
      clearErrors(["country", "customCountry"]);
      return;
    }

    const nextStates = getCountryStates(country);
    const nextState = nextStates[0]?.name ?? "";
    const nextCities = getCountryCities(country, nextState);

    setValues((current) => ({
      ...current,
      country,
      state: nextState,
      city: nextCities[0] ?? "",
    }));
    setLastRegularCountry(country);
    if (nextState && nextState !== OTHER_OPTION) {
      setLastRegularState(nextState);
    }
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
    // Selecting "Other" only reveals the custom state input; the city field
    // keeps its current selection.
    if (state === OTHER_OPTION) {
      setValues((current) => ({ ...current, state }));
      clearErrors(["state", "customState"]);
      return;
    }

    const sourceCountry =
      values.country === OTHER_OPTION ? lastRegularCountry : values.country;
    const nextCities = getCountryCities(sourceCountry, state);

    setValues((current) => ({
      ...current,
      state,
      city: nextCities[0] ?? "",
    }));
    setLastRegularState(state);
    clearErrors(["state", "customState", "city", "customCity"]);
  };

  const handleCityChange = (city: string) => {
    updateField("city", city);
    clearErrors(["customCity"]);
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

    const input = buildAnalysisInput(values);
    setLoading(true);
    setStatus("Computing sidereal chart & retrieving Doṣa rules from imported PDF books...");

    try {
      const res = await fetch("/api/astrology/dosha-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: input.name,
          gender: input.gender,
          dob: input.dateOfBirth,
          tob: input.timeOfBirth.length === 5 ? `${input.timeOfBirth}:00` : input.timeOfBirth,
          place: `${input.city}, ${input.state}, ${input.country}`,
        }),
      });
      const data = (await res.json()) as DoshaReportResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data?.error || `Doṣa analysis failed (${res.status})`);
      }
      setResult(data);
      setStatus(null);
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to analyze doṣas.";
      setStatus(`Error: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  const astro = result?.astrologyData;
  const report = result?.report;
  const styleLabel = displayStyle === "south" ? "South Indian style" : "North Indian style";
  const cityShort = astro ? astro.native.place.split(",")[0].trim() : "";

  return (
    <div className="space-y-10">
      <form
        noValidate
        onSubmit={handleSubmit}
        className="mt-16 rounded-[4px] border border-[#D8E5D9] border-t-2 border-t-[#C8321D] bg-white px-5 py-7 shadow-[0_10px_30px_-20px_rgba(48,35,30,0.28)] sm:px-6 sm:py-8"
        style={{ fontFamily: SERIF_FONT }}
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE6] pb-3">
          <span className="text-xs text-[#6B5A4E]">
            Computes sidereal Lahiri Doṣa diagnostics &amp; retrieves classical rules from imported PDF Jyotiṣa books.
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
          <label htmlFor="dosha-name" className={LABEL_CLASS}>
            Name <span className="text-[#C8321D]">*</span>
          </label>
          <input
            id="dosha-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            aria-required="true"
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "dosha-name-error" : undefined}
            placeholder="Full name"
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            className={`mt-2 ${INPUT_CLASS} ${errors.name ? "border-[#C8321D]" : ""}`}
          />
          {errors.name ? (
            <p id="dosha-name-error" className="mt-1.5 text-xs text-[#C8321D]">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="dosha-date-of-birth" className={LABEL_CLASS}>
            Date of Birth <span className="text-[#C8321D]">*</span>
          </label>
          <DatePickerField
            id="dosha-date-of-birth"
            personLabel="your"
            inputName="dateOfBirth"
            isoValue={values.dateOfBirth}
            invalid={Boolean(errors.dateOfBirth)}
            describedBy={
              errors.dateOfBirth ? "dosha-date-of-birth-error" : undefined
            }
            isOpen={isDatePickerOpen}
            onOpen={() => setIsDatePickerOpen(true)}
            onClose={closeDatePicker}
            onChange={(iso) => updateField("dateOfBirth", iso)}
            inputClassName={`${INPUT_CLASS} pr-11 ${
              errors.dateOfBirth ? "border-[#C8321D]" : ""
            }`}
            iconClassName="absolute right-3 top-1/2 flex size-4 -translate-y-1/2 items-center justify-center text-[#D9A94F] transition-colors hover:text-[#C8321D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]"
          />
          {errors.dateOfBirth ? (
            <p id="dosha-date-of-birth-error" className="mt-1.5 text-xs text-[#C8321D]">
              {errors.dateOfBirth}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="dosha-time-of-birth" className={LABEL_CLASS}>
            Time of Birth <span className="text-[#C8321D]">*</span>
          </label>
          <TimePickerField
            id="dosha-time-of-birth"
            personLabel="your"
            inputName="timeOfBirth"
            value={values.timeOfBirth}
            invalid={Boolean(errors.timeOfBirth)}
            describedBy={
              errors.timeOfBirth ? "dosha-time-of-birth-error" : undefined
            }
            onChange={(value) => updateField("timeOfBirth", value)}
            inputClassName={`${INPUT_CLASS} pr-11`}
            iconColorClassName="text-[#D9A94F]"
          />
          {errors.timeOfBirth ? (
            <p id="dosha-time-of-birth-error" className="mt-1.5 text-xs text-[#C8321D]">
              {errors.timeOfBirth}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="dosha-gender" className={LABEL_CLASS}>
            Gender <span className="text-[#C8321D]">*</span>
          </label>
          <div className="relative mt-2">
            <select
              id="dosha-gender"
              name="gender"
              required
              aria-required="true"
              aria-invalid={errors.gender ? true : undefined}
              aria-describedby={errors.gender ? "dosha-gender-error" : undefined}
              value={values.gender}
              onChange={(event) => updateField("gender", event.target.value)}
              className={`${INPUT_CLASS} appearance-none pr-10 ${
                errors.gender ? "border-[#C8321D]" : ""
              } ${values.gender ? "" : "text-[#9F9995]"}`}
            >
              <option value="">-- Select --</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            <ChevronDown className={SELECT_INDICATOR_CLASS} aria-hidden="true" />
          </div>
          {errors.gender ? (
            <p id="dosha-gender-error" className="mt-1.5 text-xs text-[#C8321D]">
              {errors.gender}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="dosha-country" className={LABEL_CLASS}>
            Country <span className="text-[#C8321D]">*</span>
          </label>
          <div className="relative mt-2">
            <select
              id="dosha-country"
              name="country"
              required
              aria-required="true"
              aria-invalid={errors.country ? true : undefined}
              aria-describedby={errors.country ? "dosha-country-error" : undefined}
              value={values.country}
              onChange={(event) => handleCountryChange(event.target.value)}
              className={`${INPUT_CLASS} appearance-none pr-10 ${
                errors.country ? "border-[#C8321D]" : ""
              }`}
            >
              {COUNTRY_NAMES.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
              <option value={OTHER_OPTION}>Other</option>
            </select>
            <ChevronDown className={SELECT_INDICATOR_CLASS} aria-hidden="true" />
          </div>
          {values.country === OTHER_OPTION ? (
            <input
              id="dosha-custom-country"
              name="customCountry"
              type="text"
              autoComplete="country-name"
              required
              aria-required="true"
              aria-label="Country name"
              aria-invalid={errors.customCountry ? true : undefined}
              aria-describedby={
                errors.customCountry ? "dosha-custom-country-error" : undefined
              }
              placeholder="Enter country name"
              value={values.customCountry}
              onChange={(event) =>
                updateField("customCountry", event.target.value)
              }
              className={`mt-2 ${INPUT_CLASS} ${
                errors.customCountry ? "border-[#C8321D]" : ""
              }`}
            />
          ) : null}
          {errors.country ? (
            <p id="dosha-country-error" className="mt-1.5 text-xs text-[#C8321D]">
              {errors.country}
            </p>
          ) : null}
          {errors.customCountry ? (
            <p
              id="dosha-custom-country-error"
              className="mt-1.5 text-xs text-[#C8321D]"
            >
              {errors.customCountry}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="dosha-state" className={LABEL_CLASS}>
            State / Province <span className="text-[#C8321D]">*</span>
          </label>
          <div className="relative mt-2">
            <select
              id="dosha-state"
              name="state"
              required
              aria-required="true"
              aria-invalid={errors.state ? true : undefined}
              aria-describedby={errors.state ? "dosha-state-error" : undefined}
              value={values.state}
              onChange={(event) => handleStateChange(event.target.value)}
              className={`dosha-state-select ${INPUT_CLASS} appearance-none pr-10 ${
                errors.state ? "border-[#C8321D]" : ""
              }`}
            >
              {states.map((state) => (
                <option key={state.name} value={state.name}>
                  {state.name}
                </option>
              ))}
            </select>
            <ChevronDown className={SELECT_INDICATOR_CLASS} aria-hidden="true" />
          </div>
          {values.state === OTHER_OPTION ? (
            <input
              id="dosha-custom-state"
              name="customState"
              type="text"
              autoComplete="address-level1"
              required
              aria-required="true"
              aria-label="State or province"
              aria-invalid={errors.customState ? true : undefined}
              aria-describedby={
                errors.customState ? "dosha-custom-state-error" : undefined
              }
              placeholder="Enter state or province"
              value={values.customState}
              onChange={(event) =>
                updateField("customState", event.target.value)
              }
              className={`mt-2 ${INPUT_CLASS} ${
                errors.customState ? "border-[#C8321D]" : ""
              }`}
            />
          ) : null}
          {errors.state ? (
            <p id="dosha-state-error" className="mt-1.5 text-xs text-[#C8321D]">
              {errors.state}
            </p>
          ) : null}
          {errors.customState ? (
            <p
              id="dosha-custom-state-error"
              className="mt-1.5 text-xs text-[#C8321D]"
            >
              {errors.customState}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="dosha-city" className={LABEL_CLASS}>
            City / Town <span className="text-[#C8321D]">*</span>
          </label>
          <div className="relative mt-2">
            <select
              id="dosha-city"
              name="city"
              required
              aria-required="true"
              aria-invalid={errors.city ? true : undefined}
              aria-describedby={errors.city ? "dosha-city-error" : undefined}
              value={values.city}
              onChange={(event) => handleCityChange(event.target.value)}
              className={`${INPUT_CLASS} appearance-none pr-10 ${
                errors.city ? "border-[#C8321D]" : ""
              }`}
            >
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
            <ChevronDown className={SELECT_INDICATOR_CLASS} aria-hidden="true" />
          </div>
          {values.city === OTHER_OPTION ? (
            <input
              id="dosha-custom-city"
              name="customCity"
              type="text"
              autoComplete="address-level2"
              required
              aria-required="true"
              aria-label="City or town"
              aria-invalid={errors.customCity ? true : undefined}
              aria-describedby={
                errors.customCity ? "dosha-custom-city-error" : undefined
              }
              placeholder="Enter city or town"
              value={values.customCity}
              onChange={(event) => updateField("customCity", event.target.value)}
              className={`mt-2 ${INPUT_CLASS} ${
                errors.customCity ? "border-[#C8321D]" : ""
              }`}
            />
          ) : null}
          {errors.city ? (
            <p id="dosha-city-error" className="mt-1.5 text-xs text-[#C8321D]">
              {errors.city}
            </p>
          ) : null}
          {errors.customCity ? (
            <p
              id="dosha-custom-city-error"
              className="mt-1.5 text-xs text-[#C8321D]"
            >
              {errors.customCity}
            </p>
          ) : null}
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-7 inline-flex h-[50px] cursor-pointer items-center justify-center rounded-[4px] bg-[#C8321D] px-8 text-[13px] font-bold uppercase tracking-[0.16em] text-white shadow-[0_10px_20px_-12px_rgba(200,50,29,0.85)] transition-colors duration-200 hover:bg-[#A82614] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8321D]"
      >
        {loading ? "ANALYZING DOṢAS..." : "Analyze Doṣas"}
      </button>

      {status ? (
        <p role="status" className="mt-4 text-xs leading-6 text-[#6B5A4E] sm:text-sm">
          {status}
        </p>
      ) : null}
    </form>

    {astro && report && (
      <div ref={resultsRef} className="space-y-10 pt-2" style={{ fontFamily: SERIF_FONT }}>
        {/* Greeting & Header */}
        <div>
          <p className="text-sm font-medium text-[#C8321D]">
            Dear {astro.native.firstName},
          </p>
          <h2 className="mt-4 text-base font-bold uppercase tracking-[0.06em] text-[#C8321D] sm:text-lg">
            DOṢA ANALYSIS OF {astro.native.name.toUpperCase()}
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

        {/* Doṣas in your horoscope */}
        <section className="border-t border-[#EFEAE6] pt-8">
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

          <RagEvidenceBlock section={report.overview} title="Doṣa Overview" />
          <RagEvidenceBlock section={report.kujaDosha} title="Kuja (Maṅgala) Doṣa" />
          <RagEvidenceBlock section={report.pitruDosha} title="Pitṛ Doṣa &amp; Māndi Affliction" />
          <RagEvidenceBlock section={report.kulaDevataSapa} title="Kula Devatā Śāpa (5th Bhāva)" />
          <RagEvidenceBlock section={report.upapadaViyoga} title="Upapada &amp; Marital Sustenance" />
          <RagEvidenceBlock section={report.remedies} title="Classical Remedies &amp; Parihāra" />
        </section>
      </div>
    )}
    </div>
  );
}
