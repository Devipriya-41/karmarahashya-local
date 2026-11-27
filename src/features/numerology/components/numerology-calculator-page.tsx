"use client";

import * as React from "react";
import { DatePickerField } from "@/features/compatibility/components/date-picker-field";
import {
  calculateNumerologyReading,
  validateBirthDate,
  type NumerologyReading,
} from "@/features/numerology/lib/numerology";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

const INTRO_PARAGRAPH =
  "Give your date of birth, and your name if you wish, and this numerology calculator writes you a complete reading: the nature you were born with, the road your life tends to take, how your name is received by others, the way those three sit with one another, the year you are presently in and its stronger months, and the nine numbers your birth date carries or lacks. Nothing is held back and nothing is charged. The reading appears on this page at once.";

const INPUT_CLASS =
  "h-[48px] w-full rounded-[4px] border border-[#D8D4D3] bg-white px-4 text-[13px] text-[#30231E] outline-none transition-colors placeholder:text-[#9F9995] focus-visible:border-[#C8321D] focus-visible:ring-2 focus-visible:ring-[#C8321D]/20";

const LABEL_CLASS =
  "block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#30231E]";

const SECTION_HEADING_CLASS =
  "text-[15px] font-bold uppercase tracking-[0.12em] text-[#C8321D]";

function formatDateLabel(dateOfBirth: string): string {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateOfBirth);
  if (!parts) return dateOfBirth;

  const date = new Date(
    Date.UTC(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]))
  );
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function ReadingStat({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note?: string;
}) {
  return (
    <div className="rounded-[5px] border border-[#E4E7E3] bg-white px-4 py-4 text-center">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A6F6B]">
        {label}
      </p>
      <p className="mt-2 text-[24px] font-bold leading-none text-[#C8321D]">
        {value}
      </p>
      {note ? (
        <p className="mt-2 text-[10px] leading-4 text-[#7A6F6B]">{note}</p>
      ) : null}
    </div>
  );
}

function ReadingBlock({
  label,
  meaning,
}: {
  label: string;
  meaning: NumerologyReading["interpretations"][number]["meaning"];
}) {
  return (
    <div className="rounded-[5px] border border-[#E4E7E3] bg-white px-5 py-5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h4 className="text-[13px] font-bold text-[#30231E]">{label}</h4>
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C8321D]">
          {meaning.number} · {meaning.title}
        </span>
      </div>
      <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8E8682]">
        {meaning.keywords}
      </p>
      <p className="mt-3 text-[13px] leading-7 text-[#5F5350]">
        {meaning.description}
      </p>
      <p className="mt-3 border-l-2 border-l-[#D9A94F] pl-3 text-[12px] leading-6 text-[#7A6F6B]">
        {meaning.guidance}
      </p>
    </div>
  );
}

