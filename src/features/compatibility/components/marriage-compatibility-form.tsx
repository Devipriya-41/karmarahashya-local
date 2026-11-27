"use client";

import * as React from "react";
import { DatePickerField } from "@/features/compatibility/components/date-picker-field";
import { TimePickerField } from "@/features/compatibility/components/time-picker-field";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

const INPUT_CLASS =
  "h-[48px] w-full min-w-0 rounded-[4px] border border-[#D8D4D3] bg-white px-3 text-[13px] text-[#30231E] outline-none transition-colors placeholder:text-[#D7A29B] focus-visible:border-[#C8321D] focus-visible:ring-2 focus-visible:ring-[#C8321D]/20";

const LABEL_CLASS =
  "block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#30231E] sm:text-[11px]";

const FIELDSET_CLASS =
  "min-w-0 border border-[#D8D4D3] px-4 pb-6 pt-2 sm:px-5 sm:pb-7";

const LEGEND_CLASS =
  "bg-white px-2 text-[15px] font-bold text-[#30231E] sm:text-[17px]";

const COMPARE_BUTTON_CLASS =
  "inline-flex h-[42px] items-center justify-center rounded-[4px] bg-[#C8321D] px-7 text-[11px] font-bold uppercase tracking-[0.16em] text-white shadow-[0_3px_8px_rgba(48,35,30,0.18)] transition-colors hover:bg-[#A82614] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F] sm:h-[46px] sm:px-9 sm:text-[12px]";

type PersonKey = "bride" | "groom";
type FieldKey = "dateOfBirth" | "timeOfBirth" | "placeOfBirth";

type PersonValues = Record<FieldKey, string>;
type FormValues = Record<PersonKey, PersonValues>;
type PersonErrors = Partial<Record<FieldKey, string>>;
type FormErrors = Partial<Record<PersonKey, PersonErrors>>;

const PEOPLE: ReadonlyArray<{ key: PersonKey; legend: string }> = [
  { key: "bride", legend: "Bride (the woman)" },
  { key: "groom", legend: "Groom (the man)" },
];

const INITIAL_VALUES: FormValues = {
  bride: { dateOfBirth: "", timeOfBirth: "", placeOfBirth: "" },
  groom: { dateOfBirth: "", timeOfBirth: "", placeOfBirth: "" },
};

function todayAsDateInputValue() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isRealDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day);

  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

function validatePerson(person: PersonKey, values: PersonValues): PersonErrors {
  const errors: PersonErrors = {};
  const personLabel = person === "bride" ? "bride's" : "groom's";

  if (!values.dateOfBirth) {
    errors.dateOfBirth = `Please enter the ${personLabel} date of birth.`;
  } else if (!isRealDate(values.dateOfBirth)) {
    errors.dateOfBirth = `Please enter a valid ${personLabel} date of birth.`;
  } else if (values.dateOfBirth > todayAsDateInputValue()) {
    errors.dateOfBirth = `${personLabel} date of birth cannot be in the future.`;
  }

  if (!values.timeOfBirth) {
    errors.timeOfBirth = `Please enter the ${personLabel} time of birth.`;
  } else if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(values.timeOfBirth)) {
    errors.timeOfBirth = `Please enter a valid ${personLabel} time of birth.`;
  }

  if (!values.placeOfBirth.trim()) {
    errors.placeOfBirth = `Please enter the ${personLabel} place of birth.`;
  }

  return errors;
}

