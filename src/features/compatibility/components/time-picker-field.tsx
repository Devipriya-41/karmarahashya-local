"use client";

import * as React from "react";
import { Clock } from "lucide-react";

const INPUT_CLASS =
  "h-[48px] w-full min-w-0 rounded-[4px] border border-[#D8D4D3] bg-white px-3 text-[13px] text-[#30231E] outline-none transition-colors placeholder:text-[#9F9995] focus-visible:border-[#C8321D] focus-visible:ring-2 focus-visible:ring-[#C8321D]/20";

const CLOCK_BUTTON_BASE_CLASS =
  "absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-[3px] transition-colors hover:bg-[#F7E9E4] hover:text-[#C8321D] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D9A94F]";

const DEFAULT_CLOCK_ICON_COLOR_CLASS = "text-[#7A6F6B]";

type TimeInputElement = HTMLInputElement & {
  showPicker?: () => void;
};

interface TimePickerFieldProps {
  id: string;
  personLabel: string;
  inputName: string;
  value: string;
  invalid?: boolean;
  describedBy?: string;
  onChange: (value: string) => void;
  inputClassName?: string;
  iconColorClassName?: string;
}

export function TimePickerField({
  id,
  personLabel,
  inputName,
  value,
  invalid,
  describedBy,
  onChange,
  inputClassName,
  iconColorClassName,
}: TimePickerFieldProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  const openPicker = React.useCallback(() => {
    const input = inputRef.current;
    if (!input) return;

    input.focus();

    try {
      (input as TimeInputElement).showPicker?.();
    } catch {
      // The input remains focusable and editable when a browser declines to
      // show its native picker from this interaction.
    }
  }, []);

  return (
    <div className="relative mt-2">
      <input
        ref={inputRef}
        id={id}
        name={inputName}
        type="time"
        required
        aria-required="true"
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
        aria-label={`${personLabel} time of birth`}
        placeholder="--:--"
        value={value}
        onClick={openPicker}
        onChange={(event) => onChange(event.target.value)}
        style={{ colorScheme: "light" }}
        className={`time-picker-input ${inputClassName ?? `${INPUT_CLASS} pr-11`} ${
          invalid ? "border-[#C8321D]" : ""
        }`}
      />

      <button
        type="button"
        aria-label={`Open time picker for ${personLabel} time of birth`}
        onClick={(event) => {
          event.stopPropagation();
          openPicker();
        }}
        className={`${CLOCK_BUTTON_BASE_CLASS} ${
          iconColorClassName ?? DEFAULT_CLOCK_ICON_COLOR_CLASS
        }`}
      >
        <Clock className="size-[17px]" aria-hidden="true" />
      </button>
    </div>
  );
}