export function NumerologyCalculatorPage() {
  const [dateOfBirth, setDateOfBirth] = React.useState("");
  const [name, setName] = React.useState("");
  const [error, setError] = React.useState("");
  const [reading, setReading] = React.useState<NumerologyReading | null>(null);
  const [readingDateLabel, setReadingDateLabel] = React.useState("");
  const [isDatePickerOpen, setIsDatePickerOpen] = React.useState(false);
  const readingRef = React.useRef<HTMLElement>(null);

  const closeDatePicker = React.useCallback(() => {
    setIsDatePickerOpen(false);
  }, []);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!dateOfBirth) {
      setError("Please enter your date of birth.");
      setReading(null);
      return;
    }

    const validated = validateBirthDate(dateOfBirth);
    if (!validated.ok) {
      setError(validated.message);
      setReading(null);
      return;
    }

    setError("");
    setReadingDateLabel(formatDateLabel(dateOfBirth));
    setReading(
      calculateNumerologyReading(validated.value, name, new Date().getFullYear())
    );

    window.requestAnimationFrame(() => {
      readingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <section
      className="w-full bg-[#FFFEFA] px-4 pb-24 pt-12 sm:px-6 sm:pt-16"
      style={{ fontFamily: SERIF_FONT }}
    >
      <div className="mx-auto w-full max-w-[1050px]">
        <h1 className="text-center text-[27px] font-bold leading-tight text-[#C8321D] sm:text-[36px] lg:text-[42px]">
          Numerology Calculator — Aṅka Vidyā
        </h1>

        <div
          aria-hidden="true"
          className="mx-auto mt-5 flex items-center justify-center gap-3"
        >
          <span className="h-px w-12 bg-[#C8321D]/50" />
          <span className="size-1.5 rotate-45 border border-[#C8321D]" />
          <span className="h-px w-12 bg-[#C8321D]/50" />
        </div>

        <div className="mt-10 text-center">
          <p className="text-[16px] font-semibold tracking-[0.04em] text-[#C8321D] sm:text-[18px]">
            ॥ ॐ गं गणपतये नमः ॥
          </p>
          <p className="mt-4 text-[13px] font-semibold uppercase tracking-[0.16em] text-[#7A6F6B]">
            The numbers of your birth date and your name, read in full
          </p>
          </div>
          <p className="mx-auto mt-5 max-w-[820px] text-[14px] leading-8 text-[#5F5350] sm:text-[15px]">
           {INTRO_PARAGRAPH}
          </p>

        <div className="mt-10 rounded-[6px] border border-[#E4E7E3] border-t-2 border-t-[#C8321D] bg-white px-5 py-7 shadow-[0_18px_40px_-28px_rgba(48,35,30,0.45)] sm:px-9 sm:py-8">
          <form onSubmit={handleSubmit} noValidate>
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="date-of-birth" className={LABEL_CLASS}>
                  Date of Birth <span aria-hidden="true">*</span>
                </label>
                <DatePickerField
                  id="date-of-birth"
                  personLabel="your"
                  inputName="dateOfBirth"
                  isoValue={dateOfBirth}
                  invalid={Boolean(error)}
                  describedBy={error ? "numerology-error" : undefined}
                  isOpen={isDatePickerOpen}
                  onOpen={() => setIsDatePickerOpen(true)}
                  onClose={closeDatePicker}
                  onChange={setDateOfBirth}
                  inputClassName={`${INPUT_CLASS} pr-11 ${error ? "border-[#C8321D]" : ""}`}
                  iconClassName="absolute right-3 top-1/2 flex size-4 -translate-y-1/2 items-center justify-center text-[#D9A94F] transition-colors hover:text-[#C8321D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]"
                />
              </div>

              <div>
                <label htmlFor="name" className={LABEL_CLASS}>
                  Name as You Use It
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="optional"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className={`${INPUT_CLASS} mt-2`}
                />
              </div>
            </div>

            {error ? (
              <p
                id="numerology-error"
                role="alert"
                className="mt-4 rounded-[4px] border border-[#E8A79A] bg-[#FBF7F2] px-4 py-2.5 text-[12px] leading-6 text-[#B83A25]"
              >
                {error}
              </p>
            ) : null}

            <div className="mt-6 flex justify-center">
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[3px] bg-[#C8321D] px-8 py-3 text-[11px] font-bold uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#A82614] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]"
              >
                Show the Reading
              </button>
            </div>
          </form>
        </div>

        {reading ? (
          <section
            ref={readingRef}
            aria-labelledby="numerology-reading-heading"
            className="scroll-mt-[110px] mt-10"
          >
            <div className="rounded-[6px] border border-[#E4E7E3] border-t-2 border-t-[#C8321D] bg-white px-5 py-7 shadow-[0_18px_40px_-28px_rgba(48,35,30,0.45)] sm:px-9 sm:py-8">
              <h2
                id="numerology-reading-heading"
                className="text-[20px] font-bold text-[#30231E] sm:text-[24px]"
              >
                Your Numerology Reading
              </h2>
              <p className="mt-2 text-[12px] leading-6 text-[#7A6F6B]">
                Generated for {readingDateLabel}
                {name.trim() ? ` · ${name.trim()}` : " · date of birth only"}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
                <ReadingStat label="Birth Number" value={String(reading.birthNumber)} />
                <ReadingStat
                  label="Life Path Number"
                  value={String(reading.lifePathNumber)}
                />
                <ReadingStat
                  label="Name Number"
                  value={
                    reading.nameNumber === null
                      ? "—"
                      : String(reading.nameNumber)
                  }
                  note={
                    reading.nameNumber === null
                      ? "Add a name to calculate"
                      : undefined
                  }
                />
                <ReadingStat
                  label={`Personal Year ${reading.personalYear}`}
                  value={String(reading.personalYearNumber)}
                />
              </div>

              <div className="mt-8 border-t border-[#E4E7E3] pt-6">
                <h3 className={SECTION_HEADING_CLASS}>
                  Relationship Between the Numbers
                </h3>
                <div className="mt-4 rounded-[5px] border-l-2 border-l-[#C8321D] bg-[#F4FAF6] px-5 py-4">
                  <p className="text-[13px] font-bold text-[#30231E]">
                    {reading.relationship.title}
                  </p>
                  <p className="mt-2 text-[13px] leading-7 text-[#5F5350]">
                    {reading.relationship.description}
                  </p>
                </div>
              </div>

              <div className="mt-8 border-t border-[#E4E7E3] pt-6">
                <h3 className={SECTION_HEADING_CLASS}>
                  Stronger Months of {reading.personalYear}
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {reading.strongerMonths.map((month) => (
                    <span
                      key={month}
                      className="rounded-full border border-[#E8A79A] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#C8321D]"
                    >
                      {month}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-8 border-t border-[#E4E7E3] pt-6">
                <h3 className={SECTION_HEADING_CLASS}>Birth-Date Number Grid</h3>
                <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-9">
                  {Array.from({ length: 9 }, (_, index) => index + 1).map(
                    (digit) => {
                      const isPresent = reading.presentNumbers.includes(digit);

                      return (
                        <div
                          key={digit}
                          className={`rounded-[4px] border px-2 py-3 text-center ${
                            isPresent
                              ? "border-[#B83A25] bg-[#F4FAF6]"
                              : "border-[#E4E7E3] bg-white"
                          }`}
                        >
                          <p
                            className={`text-[18px] font-bold leading-none ${
                              isPresent ? "text-[#C8321D]" : "text-[#B5ACA7]"
                            }`}
                          >
                            {digit}
                          </p>
                          <p className="mt-1.5 text-[9px] uppercase tracking-[0.1em] text-[#7A6F6B]">
                            {isPresent ? "present" : "missing"}
                          </p>
                        </div>
                      );
                    }
                  )}
                </div>
                <div className="mt-4 grid gap-3 text-[12px] leading-6 text-[#5F5350] sm:grid-cols-2">
                  <p>
                    <span className="font-semibold text-[#30231E]">
                      Present in birth date:{" "}
                    </span>
                    {reading.presentNumbers.join(", ")}
                  </p>
                  <p>
                    <span className="font-semibold text-[#30231E]">
                      Missing from birth date:{" "}
                    </span>
                    {reading.missingNumbers.join(", ")}
                  </p>
                </div>
              </div>

              <div className="mt-8 border-t border-[#E4E7E3] pt-6">
                <h3 className={SECTION_HEADING_CLASS}>
                  Interpretation and Guidance
                </h3>
                <div className="mt-4 grid gap-3">
                  {reading.interpretations.map((item, index) => (
                    <ReadingBlock
                      key={`${item.label}-${item.number}-${index}`}
                      label={item.label}
                      meaning={item.meaning}
                    />
                  ))}
                </div>
              </div>

              <p className="mt-8 border-t border-[#E4E7E3] pt-5 text-[11px] leading-6 text-[#7A6F6B]">
                These calculations follow standard Pythagorean numerology and
                the readings are traditional interpretations offered for
                reflection, not prediction.
              </p>
            </div>
          </section>
        ) : null}
      </div>
    </section>
  );
}
