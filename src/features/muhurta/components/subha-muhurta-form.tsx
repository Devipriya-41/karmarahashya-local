"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Baby,
  BriefcaseBusiness,
  CalendarDays,
  Car,
  ChevronDown,
  Flame,
  Gem,
  Heart,
  HeartHandshake,
  House,
  MoonStar,
  Sparkles,
  Star,
  Stethoscope,
  Store,
  Zap,
} from "lucide-react";
import {
  NAKSHATRA_OPTIONS,
  PURPOSE_OPTIONS,
  PURPOSE_SELECT_OPTIONS,
  RASHI_OPTIONS,
  TIME_FRAMES,
} from "@/features/muhurta/data/subha-muhurta-options";
import {
  calculateSubhaMuhurta,
  type SubhaMuhurtaPayload,
} from "@/features/muhurta/lib/calculate-subha-muhurta";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

const INPUT_CLASS =
  "h-[48px] w-full rounded-[4px] border border-[#D8D4D3] bg-white px-4 text-[13px] text-[#30231E] outline-none transition-colors placeholder:text-[#9F9995] focus-visible:border-[#C8321D] focus-visible:ring-2 focus-visible:ring-[#C8321D]/20";

const LABEL_CLASS =
  "block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#30231E]";

const SELECT_INDICATOR_CLASS =
  "pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#D9A94F]";

type OnThisPageSection = "purpose" | "your-details";

const ON_THIS_PAGE_LINK_BASE =
  "rounded-[3px] py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]";

const ON_THIS_PAGE_LINK_ACTIVE =
  "bg-[#C8321D] text-white hover:bg-[#A82614]";

const ON_THIS_PAGE_LINK_INACTIVE =
  "text-[#5F5350] hover:text-[#C8321D]";

const ON_THIS_PAGE_STICKY_CLASS =
  "sticky top-[73px] z-40 md:top-[85px] lg:top-[93px]";

// Each value is the measured sticky header height + on-this-page nav height + 12px.
// The nav wraps differently at 480px and 520px, so a single mobile value leaves
// a large gap before the anchored section.
const SECTION_SCROLL_MARGIN_CLASS =
  "scroll-mt-[210px] min-[480px]:scroll-mt-[175px] min-[520px]:scroll-mt-[136px] md:scroll-mt-[148px] lg:scroll-mt-[156px]";

const ACTIVE_SECTION_LOCK_TIMEOUT_MS = 2500;
const ACTIVE_SECTION_LOCK_RECHECK_MS = 100;
const ACTIVE_SECTION_OFFSET_TOLERANCE = 16;

function getSectionFromHash(): OnThisPageSection | null {
  if (typeof window === "undefined") return null;
  if (window.location.hash === "#purpose") return "purpose";
  if (window.location.hash === "#your-details") return "your-details";
  return null;
}

const PURPOSE_ICONS: Record<string, typeof Sparkles> = {
  "jobs-career": BriefcaseBusiness,
  "matrimony-profile": HeartHandshake,
  "marriage-vivaha": Heart,
  "first-night-nishekam": MoonStar,
  "poojas-havans": Flame,
  "upanayana-janeu": Sparkles,
  "griha-pravesh": House,
  "business-shop": Store,
  "property-vehicle": Car,
  "purchase-of-jewels": Gem,
  "baby-shower": Baby,
  "conception-fertility": Stethoscope,
};

const TIME_FRAME_ICONS: Record<number, typeof Sparkles> = {
  7: Zap,
  14: CalendarDays,
  30: Star,
  60: Sparkles,
};

type FormValues = {
  name: string;
  purpose: string;
  nakshatra: string;
  rashi: string;
  location: string;
};

type FormErrors = Partial<Record<keyof FormValues | "startDate", string>>;

type SubmissionState = {
  status: "idle" | "loading" | "error" | "success";
  message: string;
};

const INITIAL_VALUES: FormValues = {
  name: "",
  purpose: "",
  nakshatra: "",
  rashi: "",
  location: "",
};

const NAKSHATRA_SELECT_OPTIONS = NAKSHATRA_OPTIONS.map((option) => ({
  value: option.value,
  label: option.label,
}));

const RASHI_SELECT_OPTIONS = RASHI_OPTIONS.map((value) => ({
  value,
  label: value,
}));

const TIME_FRAME_SELECT_OPTIONS = TIME_FRAMES.map((frame) => ({
  value: String(frame.days),
  label: frame.description,
}));

