"use client";

import * as React from "react";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import {
  ChevronDown,
  Flame,
  MapPin,
  Sun,
  Sunrise,
  Sunset,
} from "lucide-react";
import {
  getCities,
  getStates,
  LOCATIONS,
} from "@/features/birth-chart/data/locations";
import {
  getTimeZoneForPlace,
  getUtcOffsetLabelForMode,
  usesDaylightSaving,
  type DaylightSavingMode,
  type SelectedPlace,
} from "@/features/gocara/lib/guru-peyarchi-location";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

const DEFAULT_PLACE: SelectedPlace = (() => {
  const country = LOCATIONS[0]?.name ?? "";
  const state = getStates(country)[0]?.name ?? "";
  return { country, state, city: getCities(country, state)[0] ?? "" };
})();

const DAYLIGHT_SAVING_OPTIONS: ReadonlyArray<{
  value: DaylightSavingMode;
  label: string;
}> = [
  { value: "auto", label: "Auto (follow local clock rules)" },
  { value: "on", label: "On (clocks 1 hour ahead)" },
  { value: "off", label: "Off (standard time)" },
];

// Static panchanga snapshot for 21 November 2026, Chennai.
// Replace these values with a live panchanga source when the API is available.
const PANCHANGA_DATE_LABEL = new Intl.DateTimeFormat("en-IN", {
  weekday: "long",
  day: "numeric",
  month: "short",
  year: "numeric",
}).format(new Date(2026, 10, 21));

const PANCHANGA_ROWS = [
  { label: "Vāra", value: "Saturday (Śanivāra)" },
  {
    label: "Tithi",
    value:
      "Śukla Ekādaśī until 06:31 AM, Śukla Dvādaśī until 04:56 AM, 22 Nov (early tomorrow, before sunrise), then Śukla Trayodaśī",
  },
  {
    label: "Nakṣatra",
    value:
      "Uttara Bhādrapadā until 06:50 AM, Revatī until 05:54 AM, 22 Nov (early tomorrow, before sunrise), then Aśvinī",
  },
  {
    label: "Yoga",
    value:
      "Siddhi until 02:31 AM, 22 Nov (early tomorrow, before sunrise), then Vyatīpāta",
  },
  {
    label: "Karaṇa",
    value:
      "Viṣṭi until 06:31 AM, Bava until 05:49 PM, Bālava until 04:56 AM, 22 Nov (early tomorrow, before sunrise), then Kaulava",
  },
];

type TimeTone = "auspicious" | "inauspicious" | "neutral";

const TIME_ROWS: { label: string; value: string; tone: TimeTone }[] = [
  {
    label: "Auspicious time (Amṛta Yoga)",
    value: "None today",
    tone: "auspicious",
  },
  {
    label: "Inauspicious time (Prabalāriṣṭa / Maraṇa Yoga)",
    value: "06:10 AM to 06:50 AM",
    tone: "inauspicious",
  },
  {
    label: "Abhijit Muhūrta",
    value: "11:32 AM to 12:18 PM",
    tone: "auspicious",
  },
  {
    label: "Rāhu Kāla",
    value: "09:02 AM to 10:29 AM",
    tone: "inauspicious",
  },
  {
    label: "Yamagaṇḍa Kāla",
    value: "01:21 PM to 02:47 PM",
    tone: "inauspicious",
  },
  {
    label: "Gulika Kāla",
    value: "06:10 AM to 07:36 AM",
    tone: "inauspicious",
  },
  {
    label: "Dur Muhūrta",
    value: "06:10 AM to 06:56 AM, 06:56 AM to 07:42 AM",
    tone: "inauspicious",
  },
  {
    label: "Varjya Kāla",
    value: "06:22 PM to 07:55 PM",
    tone: "neutral",
  },
];

const labelToneClass = (tone: TimeTone) => {
  if (tone === "auspicious") return "text-[#2F6B4F]";
  if (tone === "inauspicious") return "text-[#C8321D]";
  return "text-[#30231E]";
};

function SacredSparkle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2.5c.45 5.15 2.85 7.55 8 8-5.15.45-7.55 2.85-8 8-.45-5.15-2.85-7.55-8-8 5.15-.45 7.55-2.85 8-8Z" />
    </svg>
  );
}

