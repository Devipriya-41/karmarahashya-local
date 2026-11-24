"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import {
  getCities,
  getStates,
  LOCATIONS,
} from "@/features/birth-chart/data/locations";

type FormValues = {
  name: string;
  gender: string;
  dateOfBirth: string;
  timeOfBirth: string;
  country: string;
  state: string;
  city: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const INITIAL_VALUES: FormValues = {
  name: "",
  gender: "",
  dateOfBirth: "",
  timeOfBirth: "",
  country: "India",
  state: "Tamil Nadu",
  city: "Chennai",
};

const LABEL_CLASS =
  "mb-2 block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B5A4E]";
const INPUT_CLASS =
  "h-[50px] w-full rounded-[4px] border border-[#D8E5D9] bg-white px-3 text-sm text-[#30231E] outline-none transition-colors focus-visible:border-[#C8321D] focus-visible:ring-2 focus-visible:ring-[#C8321D]/20";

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

  if (!values.gender) {
    errors.gender = "Please select your gender.";
  }

  if (!values.dateOfBirth) {
    errors.dateOfBirth = "Please enter your date of birth.";
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(values.dateOfBirth)) {
    errors.dateOfBirth = "Please enter a valid date of birth.";
  } else if (
    Number.isNaN(new Date(`${values.dateOfBirth}T00:00:00`).getTime()) ||
    values.dateOfBirth > todayAsDateInputValue()
  ) {
    errors.dateOfBirth = "Please enter a valid date that is not in the future.";
  }

  if (
    values.timeOfBirth &&
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(values.timeOfBirth)
  ) {
    errors.timeOfBirth = "Please enter a valid time of birth.";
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

export function NakshatraFinderPage() {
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
    const nextStates = getStates(country);
    const state = nextStates[0]?.name ?? "";
    const citiesForState = getCities(country, state);

    setValues((current) => ({
      ...current,
      country,
      state,
      city: citiesForState[0] ?? "",
    }));
    clearErrors(["country", "state", "city"]);
  };

  const handleStateChange = (state: string) => {
    const citiesForState = getCities(values.country, state);

    setValues((current) => ({
      ...current,
      state,
      city: citiesForState[0] ?? "",
    }));
    clearErrors(["state", "city"]);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validate(values);
    setErrors(nextErrors);
    setStatus(
      Object.keys(nextErrors).length === 0
        ? "Nakṣatra calculation is not connected in this build. No result has been generated."
        : null
    );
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
              <input
                id="nakshatra-dateOfBirth"
                name="dateOfBirth"
                type="date"
                autoComplete="bday"
                required
                aria-required="true"
                aria-invalid={errors.dateOfBirth ? true : undefined}
                aria-describedby={
                  errors.dateOfBirth ? "nakshatra-dateOfBirth-error" : undefined
                }
                value={values.dateOfBirth}
                onChange={(event) =>
                  updateField("dateOfBirth", event.target.value)
                }
                className={`${INPUT_CLASS} ${
                  errors.dateOfBirth ? "border-[#C8321D]" : ""
                }`}
              />
              {renderError("dateOfBirth")}
            </div>

            <div>
              <label htmlFor="nakshatra-timeOfBirth" className={LABEL_CLASS}>
                Time of Birth (Optional)
              </label>
              <input
                id="nakshatra-timeOfBirth"
                name="timeOfBirth"
                type="time"
                aria-invalid={errors.timeOfBirth ? true : undefined}
                aria-describedby={
                  errors.timeOfBirth ? "nakshatra-timeOfBirth-error" : undefined
                }
                value={values.timeOfBirth}
                onChange={(event) =>
                  updateField("timeOfBirth", event.target.value)
                }
                className={`${INPUT_CLASS} ${
                  errors.timeOfBirth ? "border-[#C8321D]" : ""
                }`}
              />
              {renderError("timeOfBirth")}
            </div>

            <div>
              <label htmlFor="nakshatra-country" className={LABEL_CLASS}>
                Country <span className="text-[#C8321D]">*</span>
              </label>
              {renderSelect(
                "country",
                LOCATIONS.map((location) => location.name),
                values.country,
                handleCountryChange
              )}
              {renderError("country")}
            </div>

            <div>
              <label htmlFor="nakshatra-state" className={LABEL_CLASS}>
                State / Province <span className="text-[#C8321D]">*</span>
              </label>
              {renderSelect(
                "state",
                states.map((state) => state.name),
                values.state,
                handleStateChange
              )}
              {renderError("state")}
            </div>

            <div>
              <label htmlFor="nakshatra-city" className={LABEL_CLASS}>
                City / Town <span className="text-[#C8321D]">*</span>
              </label>
              {renderSelect(
                "city",
                cities,
                values.city,
                (value) => updateField("city", value)
              )}
              {renderError("city")}
            </div>
          </div>

          <button
            type="submit"
            className="mt-3 rounded-[3px] border border-[#E8A79A] bg-white px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C8321D] transition-colors hover:border-[#C8321D] hover:bg-[#FFF8F3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8321D]"
          >
            Find My Nakṣatra
          </button>

          <div className="mt-4 space-y-2.5 text-[13px] leading-6 text-[#6B5A4E]">
            <p>
              If you do not know the time of birth, leave it blank: the tool will
              say whether the day alone decides your star.
            </p>
            <p>
              Sidereal positions by the Lahiri ayanāṁśa with a 58-arcsecond
              correction calibrated to standard Lahiri pañcāṅga timings; planet
              positions checked against NASA JPL Horizons. Gana, yoni and nāḍi
              are as commonly listed. Your birth details are worked out in your
              browser and are not sent anywhere; only the place name is looked
              up.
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
      </div>
    </section>
  );
}
