"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

const INPUT_CLASS =
  "h-[48px] w-full min-w-0 rounded-[4px] border border-[#D8D4D3] bg-white px-3 text-[13px] text-[#30231E] outline-none transition-colors placeholder:text-[#D7A29B] focus-visible:border-[#C8321D] focus-visible:ring-2 focus-visible:ring-[#C8321D]/20";

const POPUP_CLASS =
  "rounded-[5px] border border-[#E2DED9] border-t-2 border-t-[#C8321D] bg-white p-3 shadow-[0_18px_40px_-22px_rgba(48,35,30,0.55)]";

const NAV_BUTTON_CLASS =
  "inline-flex size-7 items-center justify-center rounded-[3px] text-[#5F5350] transition-colors hover:bg-[#F7E9E4] hover:text-[#C8321D] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D9A94F] disabled:pointer-events-none disabled:opacity-30";

const HEADING_BUTTON_CLASS =
  "rounded-[3px] px-2 py-1 text-[12px] font-semibold text-[#30231E] transition-colors hover:bg-[#F7E9E4] hover:text-[#C8321D] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D9A94F]";

const CELL_BASE_CLASS =
  "flex size-8 items-center justify-center rounded-[3px] text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D9A94F]";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const WEEKDAYS = [
  { label: "Su", name: "Sunday" },
  { label: "Mo", name: "Monday" },
  { label: "Tu", name: "Tuesday" },
  { label: "We", name: "Wednesday" },
  { label: "Th", name: "Thursday" },
  { label: "Fr", name: "Friday" },
  { label: "Sa", name: "Saturday" },
] as const;

const YEAR_PAGE_SIZE = 16;
const POPUP_WIDTH = 304;
const POPUP_ESTIMATED_HEIGHT = 372;

type CalendarView = "days" | "months" | "years";
type CalendarMonth = { year: number; month: number };
type PopupPosition = { top: number; left: number };

function pad(value: number, length = 2) {
  return String(value).padStart(length, "0");
}

function makeDate(year: number, month: number, day: number) {
  const date = new Date(0);
  date.setHours(0, 0, 0, 0);
  date.setFullYear(year, month, day);
  return date;
}

function todayDate() {
  const now = new Date();
  return makeDate(now.getFullYear(), now.getMonth(), now.getDate());
}

function toIsoDate(date: Date) {
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parseIsoDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = makeDate(year, month - 1, day);

  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  return parsed;
}