export function MarriageCompatibilityForm() {
  const [values, setValues] = React.useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [status, setStatus] = React.useState<string | null>(null);
  const [openDatePicker, setOpenDatePicker] = React.useState<PersonKey | null>(
    null
  );

  const closeDatePicker = React.useCallback(() => {
    setOpenDatePicker(null);
  }, []);

  const updateField = (
    person: PersonKey,
    field: FieldKey,
    value: string
  ) => {
    setValues((current) => ({
      ...current,
      [person]: { ...current[person], [field]: value },
    }));
    setErrors((current) => {
      const personErrors = current[person];
      if (!personErrors?.[field]) return current;

      const nextPersonErrors = { ...personErrors };
      delete nextPersonErrors[field];
      return { ...current, [person]: nextPersonErrors };
    });
    setStatus(null);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    closeDatePicker();

    const nextErrors: FormErrors = {};
    for (const person of PEOPLE) {
      const personErrors = validatePerson(person.key, values[person.key]);
      if (Object.keys(personErrors).length > 0) {
        nextErrors[person.key] = personErrors;
      }
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setStatus(null);
      return;
    }

    // TODO: connect to the marriage compatibility calculation service once it is
    // available. This build does not expose a compatibility engine or API, so no
    // score, kūṭa result, or conclusion is fabricated here.
    setStatus(
      "Your details are complete and validated. Marriage compatibility calculation is not connected in this build yet."
    );
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="mt-12 overflow-clip rounded-[5px] border border-[#E2DED9] border-t-2 border-t-[#C8321D] bg-white px-5 py-7 shadow-[0_18px_40px_-28px_rgba(48,35,30,0.45)] sm:mt-16 sm:px-10 sm:py-10 lg:px-12 lg:py-12"
      style={{ fontFamily: SERIF_FONT }}
      aria-label="Marriage compatibility form"
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
        {PEOPLE.map(({ key, legend }) => {
          const personValues = values[key];
          const personErrors = errors[key] ?? {};

          return (
            <fieldset key={key} className={FIELDSET_CLASS}>
              <legend className={LEGEND_CLASS}>{legend}</legend>

              <div className="mt-3 space-y-4 sm:space-y-5">
                <div>
                  <label
                    htmlFor={`${key}-date-of-birth`}
                    className={LABEL_CLASS}
                  >
                    DATE OF BIRTH <span className="text-[#C8321D]">*</span>
                  </label>
                  <DatePickerField
                    id={`${key}-date-of-birth`}
                    personLabel={key === "bride" ? "Bride" : "Groom"}
                    inputName={`${key}DateOfBirth`}
                    isoValue={personValues.dateOfBirth}
                    invalid={Boolean(personErrors.dateOfBirth)}
                    describedBy={
                      personErrors.dateOfBirth
                        ? `${key}-date-of-birth-error`
                        : undefined
                    }
                    isOpen={openDatePicker === key}
                    onOpen={() => setOpenDatePicker(key)}
                    onClose={closeDatePicker}
                    onChange={(iso) => updateField(key, "dateOfBirth", iso)}
                    iconColorClassName="text-[#D9A94F]"
                  />
                  {personErrors.dateOfBirth ? (
                    <p
                      id={`${key}-date-of-birth-error`}
                      className="mt-1.5 text-xs text-[#C8321D]"
                    >
                      {personErrors.dateOfBirth}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor={`${key}-time-of-birth`}
                    className={LABEL_CLASS}
                  >
                    TIME OF BIRTH <span className="text-[#C8321D]">*</span>
                  </label>
                  <TimePickerField
                    id={`${key}-time-of-birth`}
                    personLabel={key === "bride" ? "Bride" : "Groom"}
                    inputName={`${key}TimeOfBirth`}
                    value={personValues.timeOfBirth}
                    invalid={Boolean(personErrors.timeOfBirth)}
                    describedBy={
                      personErrors.timeOfBirth
                        ? `${key}-time-of-birth-error`
                        : undefined
                    }
                    onChange={(value) => updateField(key, "timeOfBirth", value)}
                    iconColorClassName="text-[#D9A94F]"
                  />
                  {personErrors.timeOfBirth ? (
                    <p
                      id={`${key}-time-of-birth-error`}
                      className="mt-1.5 text-xs text-[#C8321D]"
                    >
                      {personErrors.timeOfBirth}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor={`${key}-place-of-birth`}
                    className={LABEL_CLASS}
                  >
                    PLACE OF BIRTH <span className="text-[#C8321D]">*</span>
                  </label>
                  <input
                    id={`${key}-place-of-birth`}
                    name={`${key}PlaceOfBirth`}
                    type="text"
                    required
                    aria-required="true"
                    aria-invalid={personErrors.placeOfBirth ? true : undefined}
                    aria-describedby={
                      personErrors.placeOfBirth
                        ? `${key}-place-of-birth-error`
                        : undefined
                    }
                    placeholder="Town or city"
                    autoComplete="address-level2"
                    value={personValues.placeOfBirth}
                    onChange={(event) =>
                      updateField(key, "placeOfBirth", event.target.value)
                    }
                    className={`mt-2 ${INPUT_CLASS} ${
                      personErrors.placeOfBirth ? "border-[#C8321D]" : ""
                    }`}
                  />
                  {personErrors.placeOfBirth ? (
                    <p
                      id={`${key}-place-of-birth-error`}
                      className="mt-1.5 text-xs text-[#C8321D]"
                    >
                      {personErrors.placeOfBirth}
                    </p>
                  ) : null}
                </div>
              </div>
            </fieldset>
          );
        })}
      </div>

      <div className="mt-7 sm:mt-8">
        <button type="submit" className={COMPARE_BUTTON_CLASS}>
          COMPARE THE TWO CHARTS
        </button>
      </div>

      {status ? (
        <p role="status" className="mt-4 text-[12px] leading-5 text-[#6B5A4E]">
          {status}
        </p>
      ) : null}
    </form>
  );
}