function getSelectValueForCardId(cardId: string) {
  return PURPOSE_SELECT_OPTIONS.find((option) => option.cardId === cardId)?.value;
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function formatDisplayDate(date: Date) {
  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()}`;
}

function displayDateToIso(value: string) {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value.trim());
  if (!match) return "";

  const [, day, month, year] = match;
  const parsed = new Date(Number(year), Number(month) - 1, Number(day));
  if (
    parsed.getFullYear() !== Number(year) ||
    parsed.getMonth() !== Number(month) - 1 ||
    parsed.getDate() !== Number(day)
  ) {
    return "";
  }

  return `${year}-${month}-${day}`;
}

function isoToDisplayDate(value: string) {
  const [year, month, day] = value.split("-");
  if (!year || !month || !day) return "";
  return `${day}-${month}-${year}`;
}

const subscribeToDate = () => () => {};
const getClientToday = () => formatDisplayDate(new Date());
const getServerToday = () => "";

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  placeholder?: string;
  error?: string;
  onChange: (value: string) => void;
}

function SelectField({
  id,
  label,
  value,
  options,
  placeholder,
  error,
  onChange,
}: SelectFieldProps) {
  return (
    <div>
      <label htmlFor={id} className={LABEL_CLASS}>
        {label}
      </label>
      <div className="relative mt-2">
        <select
          id={id}
          name={id}
          required={Boolean(placeholder)}
          aria-required={placeholder ? true : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`${INPUT_CLASS} appearance-none pr-10 ${
            error ? "border-[#C8321D]" : ""
          }`}
        >
          {placeholder ? <option value="">{placeholder}</option> : null}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className={SELECT_INDICATOR_CLASS} aria-hidden="true" />
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-[#C8321D]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function SubhaMuhurtaForm() {
  const [values, setValues] = React.useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [timeFrameDays, setTimeFrameDays] = React.useState(30);
  const [dateOverride, setDateOverride] = React.useState<string | null>(null);
  const [submission, setSubmission] = React.useState<SubmissionState>({
    status: "idle",
    message: "",
  });
  const datePickerRef = React.useRef<HTMLInputElement>(null);
  const onThisPageNavRef = React.useRef<HTMLElement>(null);
  const [activeSection, setActiveSection] =
    React.useState<OnThisPageSection>("purpose");
  const activeSectionLockRef = React.useRef<OnThisPageSection | null>(null);
  const activeSectionLockTimerRef = React.useRef<number | null>(null);

  const getStickyOffset = React.useCallback(() => {
    const headerHeight =
      document.querySelector("header")?.getBoundingClientRect().height ?? 0;
    const navHeight =
      onThisPageNavRef.current?.getBoundingClientRect().height ?? 0;
    return headerHeight + navHeight + ACTIVE_SECTION_OFFSET_TOLERANCE;
  }, []);

  const clearActiveSectionLock = React.useCallback(() => {
    activeSectionLockRef.current = null;
    if (activeSectionLockTimerRef.current !== null) {
      window.clearTimeout(activeSectionLockTimerRef.current);
      activeSectionLockTimerRef.current = null;
    }
  }, []);

  const updateActiveSection = React.useCallback(() => {
    const detailsSection = document.getElementById("your-details");
    if (!detailsSection) return;

    const detailsIsInView =
      detailsSection.getBoundingClientRect().top <= getStickyOffset();
    const lockedSection = activeSectionLockRef.current;

    if (lockedSection) {
      const reachedTarget =
        lockedSection === "your-details" ? detailsIsInView : !detailsIsInView;

      // Keep the clicked/hash-selected tab active while scrolling to its section.
      if (!reachedTarget) return;

      clearActiveSectionLock();
      setActiveSection(lockedSection);
      return;
    }

    setActiveSection(detailsIsInView ? "your-details" : "purpose");
  }, [clearActiveSectionLock, getStickyOffset]);

  const scheduleActiveSectionLockRelease = React.useCallback(() => {
    if (activeSectionLockTimerRef.current !== null) {
      window.clearTimeout(activeSectionLockTimerRef.current);
    }

    const deadline = Date.now() + ACTIVE_SECTION_LOCK_TIMEOUT_MS;

    const checkLock = () => {
      activeSectionLockTimerRef.current = null;
      const lockedSection = activeSectionLockRef.current;
      if (!lockedSection) return;

      const detailsSection = document.getElementById("your-details");
      if (!detailsSection) {
        clearActiveSectionLock();
        return;
      }

      const detailsIsInView =
        detailsSection.getBoundingClientRect().top <= getStickyOffset();
      const reachedTarget =
        lockedSection === "your-details" ? detailsIsInView : !detailsIsInView;

      if (reachedTarget) {
        clearActiveSectionLock();
        setActiveSection(lockedSection);
        return;
      }

      if (Date.now() < deadline) {
        activeSectionLockTimerRef.current = window.setTimeout(
          checkLock,
          ACTIVE_SECTION_LOCK_RECHECK_MS
        );
        return;
      }

      clearActiveSectionLock();
      updateActiveSection();
    };

    activeSectionLockTimerRef.current = window.setTimeout(
      checkLock,
      ACTIVE_SECTION_LOCK_TIMEOUT_MS
    );
  }, [clearActiveSectionLock, getStickyOffset, updateActiveSection]);

  const activateOnThisPageSection = React.useCallback(
    (section: OnThisPageSection) => {
      setActiveSection(section);
      activeSectionLockRef.current = section;
      scheduleActiveSectionLockRelease();
    },
    [scheduleActiveSectionLockRelease]
  );

  const syncActiveSectionFromHash = React.useCallback(() => {
    const section = getSectionFromHash();
    if (section) {
      activateOnThisPageSection(section);
      return;
    }

    clearActiveSectionLock();
    updateActiveSection();
  }, [activateOnThisPageSection, clearActiveSectionLock, updateActiveSection]);

  React.useEffect(() => {
    let frame = 0;
    let initialSyncFrame = 0;

    const scheduleUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        updateActiveSection();
      });
    };

    const handleScrollEnd = () => {
      clearActiveSectionLock();
      scheduleUpdate();
    };

    // Defer the initial hash read so hydration renders a stable first frame.
    initialSyncFrame = window.requestAnimationFrame(() => {
      syncActiveSectionFromHash();
    });
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("scrollend", handleScrollEnd);
    window.addEventListener("hashchange", syncActiveSectionFromHash);
    window.addEventListener("popstate", syncActiveSectionFromHash);

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("scrollend", handleScrollEnd);
      window.removeEventListener("hashchange", syncActiveSectionFromHash);
      window.removeEventListener("popstate", syncActiveSectionFromHash);
      if (frame) window.cancelAnimationFrame(frame);
      if (initialSyncFrame) window.cancelAnimationFrame(initialSyncFrame);
      clearActiveSectionLock();
    };
  }, [
    clearActiveSectionLock,
    syncActiveSectionFromHash,
    updateActiveSection,
  ]);

  const handleOnThisPageClick = (section: OnThisPageSection) => {
    activateOnThisPageSection(section);
  };

  // Avoid an SSR/client date mismatch while still defaulting to today's date.
  const todayDisplay = React.useSyncExternalStore(
    subscribeToDate,
    getClientToday,
    getServerToday
  );
  const startDateText = dateOverride ?? todayDisplay;
  const startDateIso = displayDateToIso(startDateText);
  const selectedPurposeCardId = PURPOSE_SELECT_OPTIONS.find(
    (option) => option.value === values.purpose
  )?.cardId;

  const clearError = (field: keyof FormErrors) => {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setSubmission({ status: "idle", message: "" });
  };

  const updateField = <K extends keyof FormValues>(field: K, value: FormValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
    clearError(field);
  };

  const handleTimeFrameChange = (days: number) => {
    setTimeFrameDays(days);
    setSubmission({ status: "idle", message: "" });
  };

  const openDatePicker = () => {
    const input = datePickerRef.current;
    if (!input) return;
    if (typeof input.showPicker === "function") {
      input.showPicker();
    } else {
      input.click();
    }
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!values.name.trim()) {
      nextErrors.name = "Please enter your full name.";
    }

    if (!values.purpose) {
      nextErrors.purpose = "Please select an auspicious purpose.";
    }

    if (!values.nakshatra) {
      nextErrors.nakshatra = "Please select your birth star.";
    }

    if (!values.rashi) {
      nextErrors.rashi = "Please select your moon sign.";
    }

    if (!startDateText.trim() || !startDateIso) {
      nextErrors.startDate = "Please select a valid start date in DD-MM-YYYY format.";
    }

    if (!values.location.trim()) {
      nextErrors.location = "Please enter your location or city.";
    }

    return nextErrors;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setSubmission({
        status: "error",
        message: "Please correct the highlighted fields and try again.",
      });
      return;
    }

    const purposeLabel =
      PURPOSE_SELECT_OPTIONS.find((option) => option.value === values.purpose)?.label ?? "";
    const payload: SubhaMuhurtaPayload = {
      name: values.name.trim(),
      purpose: values.purpose,
      purposeLabel,
      janmaNakshatra: values.nakshatra,
      janmaRashi: values.rashi,
      searchStartDate: startDateIso,
      timeFrameDays,
      location: values.location.trim(),
    };

    setSubmission({ status: "loading", message: "Finding your Subha Muhūrta…" });

    try {
      const result = await calculateSubhaMuhurta(payload);
      setSubmission({ status: "success", message: result.message });
    } catch (error) {
      setSubmission({
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to complete your Subha Muhūrta request right now.",
      });
    }
  };

  const selectedFrame =
    TIME_FRAMES.find((frame) => frame.days === timeFrameDays) ?? TIME_FRAMES[2];
  const purposeIsActive = activeSection === "purpose";
  const detailsAreActive = activeSection === "your-details";

  return (
    <div style={{ fontFamily: SERIF_FONT }}>
      <nav
        ref={onThisPageNavRef}
        aria-label="On this page"
        className={`mt-9 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-y border-[#E5E0DA] bg-white px-4 py-2.5 sm:px-5 ${ON_THIS_PAGE_STICKY_CLASS}`}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A6F6B]">
            On this page
          </span>
          <a
            href="#purpose"
            aria-current={purposeIsActive ? "location" : undefined}
            onClick={() => handleOnThisPageClick("purpose")}
            className={`${ON_THIS_PAGE_LINK_BASE} px-3 ${
              purposeIsActive
                ? ON_THIS_PAGE_LINK_ACTIVE
                : ON_THIS_PAGE_LINK_INACTIVE
            }`}
          >
            Purpose
          </a>
          <a
            href="#your-details"
            aria-current={detailsAreActive ? "location" : undefined}
            onClick={() => handleOnThisPageClick("your-details")}
            className={`${ON_THIS_PAGE_LINK_BASE} px-1 ${
              detailsAreActive
                ? ON_THIS_PAGE_LINK_ACTIVE
                : ON_THIS_PAGE_LINK_INACTIVE
            }`}
          >
            Your details
          </a>
        </div>
        <Link
          href="/#contact"
          className="rounded-[3px] border border-[#D8D4D3] px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#30231E] transition-colors hover:border-[#C8321D] hover:text-[#C8321D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]"
        >
          Contact
        </Link>
      </nav>

      <p className="mx-auto mt-8 mr-auto max-w-[860px] px-1 text-[14px] leading-7 text-[#5F5350] sm:text-[15px]">
        Find the most auspicious days and hours based on your personal Tara Balam and Candra
        Balam, calculated using high-precision ephemeris and classical Muhūrta principles.
      </p>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="mt-8 overflow-clip rounded-[6px] border border-[#E2DED9] border-t-2 border-t-[#C8321D] bg-white px-5 py-6 shadow-[0_18px_40px_-28px_rgba(48,35,30,0.45)] sm:px-8 sm:py-8"
      >
        <section
          id="purpose"
          className={`${SECTION_SCROLL_MARGIN_CLASS} border-l-2 border-l-[#C8321D] bg-[#F6F9F2] px-4 py-5 sm:px-6`}
          aria-labelledby="purpose-heading"
        >
          <h2
            id="purpose-heading"
            className="text-[13px] font-semibold leading-6 text-[#30231E] sm:text-[14px]"
          >
            Select Your Auspicious Purpose (Click an activity to find personal Subha Muhūrta):
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PURPOSE_OPTIONS.map((option) => {
              const Icon = PURPOSE_ICONS[option.id] ?? Sparkles;
              const isSelected = selectedPurposeCardId === option.id;
              const selectValue = getSelectValueForCardId(option.id);

              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    if (selectValue) updateField("purpose", selectValue);
                  }}
                  className={`flex min-h-[86px] flex-col rounded-[4px] border px-3 py-3 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F] ${
                    isSelected
                      ? "border-[#C8321D] bg-[#FFF4EF] shadow-[inset_0_0_0_1px_rgba(200,50,29,0.25)]"
                      : "border-[#E2DED9] bg-[#FFFDFA] hover:border-[#D9A94F] hover:bg-white"
                  }`}
                >
                  <span className="flex items-start gap-2">
                    <Icon className="mt-0.5 size-4 shrink-0 text-[#C8321D]" aria-hidden="true" />
                    <span className="text-[12px] font-semibold leading-tight text-[#C8321D]">
                      {option.title}
                    </span>
                  </span>
                  <span className="mt-2 block text-[11px] leading-snug text-[#7A6F6B]">
                    {option.description}
                  </span>
                </button>
              );
            })}
          </div>

          {errors.purpose ? (
            <p id="subha-purpose-error" className="mt-3 text-xs text-[#C8321D]">
              {errors.purpose}
            </p>
          ) : null}
        </section>

        <section
          id="your-details"
          className={`${SECTION_SCROLL_MARGIN_CLASS} pt-7`}
          aria-label="Your details"
        >
          <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2">
            <div>
              <label htmlFor="subha-name" className={LABEL_CLASS}>
                Your Name <span className="text-[#C8321D]">*</span>
              </label>
              <input
                id="subha-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                aria-required="true"
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? "subha-name-error" : undefined}
                placeholder="Full name"
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                className={`mt-2 ${INPUT_CLASS} ${errors.name ? "border-[#C8321D]" : ""}`}
              />
              {errors.name ? (
                <p id="subha-name-error" className="mt-1.5 text-xs text-[#C8321D]">
                  {errors.name}
                </p>
              ) : null}
            </div>

            <SelectField
              id="subha-purpose-select"
              label="Purpose / Auspicious Occasion"
              value={values.purpose}
              options={PURPOSE_SELECT_OPTIONS}
              placeholder="— Select a purpose —"
              error={errors.purpose}
              onChange={(value) => updateField("purpose", value)}
            />
          </div>

          <div
            id="important-note"
            role="note"
            className={`${SECTION_SCROLL_MARGIN_CLASS} mt-6 flex gap-3 rounded-[4px] border border-[#E8B86D] bg-[#FFF7E8] px-4 py-4`}
          >
            <AlertTriangle
              className="mt-0.5 size-4 shrink-0 text-[#C77713]"
              aria-hidden="true"
            />
            <p className="text-[12px] leading-6 text-[#5F5350] sm:text-[13px]">
              <span className="font-bold text-[#C8321D]">Important Note: </span>
              We do not support fixing a śubha muhūrta to deliver the baby. Applying our
              intelligence and trying to manipulate the janana kala is not considered an
              intelligent idea.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2">
            <SelectField
              id="subha-nakshatra"
              label="Your Janma Nakṣatra (Birth Star)"
              value={values.nakshatra}
              options={NAKSHATRA_SELECT_OPTIONS}
              placeholder="— Select your birth star —"
              error={errors.nakshatra}
              onChange={(value) => updateField("nakshatra", value)}
            />

            <SelectField
              id="subha-rashi"
              label="Your Janma Rāśi (Candra Sign)"
              value={values.rashi}
              options={RASHI_SELECT_OPTIONS}
              placeholder="— Select your moon sign —"
              error={errors.rashi}
              onChange={(value) => updateField("rashi", value)}
            />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2">
            <div>
              <label htmlFor="subha-start-date" className={LABEL_CLASS}>
                Search Starting From
              </label>
              <div className="relative mt-2">
                <input
                  id="subha-start-date"
                  name="searchStartDate"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  required
                  aria-required="true"
                  aria-invalid={errors.startDate ? true : undefined}
                  aria-describedby={errors.startDate ? "subha-start-date-error" : undefined}
                  placeholder="DD-MM-YYYY"
                  value={startDateText}
                  onChange={(event) => {
                    setDateOverride(event.target.value);
                    clearError("startDate");
                  }}
                  className={`${INPUT_CLASS} pr-11 ${errors.startDate ? "border-[#C8321D]" : ""}`}
                />
                <input
                  ref={datePickerRef}
                  type="date"
                  aria-hidden="true"
                  tabIndex={-1}
                  className="sr-only"
                  value={startDateIso}
                  onChange={(event) => {
                    setDateOverride(isoToDisplayDate(event.target.value));
                    clearError("startDate");
                  }}
                />
                <button
                  type="button"
                  onClick={openDatePicker}
                  aria-label="Open date picker"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#D9A94F] transition-colors hover:text-[#C8321D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]"
                >
                  <CalendarDays className="size-4" aria-hidden="true" />
                </button>
              </div>
              {errors.startDate ? (
                <p id="subha-start-date-error" className="mt-1.5 text-xs text-[#C8321D]">
                  {errors.startDate}
                </p>
              ) : null}
            </div>

            <div>
              <span className={LABEL_CLASS}>Time Frame to Accomplish This Task</span>
              <div
                role="group"
                aria-label="Time frame to accomplish this task"
                className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4 md:gap-1.5 lg:gap-2"
              >
                {TIME_FRAMES.map((frame) => {
                  const isSelected = frame.days === timeFrameDays;
                  const Icon = TIME_FRAME_ICONS[frame.days] ?? Sparkles;

                  return (
                    <button
                      key={frame.days}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleTimeFrameChange(frame.days)}
                      className={`flex h-[44px] min-w-0 items-center justify-center gap-1.5 rounded-full border px-2.5 py-2 text-[10px] font-semibold leading-tight transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F] md:gap-1 md:px-1.5 md:text-[9px] lg:gap-1.5 lg:px-2.5 lg:text-[10px] ${
                        isSelected
                          ? "border-[#C77713] bg-[#F9D6AE] text-[#4A2A16] shadow-[0_6px_14px_-8px_rgba(199,119,19,0.85)]"
                          : "border-[#D8D4D3] bg-white text-[#5F5350] hover:border-[#D9A94F] hover:text-[#C8321D]"
                      }`}
                    >
                      <Icon
                        className={`size-3.5 shrink-0 md:size-3 lg:size-3.5 ${
                          isSelected ? "text-[#7A3E12]" : "text-[#C8321D]"
                        }`}
                        aria-hidden="true"
                      />
                      <span>{frame.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="relative mt-3">
                <label htmlFor="subha-time-frame-description" className="sr-only">
                  Selected time frame description
                </label>
                <select
                  id="subha-time-frame-description"
                  name="timeFrame"
                  value={String(timeFrameDays)}
                  onChange={(event) => handleTimeFrameChange(Number(event.target.value))}
                  className={`${INPUT_CLASS} appearance-none pr-10`}
                >
                  {TIME_FRAME_SELECT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className={SELECT_INDICATOR_CLASS} aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="mt-6">
            <label htmlFor="subha-location" className={LABEL_CLASS}>
              Your Location / City
            </label>
            <div className="relative mt-2">
              <input
                id="subha-location"
                name="location"
                type="text"
                autoComplete="address-level2"
                required
                aria-required="true"
                aria-invalid={errors.location ? true : undefined}
                aria-describedby={errors.location ? "subha-location-error" : undefined}
                placeholder="City or town (e.g. Chennai, Bangalore)"
                value={values.location}
                onChange={(event) => updateField("location", event.target.value)}
                className={`${INPUT_CLASS} pr-10 ${errors.location ? "border-[#C8321D]" : ""}`}
              />
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#D9A94F]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
            </div>
            {errors.location ? (
              <p id="subha-location-error" className="mt-1.5 text-xs text-[#C8321D]">
                {errors.location}
              </p>
            ) : null}
          </div>

          <div className="mt-8 flex flex-col items-start gap-4">
            <button
              type="submit"
              disabled={submission.status === "loading"}
              className="inline-flex h-[50px] min-w-[240px] items-center justify-center rounded-[4px] bg-[#C8321D] px-8 text-[13px] font-bold uppercase tracking-[0.16em] text-white shadow-[0_10px_20px_-12px_rgba(200,50,29,0.85)] transition-colors duration-200 hover:bg-[#A82614] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8321D] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submission.status === "loading" ? "Finding…" : "Find Subha Muhūrta"}
            </button>

            {submission.status !== "idle" ? (
              <p
                role={submission.status === "error" ? "alert" : "status"}
                className={`max-w-[720px] text-[12px] leading-6 sm:text-[13px] ${
                  submission.status === "error" ? "text-[#C8321D]" : "text-[#6B5A4E]"
                }`}
              >
                {submission.message}
              </p>
            ) : null}

            <p className="text-[12px] leading-6 text-[#6B5A4E] sm:text-[13px]">
              Don&apos;t know your birth star or moon sign?{" "}
              <Link
                href="/tools/nakshatra/"
                className="font-semibold text-[#C8321D] underline decoration-[#D9A94F] underline-offset-4 transition-colors hover:text-[#A82614] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]"
              >
                Find your Nakṣatra &amp; Rāśi here →
              </Link>
            </p>
          </div>

          <p className="sr-only">Selected time frame: {selectedFrame.description}</p>
        </section>
      </form>
    </div>
  );
}
