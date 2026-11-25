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

type FormValues = {
  name: string;
  gender: string;
  email: string;
  dateOfBirth: string;
  timeOfBirth: string;
  placeOfBirth: string;
  chartStyle: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const INITIAL_VALUES: FormValues = {
  name: "",
  gender: "",
  email: "",
  dateOfBirth: "",
  timeOfBirth: "",
  placeOfBirth: "",
  chartStyle: "South Indian",
};

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Please enter your full name.";
  }

  if (!values.gender) {
    errors.gender = "Please select your gender.";
  }

  if (!values.email.trim()) {
    errors.email = "Please enter your email address.";
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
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

export function JatakaForm() {
  const [values, setValues] = React.useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [status, setStatus] = React.useState<string | null>(null);
  const [isDatePickerOpen, setIsDatePickerOpen] = React.useState(false);

  const closeDatePicker = React.useCallback(() => {
    setIsDatePickerOpen(false);
  }, []);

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

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    closeDatePicker();

    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setStatus(null);
      return;
    }

    // TODO: connect to the birth chart calculation service once it is available.
    // This project does not currently expose a chart-generation API or calculation
    // function, so no chart is computed or displayed here yet.
    setStatus(
      "Your details are complete and validated. Chart generation is not connected in this build yet."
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
            Email Address <span className="text-[#C8321D]">*</span>
          </label>
          <input
            id="jataka-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            aria-required="true"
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
          <DatePickerField
            id="jataka-date-of-birth"
            personLabel="your"
            inputName="dateOfBirth"
            isoValue={values.dateOfBirth}
            invalid={Boolean(errors.dateOfBirth)}
            describedBy={
              errors.dateOfBirth ? "jataka-date-of-birth-error" : undefined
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
            <p id="jataka-date-of-birth-error" className="mt-1.5 text-xs text-[#C8321D]">
              {errors.dateOfBirth}
            </p>
          ) : null}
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
            describedBy={
              errors.timeOfBirth ? "jataka-time-of-birth-error" : undefined
            }
            onChange={(value) => updateField("timeOfBirth", value)}
            inputClassName={`${INPUT_CLASS} pr-11`}
            iconColorClassName="text-[#D9A94F]"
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
            placeholder="Town or city"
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
      </div>

      <button
        type="submit"
        className="mt-7 inline-flex h-[50px] items-center justify-center rounded-[4px] bg-[#C8321D] px-8 text-[13px] font-bold uppercase tracking-[0.16em] text-white shadow-[0_10px_20px_-12px_rgba(200,50,29,0.85)] transition-colors duration-200 hover:bg-[#A82614] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8321D]"
      >
        Cast the Chart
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
  );
}