function parseTypedDate(value: string) {
  const trimmed = value.trim();
  let year = 0;
  let month = 0;
  let day = 0;

  const dayMonthYear = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(trimmed);
  if (dayMonthYear) {
    day = Number(dayMonthYear[1]);
    month = Number(dayMonthYear[2]);
    year = Number(dayMonthYear[3]);
  } else {
    const yearMonthDay = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(trimmed);
    if (!yearMonthDay) return null;

    year = Number(yearMonthDay[1]);
    month = Number(yearMonthDay[2]);
    day = Number(yearMonthDay[3]);
  }

  if (year < 1 || year > 9999) return null;

  const parsed = makeDate(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  return parsed;
}

function formatDisplayDate(iso: string) {
  const parsed = parseIsoDate(iso);
  if (!parsed) return "";
  return `${pad(parsed.getDate())}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getFullYear(), 4)}`;
}

function getDaysInMonth(year: number, month: number) {
  return makeDate(year, month + 1, 0).getDate();
}

function getYearPageStart(year: number) {
  return Math.floor(year / YEAR_PAGE_SIZE) * YEAR_PAGE_SIZE;
}

function isFutureDate(date: Date) {
  return toIsoDate(date) > toIsoDate(todayDate());
}

function isAfterToday(month: CalendarMonth) {
  const today = todayDate();
  return (
    month.year > today.getFullYear() ||
    (month.year === today.getFullYear() && month.month > today.getMonth())
  );
}

interface DatePickerFieldProps {
  id: string;
  personLabel: string;
  inputName: string;
  isoValue: string;
  invalid?: boolean;
  describedBy?: string;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onChange: (iso: string) => void;
  inputClassName?: string;
  iconClassName?: string;
  iconColorClassName?: string;
}

export function DatePickerField({
  id,
  personLabel,
  inputName,
  isoValue,
  invalid,
  describedBy,
  isOpen,
  onOpen,
  onClose,
  onChange,
  inputClassName,
  iconClassName,
  iconColorClassName,
}: DatePickerFieldProps) {
  const wrapperRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const popupRef = React.useRef<HTMLDivElement>(null);
  const focusedButtonRef = React.useRef<HTMLButtonElement>(null);

  const [position, setPosition] = React.useState<PopupPosition | null>(null);
  const [view, setView] = React.useState<CalendarView>("days");
  const [viewingMonth, setViewingMonth] = React.useState<CalendarMonth>({
    year: 2000,
    month: 0,
  });
  const [focusedIso, setFocusedIso] = React.useState("");
  const [todayState, setTodayState] = React.useState({
    year: 2000,
    month: 0,
    day: 1,
  });

  const resolvedInputClassName =
    inputClassName ?? `${INPUT_CLASS} pr-11 ${invalid ? "border-[#C8321D]" : ""}`;
  const resolvedIconClassName =
    iconClassName ??
    `absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-[3px] ${
      iconColorClassName ?? "text-[#7A6F6B]"
    } transition-colors hover:bg-[#F7E9E4] hover:text-[#C8321D] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D9A94F]`;

  const setDisplayValue = React.useCallback((iso: string) => {
    if (inputRef.current) inputRef.current.value = formatDisplayDate(iso);
  }, []);

  const computePosition = React.useCallback(() => {
    const rect = wrapperRef.current?.getBoundingClientRect();
    if (!rect) return null;

    const left = Math.max(
      8,
      Math.min(rect.left, window.innerWidth - POPUP_WIDTH - 8)
    );
    let top = rect.bottom + 6;

    if (top + POPUP_ESTIMATED_HEIGHT > window.innerHeight - 8) {
      top = Math.max(8, rect.top - POPUP_ESTIMATED_HEIGHT - 6);
    }

    return { top: Math.round(top), left: Math.round(left) };
  }, []);

  const openCalendar = React.useCallback(() => {
    const currentToday = todayDate();
    setTodayState({
      year: currentToday.getFullYear(),
      month: currentToday.getMonth(),
      day: currentToday.getDate(),
    });

    const parsed = parseIsoDate(isoValue) ?? currentToday;
    setViewingMonth({ year: parsed.getFullYear(), month: parsed.getMonth() });
    setFocusedIso(toIsoDate(parsed));
    setView("days");
    setPosition(computePosition());
    onOpen();
  }, [computePosition, isoValue, onOpen]);

  const commitTypedValue = React.useCallback(() => {
    const raw = inputRef.current?.value.trim() ?? "";

    if (!raw) {
      if (isoValue) {
        setDisplayValue("");
        onChange("");
      }
      return;
    }

    const parsed = parseTypedDate(raw);
    if (parsed && !isFutureDate(parsed)) {
      const iso = toIsoDate(parsed);
      setDisplayValue(iso);
      onChange(iso);
      return;
    }

    setDisplayValue(isoValue);
  }, [isoValue, onChange, setDisplayValue]);

  const selectDate = React.useCallback(
    (date: Date) => {
      if (isFutureDate(date)) return;
      const iso = toIsoDate(date);
      setDisplayValue(iso);
      onChange(iso);
      onClose();
      inputRef.current?.focus();
    },
    [onChange, onClose, setDisplayValue]
  );

  React.useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        wrapperRef.current?.contains(target) ||
        popupRef.current?.contains(target)
      ) {
        return;
      }
      onClose();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        inputRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  React.useEffect(() => {
    if (!isOpen) return;

    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const next = computePosition();
        if (next) setPosition(next);
      });
    };

    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, true);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule, true);
    };
  }, [computePosition, isOpen]);

  React.useEffect(() => {
    if (!isOpen || view !== "days") return;

    const frame = window.requestAnimationFrame(() => {
      const selector = focusedIso
        ? `[data-date="${focusedIso}"]`
        : '[data-date-today="true"]';
      const button = popupRef.current?.querySelector<HTMLButtonElement>(selector);
      if (button) focusedButtonRef.current = button;
      button?.focus();
    });

    return () => window.cancelAnimationFrame(frame);
  }, [focusedIso, isOpen, view]);

  const shiftMonth = (delta: number) => {
    const base = makeDate(viewingMonth.year, viewingMonth.month, 1);
    const next = new Date(base.getTime());
    next.setMonth(next.getMonth() + delta);

    if (isAfterToday({ year: next.getFullYear(), month: next.getMonth() })) {
      return;
    }

    setViewingMonth({ year: next.getFullYear(), month: next.getMonth() });

    const parsedFocus = parseIsoDate(focusedIso);
    const preferredDay = parsedFocus?.getDate() ?? 1;
    const maxDay = getDaysInMonth(next.getFullYear(), next.getMonth());
    const candidate = makeDate(
      next.getFullYear(),
      next.getMonth(),
      Math.min(preferredDay, maxDay)
    );
    setFocusedIso(toIsoDate(isFutureDate(candidate) ? todayDate() : candidate));
  };

  const shiftYear = (delta: number) => {
    const nextYear = viewingMonth.year + delta;
    if (nextYear > todayDate().getFullYear()) return;

    setViewingMonth((current) => ({ ...current, year: nextYear }));
    setFocusedIso(toIsoDate(makeDate(nextYear, viewingMonth.month, 1)));
  };

  const shiftYearPage = (delta: number) => {
    const nextYear = viewingMonth.year + delta * YEAR_PAGE_SIZE;
    if (nextYear > todayDate().getFullYear()) return;

    setViewingMonth((current) => ({ ...current, year: nextYear }));
  };

  const moveFocus = (days: number) => {
    const current = parseIsoDate(focusedIso) ?? todayDate();
    const next = new Date(current.getTime());
    next.setDate(next.getDate() + days);
    if (isFutureDate(next)) return;

    setViewingMonth({ year: next.getFullYear(), month: next.getMonth() });
    setFocusedIso(toIsoDate(next));
  };

  const handlePopupKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") return;

    if (view === "days") {
      switch (event.key) {
        case "ArrowLeft":
          event.preventDefault();
          moveFocus(-1);
          break;
        case "ArrowRight":
          event.preventDefault();
          moveFocus(1);
          break;
        case "ArrowUp":
          event.preventDefault();
          moveFocus(-7);
          break;
        case "ArrowDown":
          event.preventDefault();
          moveFocus(7);
          break;
        case "PageUp":
          event.preventDefault();
          shiftMonth(-1);
          break;
        case "PageDown":
          event.preventDefault();
          shiftMonth(1);
          break;
        case "Home": {
          event.preventDefault();
          const current = parseIsoDate(focusedIso) ?? todayDate();
          const target = makeDate(
            current.getFullYear(),
            current.getMonth(),
            current.getDate() - current.getDay()
          );
          if (!isFutureDate(target)) setFocusedIso(toIsoDate(target));
          break;
        }
        case "End": {
          event.preventDefault();
          const current = parseIsoDate(focusedIso) ?? todayDate();
          const target = makeDate(
            current.getFullYear(),
            current.getMonth(),
            current.getDate() + (6 - current.getDay())
          );
          if (!isFutureDate(target)) setFocusedIso(toIsoDate(target));
          break;
        }
        default:
          break;
      }
    }
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commitTypedValue();
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      openCalendar();
    }
  };

  const todayIso = toIsoDate(
    makeDate(todayState.year, todayState.month, todayState.day)
  );
  const selectedIso = isoValue;
  const firstWeekday = makeDate(viewingMonth.year, viewingMonth.month, 1).getDay();
  const daysInMonth = getDaysInMonth(viewingMonth.year, viewingMonth.month);
  const nextMonthDate = makeDate(viewingMonth.year, viewingMonth.month + 1, 1);
  const canGoNextMonth = !(
    nextMonthDate.getFullYear() > todayState.year ||
    (nextMonthDate.getFullYear() === todayState.year &&
      nextMonthDate.getMonth() > todayState.month)
  );
  const canGoNextYear = viewingMonth.year < todayState.year;
  const canGoNextYearPage =
    getYearPageStart(viewingMonth.year) + YEAR_PAGE_SIZE <= todayState.year;

  const renderPopup = () => {
    if (!isOpen || !position) return null;

    return createPortal(
      <div
        ref={popupRef}
        id={`${id}-calendar`}
        role="dialog"
        aria-label={`Choose ${personLabel} date of birth`}
        aria-modal="false"
        onKeyDown={handlePopupKeyDown}
        className={`${POPUP_CLASS} fixed z-[1000]`}
        style={{
          top: position.top,
          left: position.left,
          width: POPUP_WIDTH,
          fontFamily: "Georgia, 'Times New Roman', serif",
        }}
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <button
            type="button"
            aria-label={
              view === "years"
                ? "Previous years"
                : view === "months"
                  ? "Previous year"
                  : "Previous month"
            }
            className={NAV_BUTTON_CLASS}
            onClick={() => {
              if (view === "years") shiftYearPage(-1);
              else if (view === "months") shiftYear(-1);
              else shiftMonth(-1);
            }}
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-1.5">
            {view === "years" ? (
              <span className="text-[12px] font-semibold text-[#30231E]">
                {getYearPageStart(viewingMonth.year)}–
                {getYearPageStart(viewingMonth.year) + YEAR_PAGE_SIZE - 1}
              </span>
            ) : (
              <>
                <button
                  type="button"
                  aria-label="Select month"
                  className={HEADING_BUTTON_CLASS}
                  onClick={() => setView("months")}
                >
                  {MONTH_NAMES[viewingMonth.month]}
                </button>
                <span className="text-[#D8D4D3]">/</span>
                <button
                  type="button"
                  aria-label="Select year"
                  className={HEADING_BUTTON_CLASS}
                  onClick={() => setView("years")}
                >
                  {viewingMonth.year}
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label={
              view === "years" ? "Next years" : view === "months" ? "Next year" : "Next month"
            }
            className={NAV_BUTTON_CLASS}
            disabled={
              view === "years"
                ? !canGoNextYearPage
                : view === "months"
                  ? !canGoNextYear
                  : !canGoNextMonth
            }
            onClick={() => {
              if (view === "years") shiftYearPage(1);
              else if (view === "months") shiftYear(1);
              else shiftMonth(1);
            }}
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>

        {view === "days" ? (
          <div>
            <div className="grid grid-cols-7 border-b border-[#EBE6E1] pb-1.5">
              {WEEKDAYS.map((weekday) => (
                <span
                  key={weekday.name}
                  aria-label={weekday.name}
                  className="text-center text-[9px] font-semibold uppercase tracking-[0.08em] text-[#7A6F6B]"
                >
                  {weekday.label}
                </span>
              ))}
            </div>

            <div className="mt-1.5 grid grid-cols-7 gap-y-0.5">
              {Array.from({ length: firstWeekday }, (_, index) => (
                <span key={`blank-${index}`} aria-hidden="true" />
              ))}

              {Array.from({ length: daysInMonth }, (_, index) => {
                const day = index + 1;
                const date = makeDate(viewingMonth.year, viewingMonth.month, day);
                const iso = toIsoDate(date);
                const disabled = iso > todayIso;
                const selected = iso === selectedIso;
                const isToday = iso === todayIso;

                return (
                  <button
                    key={iso}
                    ref={iso === focusedIso ? focusedButtonRef : undefined}
                    type="button"
                    data-date={iso}
                    data-date-today={isToday ? "true" : undefined}
                    tabIndex={iso === focusedIso ? 0 : -1}
                    disabled={disabled}
                    aria-label={date.toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                    aria-pressed={selected}
                    onClick={() => selectDate(date)}
                    className={`${CELL_BASE_CLASS} ${
                      selected
                        ? "bg-[#C8321D] font-semibold text-white"
                        : "text-[#30231E] hover:bg-[#F7E9E4] hover:text-[#C8321D]"
                    } ${isToday && !selected ? "border border-[#D9A94F]" : ""} ${
                      disabled ? "pointer-events-none text-[#C9C2BD]" : ""
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {view === "months" ? (
          <div className="grid grid-cols-3 gap-1.5">
            {MONTH_NAMES.map((month, index) => {
              const disabled =
                viewingMonth.year === todayState.year && index > todayState.month;

              return (
                <button
                  key={month}
                  type="button"
                  data-month={index}
                  disabled={disabled}
                  onClick={() => {
                    const maxDay = getDaysInMonth(viewingMonth.year, index);
                    const preferredDay = parseIsoDate(focusedIso)?.getDate() ?? 1;
                    let next = makeDate(
                      viewingMonth.year,
                      index,
                      Math.min(preferredDay, maxDay)
                    );
                    if (isFutureDate(next)) next = todayDate();

                    setViewingMonth({
                      year: next.getFullYear(),
                      month: next.getMonth(),
                    });
                    setFocusedIso(toIsoDate(next));
                    setView("days");
                  }}
                  className={`${CELL_BASE_CLASS} w-full justify-center py-2 text-[10px] font-semibold uppercase tracking-[0.06em] ${
                    index === viewingMonth.month
                      ? "bg-[#C8321D] text-white"
                      : "text-[#30231E] hover:bg-[#F7E9E4] hover:text-[#C8321D]"
                  } ${disabled ? "pointer-events-none text-[#C9C2BD]" : ""}`}
                >
                  {month}
                </button>
              );
            })}
          </div>
        ) : null}

        {view === "years" ? (
          <div className="grid grid-cols-4 gap-1.5">
            {Array.from(
              { length: YEAR_PAGE_SIZE },
              (_, index) => getYearPageStart(viewingMonth.year) + index
            ).map((year) => {
              const disabled = year > todayState.year || year < 1;

              return (
                <button
                  key={year}
                  type="button"
                  data-year={year}
                  disabled={disabled}
                  onClick={() => {
                    setViewingMonth((current) => ({ ...current, year }));
                    setFocusedIso(toIsoDate(makeDate(year, currentMonthForFocus(), 1)));
                    setView("months");
                  }}
                  className={`${CELL_BASE_CLASS} w-full justify-center py-2 tabular-nums ${
                    year === viewingMonth.year
                      ? "bg-[#C8321D] text-white"
                      : "text-[#30231E] hover:bg-[#F7E9E4] hover:text-[#C8321D]"
                  } ${disabled ? "pointer-events-none text-[#C9C2BD]" : ""}`}
                >
                  {year}
                </button>
              );
            })}
          </div>
        ) : null}

        <div className="mt-2 flex items-center justify-between border-t border-[#EBE6E1] pt-2">
          <span className="text-[10px] text-[#7A6F6B]">dd-mm-yyyy</span>
          <button
            type="button"
            onClick={() => selectDate(todayDate())}
            className="rounded-[3px] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#C8321D] transition-colors hover:bg-[#F7E9E4] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D9A94F]"
          >
            Today
          </button>
        </div>
      </div>,
      document.body
    );
  };

  function currentMonthForFocus() {
    return parseIsoDate(focusedIso)?.getMonth() ?? viewingMonth.month;
  }

  return (
    <>
      <div ref={wrapperRef} className="relative mt-2">
        <input
          ref={inputRef}
          id={id}
          name={inputName}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          required
          aria-required="true"
          aria-haspopup="dialog"
          aria-invalid={invalid ? true : undefined}
          aria-describedby={describedBy}
          aria-label={`${personLabel} date of birth in dd-mm-yyyy format`}
          placeholder="dd-mm-yyyy"
          defaultValue={formatDisplayDate(isoValue)}
          onClick={openCalendar}
          onBlur={commitTypedValue}
          onKeyDown={handleInputKeyDown}
          className={resolvedInputClassName}
        />

        <button
          type="button"
          aria-label={`Open calendar for ${personLabel} date of birth`}
          aria-expanded={isOpen}
          aria-controls={isOpen ? `${id}-calendar` : undefined}
          onClick={(event) => {
            event.stopPropagation();
            openCalendar();
          }}
          className={resolvedIconClassName}
        >
          <CalendarDays className="size-[17px]" aria-hidden="true" />
        </button>
      </div>

      <input type="hidden" name={`${inputName}Iso`} value={isoValue} />
      {renderPopup()}
    </>
  );
}
