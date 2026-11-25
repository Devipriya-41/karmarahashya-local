"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { DatePickerField } from "@/features/compatibility/components/date-picker-field";
import { TimePickerField } from "@/features/compatibility/components/time-picker-field";
import { COUNTRY_NAMES } from "@/features/birth-chart/data/countries";
import { DOSHA_INDIAN_STATES } from "@/features/birth-chart/data/dosha-indian-states";
import { getStates } from "@/features/birth-chart/data/locations";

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

// Countries outside the curated state/city dataset still need selectable
// dependent fields so the form remains usable and validation is unchanged.
const FALLBACK_LOCATION = "Other";

function getCountryStates(country: string) {
  if (country === DEFAULT_COUNTRY) return DOSHA_INDIAN_STATES;

  const states = getStates(country);
  return states.length > 0
    ? states
    : [{ name: FALLBACK_LOCATION, cities: [FALLBACK_LOCATION] }];
}

function getCountryCities(country: string, state: string) {
  const cities =
    getCountryStates(country).find((entry) => entry.name === state)?.cities ?? [];
  return cities.length > 0 ? cities : [FALLBACK_LOCATION];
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
  const [isDatePickerOpen, setIsDatePickerOpen] = React.useState(false);

  const closeDatePicker = React.useCallback(() => {
    setIsDatePickerOpen(false);
  }, []);

  const states = React.useMemo(
    () => getCountryStates(values.country),
    [values.country]
  );
  const cities = React.useMemo(
    () => getCountryCities(values.country, values.state),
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
    const nextStates = getCountryStates(country);
    const nextState = nextStates[0]?.name ?? "";
    const nextCities = getCountryCities(country, nextState);

    setValues((current) => ({
      ...current,
      country,
      state: nextState,
      city: nextCities[0] ?? "",
    }));
    clearErrors(["country", "state", "city"]);
  };

  const handleStateChange = (state: string) => {
    const nextCities = getCountryCities(values.country, state);

    setValues((current) => ({
      ...current,
      state,
      city: nextCities[0] ?? "",
    }));
    clearErrors(["state", "city"]);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    closeDatePicker();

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