export function SacredWindowSection() {
  const [place, setPlace] = React.useState<SelectedPlace>(DEFAULT_PLACE);
  const [locationEditorOpen, setLocationEditorOpen] = React.useState(false);
  const [daylightMode, setDaylightMode] =
    React.useState<DaylightSavingMode>("auto");
  const [currentDate, setCurrentDate] = React.useState<Date | null>(null);
  const locationEditorRef = React.useRef<HTMLDivElement>(null);

  const states = React.useMemo(() => getStates(place.country), [place.country]);
  const cities = React.useMemo(
    () => getCities(place.country, place.state),
    [place.country, place.state]
  );

  const timeZone = getTimeZoneForPlace(place);
  const utcOffsetLabel = currentDate
    ? getUtcOffsetLabelForMode(timeZone, currentDate, daylightMode)
    : "";
  const observesDaylightSaving = currentDate
    ? usesDaylightSaving(timeZone, currentDate)
    : null;
  const daylightExplanation =
    daylightMode === "on"
      ? "Clocks are 1 hour ahead of standard time."
      : daylightMode === "off"
        ? "Standard time is in effect."
        : observesDaylightSaving === null
          ? ""
          : observesDaylightSaving
            ? "This place uses daylight saving."
            : "This place does not use daylight saving.";

  // Read the clock after hydration so the statically generated shell stays stable.
  React.useEffect(() => {
    const frame = window.requestAnimationFrame(() => setCurrentDate(new Date()));
    return () => window.cancelAnimationFrame(frame);
  }, [timeZone]);

  React.useEffect(() => {
    if (!locationEditorOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!locationEditorRef.current?.contains(event.target as Node)) {
        setLocationEditorOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLocationEditorOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [locationEditorOpen]);

  const handleCountryChange = (country: string) => {
    const nextStates = getStates(country);
    const state = nextStates[0]?.name ?? "";
    setPlace({ country, state, city: getCities(country, state)[0] ?? "" });
  };

  const handleStateChange = (state: string) => {
    setPlace((current) => ({
      ...current,
      state,
      city: getCities(current.country, state)[0] ?? "",
    }));
  };

  return (
    <section
      aria-labelledby="sacred-window-heading"
      className="mx-auto w-full max-w-[1106px] rounded-xl border border-[#E8A79A] bg-gradient-to-br from-[#F7FBF4] to-[#EAF5E7] p-4 shadow-[0_10px_30px_-18px_rgba(48,35,30,0.35)] sm:p-6"
      style={{ fontFamily: SERIF_FONT }}
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex items-center gap-2 text-[#C8321D]">
          <SacredSparkle className="size-4 shrink-0" />
          <h2
            id="sacred-window-heading"
            className="text-base font-bold uppercase tracking-[0.08em] sm:text-lg"
          >
            TODAY&apos;S SACRED WINDOW
          </h2>
        </div>
        <p className="text-sm text-[#30231E]">{PANCHANGA_DATE_LABEL}</p>
      </div>

      <div className="mt-3 flex flex-col gap-3 border-b border-[#E8A79A]/70 pb-3 text-sm lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-4 lg:gap-y-2">
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[#30231E]">
          <MapPin
            className="mr-0.5 size-4 shrink-0 text-[#C8321D]"
            aria-hidden="true"
          />
          <span>
            {place.city}, {place.country}
          </span>
          <span aria-hidden="true" className="text-[#A8968A]">
            ·
          </span>
          <span className="text-[#6B5A4E]">{timeZone}</span>
          {utcOffsetLabel ? (
            <>
              <span aria-hidden="true" className="text-[#A8968A]">
                ·
              </span>
              <span className="text-[#6B5A4E]">{utcOffsetLabel}</span>
            </>
          ) : null}
        </div>

        <div ref={locationEditorRef} className="relative self-start lg:self-auto">
          <button
            type="button"
            aria-expanded={locationEditorOpen}
            aria-controls="sacred-window-place-editor"
            onClick={() => setLocationEditorOpen((open) => !open)}
            className="self-start rounded-sm border border-[#C8321D]/50 px-3 py-1 text-[13px] font-semibold text-[#C8321D] transition-colors hover:bg-[#C8321D]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8321D] lg:self-auto"
          >
            Change location
          </button>

          {locationEditorOpen ? (
            <div
              id="sacred-window-place-editor"
              role="dialog"
              aria-label="Choose location"
              className="absolute left-0 top-full z-30 mt-2 w-[290px] max-w-[calc(100vw-40px)] rounded-[5px] border border-[#E2DED9] bg-white p-3 shadow-[0_18px_40px_-22px_rgba(48,35,30,0.45)]"
            >
              <label
                htmlFor="sacred-window-place-country"
                className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B5A4E]"
              >
                Country
              </label>
              <select
                id="sacred-window-place-country"
                value={place.country}
                onChange={(event) => handleCountryChange(event.target.value)}
                className="mt-1 h-9 w-full rounded-[4px] border border-[#D8D4D3] bg-white px-2 text-[13px] text-[#30231E] outline-none focus-visible:border-[#C8321D]"
              >
                {LOCATIONS.map((country) => (
                  <option key={country.name} value={country.name}>
                    {country.name}
                  </option>
                ))}
              </select>

              <label
                htmlFor="sacred-window-place-state"
                className="mt-2 block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B5A4E]"
              >
                State
              </label>
              <select
                id="sacred-window-place-state"
                value={place.state}
                onChange={(event) => handleStateChange(event.target.value)}
                className="mt-1 h-9 w-full rounded-[4px] border border-[#D8D4D3] bg-white px-2 text-[13px] text-[#30231E] outline-none focus-visible:border-[#C8321D]"
              >
                {states.map((state) => (
                  <option key={state.name} value={state.name}>
                    {state.name}
                  </option>
                ))}
              </select>

              <label
                htmlFor="sacred-window-place-city"
                className="mt-2 block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B5A4E]"
              >
                City
              </label>
              <select
                id="sacred-window-place-city"
                value={place.city}
                onChange={(event) =>
                  setPlace((current) => ({
                    ...current,
                    city: event.target.value,
                  }))
                }
                className="mt-1 h-9 w-full rounded-[4px] border border-[#D8D4D3] bg-white px-2 text-[13px] text-[#30231E] outline-none focus-visible:border-[#C8321D]"
              >
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setLocationEditorOpen(false)}
                className="mt-3 w-full rounded-[4px] bg-[#C8321D] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#A82614]"
              >
                Apply
              </button>
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
          <label htmlFor="daylight-saving" className="text-sm text-[#30231E]">
            Daylight saving:
          </label>
          <SelectPrimitive.Root
            items={DAYLIGHT_SAVING_OPTIONS}
            value={daylightMode}
            onValueChange={(value) =>
              setDaylightMode((value as DaylightSavingMode) ?? "auto")
            }
          >
            <SelectPrimitive.Trigger
              id="daylight-saving"
              aria-label="Daylight saving"
              className="flex h-9 w-[270px] max-w-full items-center justify-between gap-2 rounded-[4px] border border-[#C8321D]/70 bg-white px-3 py-1.5 text-sm text-[#30231E] outline-none transition-colors hover:border-[#C8321D] focus-visible:border-[#C8321D] focus-visible:ring-2 focus-visible:ring-[#C8321D]/25"
              style={{ fontFamily: SERIF_FONT, colorScheme: "light" }}
            >
              <SelectPrimitive.Value />
              <SelectPrimitive.Icon>
                <ChevronDown
                  className="size-4 shrink-0 text-[#C8321D]"
                  aria-hidden="true"
                />
              </SelectPrimitive.Icon>
            </SelectPrimitive.Trigger>
            <SelectPrimitive.Portal>
              <SelectPrimitive.Positioner sideOffset={6} className="z-50">
                <SelectPrimitive.Popup
                  className="w-[var(--anchor-width)] min-w-[270px] rounded-[4px] border border-[#E2DED9] bg-white p-1 shadow-[0_18px_40px_-22px_rgba(48,35,30,0.45)]"
                  style={{ fontFamily: SERIF_FONT, colorScheme: "light" }}
                >
                  <SelectPrimitive.List>
                    {DAYLIGHT_SAVING_OPTIONS.map((option) => {
                      const isSelected = option.value === daylightMode;
                      return (
                        <SelectPrimitive.Item
                          key={option.value}
                          value={option.value}
                          className={`flex cursor-default items-center rounded-[3px] px-3 py-2 text-sm outline-none select-none ${
                            isSelected
                              ? "bg-[#2563EB] text-white"
                              : "text-[#30231E] data-[highlighted]:bg-[#F7E9E4] data-[highlighted]:text-[#C8321D]"
                          }`}
                        >
                          <SelectPrimitive.ItemText>
                            {option.label}
                          </SelectPrimitive.ItemText>
                        </SelectPrimitive.Item>
                      );
                    })}
                  </SelectPrimitive.List>
                </SelectPrimitive.Popup>
              </SelectPrimitive.Positioner>
            </SelectPrimitive.Portal>
          </SelectPrimitive.Root>
          <p className="text-xs text-[#6B5A4E]">{daylightExplanation}</p>
        </div>
      </div>

      <div className="mt-4 grid gap-6 md:grid-cols-2 md:gap-10 lg:gap-14">
        <div>
          <h3 className="mb-2 text-sm font-bold uppercase tracking-[0.12em] text-[#8A3A2A]">
            PAÑCĀṄGA
          </h3>
          <dl>
            {PANCHANGA_ROWS.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-[64px_1fr] items-baseline gap-x-3 py-1.5 sm:grid-cols-[84px_1fr]"
              >
                <dt className="text-sm text-[#C8321D]">{row.label}</dt>
                <dd className="text-sm font-medium leading-5 text-[#30231E]">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <h3 className="mb-2 text-sm font-bold uppercase tracking-[0.12em] text-[#8A3A2A]">
            TIMES OF THE DAY
          </h3>
          <dl>
            {TIME_ROWS.map((row) => (
              <div
                key={row.label}
                className="flex flex-col gap-0.5 py-1.5 sm:grid sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-x-4"
              >
                <dt className={`text-sm leading-5 ${labelToneClass(row.tone)}`}>
                  {row.label}
                </dt>
                <dd className="text-sm font-medium leading-5 text-[#30231E] sm:text-right">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="mt-4 border-t border-dotted border-[#C8321D]/40 pt-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-[#30231E]">
            <span className="inline-flex items-center gap-1.5">
              <Sunrise className="size-4 text-[#C8321D]" aria-hidden="true" />
              Sunrise 06:10 AM
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sunset className="size-4 text-[#C8321D]" aria-hidden="true" />
              Sunset 05:39 PM
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sun className="size-4 text-[#C8321D]" aria-hidden="true" />
              Next sunrise 06:11 AM, 22 Nov
            </span>
          </div>
          <p className="text-sm text-[#C8321D]">
            May divine light guide your day · May Kālikā bless you!
          </p>
        </div>
      </div>
    </section>
  );
}

export function NitiShastraSection() {
  return (
    <section
      className="mx-auto w-full max-w-[1106px] rounded-2xl border border-[#CFE3D2] bg-[#F6FBF5] p-4 shadow-[0_10px_30px_-20px_rgba(48,35,30,0.28)] sm:p-5"
      style={{ fontFamily: SERIF_FONT }}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Flame className="size-3.5 shrink-0 text-[#C8321D]" aria-hidden="true" />
          <h2 className="text-sm font-bold uppercase tracking-[0.1em] text-[#C8321D] sm:text-base">
            NĪTI ŚĀSTRA · DAILY REFLECTION
          </h2>
          <span className="text-xs text-[#2F6B4F]">Adhyāya 2 · Śloka 3</span>
        </div>

        <button
          type="button"
          className="self-start rounded-full border border-[#2F6B4F]/40 px-3 py-1 text-xs font-semibold text-[#2F6B4F] transition-colors hover:bg-[#2F6B4F]/5 sm:self-auto"
        >
          Another Shloka
        </button>
      </div>

      <p className="mt-4 text-base font-medium leading-relaxed text-[#C8321D] sm:text-xl">
        आपदर्थे धनं रक्षेद् दारान् रक्षेद् धनैरपि। आत्मानं सततं रक्षेद् दारैरपि धनैरपि॥
      </p>

      <p className="mt-2 text-xs leading-relaxed text-[#30231E] sm:text-sm">
        Learning, charity, noble conduct, knowledge and humility — these qualities are especially praiseworthy in a person.
      </p>

      <div className="mt-4 border-t border-dotted border-[#C8321D]/30 pt-3 text-right">
        <p className="text-xs font-semibold text-[#C8321D] sm:text-sm">Śubham Bhavatu</p>
      </div>
    </section>
  );
}
