"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { getCities, getStates, LOCATIONS } from "@/features/birth-chart/data/locations";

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
};

function todayAsDateInputValue() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Please enter your full name.";
  }

  if (!values.dateOfBirth) {
    errors.dateOfBirth = "Please enter your date of birth.";
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(values.dateOfBirth)) {
    errors.dateOfBirth = "Please enter a valid date of birth.";
  } else if (Number.isNaN(new Date(`${values.dateOfBirth}T00:00:00`).getTime())) {
    errors.dateOfBirth = "Please enter a valid date of birth.";
  } else if (values.dateOfBirth > todayAsDateInputValue()) {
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
  }

  if (!values.state) {
    errors.state = "Please select a state or province.";
  }

  if (!values.city) {
    errors.city = "Please select a city or town.";
  }

  return errors;
}

export function DoshaForm() {
  const [values, setValues] = React.useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [status, setStatus] = React.useState<string | null>(null);

  const states = React.useMemo(() => getStates(values.country), [values.country]);
  const cities = React.useMemo(
    () => getCities(values.country, values.state),
    [values.country, values.state]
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
    const nextStates = getStates(country);
    const nextState = nextStates[0]?.name ?? "";
    const nextCities = getCities(country, nextState);

    setValues((current) => ({
      ...current,
      country,
      state: nextState,
      city: nextCities[0] ?? "",
    }));
    clearErrors(["country", "state", "city"]);
  };

  const handleStateChange = (state: string) => {
    const nextCities = getCities(values.country, state);

    setValues((current) => ({
      ...current,
      state,
      city: nextCities[0] ?? "",
    }));
    clearErrors(["state", "city"]);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setStatus(null);
      return;
    }

    // TODO: connect to the doṣa analysis service once it is available.
    // This project does not currently expose a doṣa calculation API or
    // function, so no analysis is computed or displayed here yet.
    setStatus(
      "Your details are complete and validated. Doṣa analysis is not connected in this build yet."
    );
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="mt-16 rounded-[4px] border border-[#D8E5D9] border-t-2 border-t-[#C8321D] bg-white px-5 py-7 shadow-[0_10px_30px_-20px_rgba(48,35,30,0.28)] sm:px-6 sm:py-8"
      style={{ fontFamily: SERIF_FONT }}
    >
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
          <input
            id="dosha-date-of-birth"
            name="dateOfBirth"
            type="date"
            autoComplete="bday"
            required
            aria-required="true"
            aria-invalid={errors.dateOfBirth ? true : undefined}
            aria-describedby={errors.dateOfBirth ? "dosha-date-of-birth-error" : undefined}
            value={values.dateOfBirth}
            onChange={(event) => updateField("dateOfBirth", event.target.value)}
            className={`mt-2 ${INPUT_CLASS} ${
              errors.dateOfBirth ? "border-[#C8321D]" : ""
            }`}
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
          <input
            id="dosha-time-of-birth"
            name="timeOfBirth"
            type="time"
            required
            aria-required="true"
            aria-invalid={errors.timeOfBirth ? true : undefined}
            aria-describedby={errors.timeOfBirth ? "dosha-time-of-birth-error" : undefined}
            value={values.timeOfBirth}
            onChange={(event) => updateField("timeOfBirth", event.target.value)}
            className={`mt-2 ${INPUT_CLASS} ${
              errors.timeOfBirth ? "border-[#C8321D]" : ""
            }`}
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
              {LOCATIONS.map((country) => (
                <option key={country.name} value={country.name}>
                  {country.name}
                </option>
              ))}
            </select>
            <ChevronDown className={SELECT_INDICATOR_CLASS} aria-hidden="true" />
          </div>
          {errors.country ? (
            <p id="dosha-country-error" className="mt-1.5 text-xs text-[#C8321D]">
              {errors.country}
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
              className={`${INPUT_CLASS} appearance-none pr-10 ${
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
          {errors.state ? (
            <p id="dosha-state-error" className="mt-1.5 text-xs text-[#C8321D]">
              {errors.state}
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
              onChange={(event) => updateField("city", event.target.value)}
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
          {errors.city ? (
            <p id="dosha-city-error" className="mt-1.5 text-xs text-[#C8321D]">
              {errors.city}
            </p>
          ) : null}
        </div>
      </div>

      <button
        type="submit"
        className="mt-7 inline-flex h-[50px] items-center justify-center rounded-[4px] bg-[#C8321D] px-8 text-[13px] font-bold uppercase tracking-[0.16em] text-white shadow-[0_10px_20px_-12px_rgba(200,50,29,0.85)] transition-colors duration-200 hover:bg-[#A82614] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8321D]"
      >
        Analyze Doṣas
      </button>

      {status ? (
        <p role="status" className="mt-4 text-xs leading-6 text-[#6B5A4E] sm:text-sm">
          {status}
        </p>
      ) : null}
    </form>
  );
}
