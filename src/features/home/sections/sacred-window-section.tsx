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
import { LotusIcon } from "@/shared/components/lotus-divider";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

// Luminous Jyotisha wash: saturated golden yellow with a soft saffron halo and no dark corners.
const JYOTISHA_BACKGROUND_IMAGE = [
  "radial-gradient(ellipse 52% 70% at 50% 42%, rgba(255,233,120,0.55) 0%, rgba(255,233,120,0) 70%)",
  "radial-gradient(ellipse 82% 110% at 50% 46%, #FFD83D 0%, #FFD83D 26%, #FFC62B 58%, #FFB51B 82%, #FFB51B 100%)",
].join(", ");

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
  if (tone === "auspicious") return "text-[#356B4A]";
  if (tone === "inauspicious") return "text-[#8B2E1D]";
  return "text-[#302316]";
};

function SacredLotusCorner({ className }: { className?: string }) {
  return (
    <span
      data-sacred-corner
      aria-hidden="true"
      className={`pointer-events-none absolute -z-10 flex size-3 items-center justify-center opacity-45 sm:size-5 lg:size-[26px] ${className ?? ""}`}
    >
      <LotusIcon size={24} className="size-full" />
    </span>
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
      className="relative isolate mx-auto w-full max-w-[1106px] overflow-hidden rounded-2xl border border-[#A56B12]/50 p-5 shadow-[0_12px_30px_-24px_rgba(217,107,11,0.45)] sm:p-7 lg:p-8"
      style={{
        fontFamily: SERIF_FONT,
        backgroundColor: "#FFD83D",
        backgroundImage: JYOTISHA_BACKGROUND_IMAGE,
      }}
    >
      <SacredLotusCorner className="left-[9px] top-[9px] rotate-[135deg] sm:left-2.5 sm:top-2.5 lg:left-3 lg:top-3" />
      <SacredLotusCorner className="right-[9px] top-[9px] rotate-[225deg] sm:right-2.5 sm:top-2.5 lg:right-3 lg:top-3" />
      <SacredLotusCorner className="bottom-[9px] right-[9px] -rotate-45 sm:bottom-2.5 sm:right-2.5 lg:bottom-3 lg:right-3" />
      <SacredLotusCorner className="bottom-[9px] left-[9px] rotate-45 sm:bottom-2.5 sm:left-2.5 lg:bottom-3 lg:left-3" />

      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
        <h2
          id="sacred-window-heading"
          className="text-base font-bold uppercase tracking-[0.09em] text-[#7A2418] sm:text-lg"
        >
          TODAY&apos;S SACRED WINDOW
        </h2>
        <p className="text-sm text-[#302316] sm:text-right">{PANCHANGA_DATE_LABEL}</p>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-[#8A4A08]/35 pb-5 text-sm lg:gap-x-8">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-2 md:flex-nowrap">
          <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-[#302316] md:flex-nowrap md:whitespace-nowrap">
            <MapPin
              className="mr-0.5 size-4 shrink-0 text-[#8B2E1D]"
              aria-hidden="true"
            />
            <span>
              {place.city}, {place.country}
            </span>
            <span aria-hidden="true" className="text-[#8A4A08]">
              ·
            </span>
            <span className="text-[#302316]">{timeZone}</span>
            {utcOffsetLabel ? (
              <>
                <span aria-hidden="true" className="text-[#8A4A08]">
                  ·
                </span>
                <span className="text-[#302316]">{utcOffsetLabel}</span>
              </>
            ) : null}
          </div>

          <div ref={locationEditorRef} className="relative shrink-0">
            <button
              type="button"
              aria-expanded={locationEditorOpen}
              aria-controls="sacred-window-place-editor"
              onClick={() => setLocationEditorOpen((open) => !open)}
              className="rounded-sm border border-[#7A2418]/50 px-3 py-1 text-[13px] font-semibold text-[#7A2418] transition-colors hover:bg-[#7A2418]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A2418]"
            >
                Change location
              </button>

              {locationEditorOpen ? (
                <div
                  id="sacred-window-place-editor"
                  role="dialog"
                  aria-label="Choose location"
                  className="absolute left-0 top-full z-30 mt-2 w-[290px] max-w-[calc(100vw-40px)] rounded-[5px] border border-[#8A4A08]/55 bg-[#FFE94A] p-3 shadow-[0_18px_40px_-22px_rgba(48,35,30,0.45)]"
                >
                  <label
                    htmlFor="sacred-window-place-country"
                    className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#302316]"
                  >
                    Country
                  </label>
                  <select
                    id="sacred-window-place-country"
                    value={place.country}
                    onChange={(event) => handleCountryChange(event.target.value)}
                    className="mt-1 h-9 w-full rounded-[4px] border border-[#8A4A08]/55 bg-[#FFE94A] px-2 text-[13px] text-[#302316] outline-none focus-visible:border-[#7A2418]"
                  >
                    {LOCATIONS.map((country) => (
                      <option key={country.name} value={country.name}>
                        {country.name}
                      </option>
                    ))}
                  </select>

                  <label
                    htmlFor="sacred-window-place-state"
                    className="mt-2 block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#302316]"
                  >
                    State
                  </label>
                  <select
                    id="sacred-window-place-state"
                    value={place.state}
                    onChange={(event) => handleStateChange(event.target.value)}
                    className="mt-1 h-9 w-full rounded-[4px] border border-[#8A4A08]/55 bg-[#FFE94A] px-2 text-[13px] text-[#302316] outline-none focus-visible:border-[#7A2418]"
                  >
                    {states.map((state) => (
                      <option key={state.name} value={state.name}>
                        {state.name}
                      </option>
                    ))}
                  </select>

                  <label
                    htmlFor="sacred-window-place-city"
                    className="mt-2 block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#302316]"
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
                    className="mt-1 h-9 w-full rounded-[4px] border border-[#8A4A08]/55 bg-[#FFE94A] px-2 text-[13px] text-[#302316] outline-none focus-visible:border-[#7A2418]"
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
                    className="mt-3 w-full rounded-[4px] bg-[#7A2418] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#5F1B10]"
                  >
                    Apply
                  </button>
                </div>
              ) : null}
            </div>
          </div>

        <div className="flex mr-47 mt-6 min-w-0 flex-col gap-1.5 sm:ml-auto sm:items-end">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 sm:flex-nowrap">
            <label
              htmlFor="daylight-saving"
              className="shrink-0 text-sm text-[#302316]"
            >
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
                className="flex h-9 w-full max-w-full items-center justify-between gap-2 rounded-[4px] border border-[#7A2418]/55 bg-[#FFE94A] px-3 py-1.5 text-sm text-[#302316] outline-none transition-colors hover:border-[#7A2418] focus-visible:border-[#7A2418] focus-visible:ring-2 focus-visible:ring-[#7A2418]/20 sm:w-[270px]"
                style={{ fontFamily: SERIF_FONT, colorScheme: "light" }}
              >
                <SelectPrimitive.Value />
                <SelectPrimitive.Icon>
                  <ChevronDown
                    className="size-4 shrink-0 text-[#7A2418]"
                    aria-hidden="true"
                  />
                </SelectPrimitive.Icon>
              </SelectPrimitive.Trigger>
              <SelectPrimitive.Portal>
                <SelectPrimitive.Positioner sideOffset={6} className="z-50">
                  <SelectPrimitive.Popup
                    className="w-[var(--anchor-width)] min-w-0 rounded-[4px] border border-[#8A4A08]/55 bg-[#FFE94A] p-1 shadow-[0_18px_40px_-22px_rgba(48,35,30,0.45)] sm:min-w-[270px]"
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
                                ? "bg-[#7A2418] text-white"
                                : "text-[#302316] data-[highlighted]:bg-[#FFD83D] data-[highlighted]:text-[#7A2418]"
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
          </div>
          <p className="w-full text-right text-xs leading-5 text-[#302316] sm:max-w-[270px]">
            {daylightExplanation}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-7 md:grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)] md:gap-x-7 lg:gap-x-10">
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[#8B2E1D] sm:text-sm">
            PAÑCĀṄGA
          </h3>
          <dl>
            {PANCHANGA_ROWS.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-[64px_1fr] items-baseline gap-x-3 py-2 sm:grid-cols-[88px_1fr]"
              >
                <dt className="text-[13px] leading-6 text-[#8B2E1D] sm:text-sm">
                  {row.label}
                </dt>
                <dd className="text-[13px] leading-6 text-[#302316] sm:text-sm">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div
          data-sacred-divider
          aria-hidden="true"
          className="hidden h-full w-px justify-self-center bg-gradient-to-b from-transparent via-[#8A4A08]/35 to-transparent md:block"
        />

        <div className="border-t border-[#8A4A08]/30 pt-6 md:border-t-0 md:pt-0">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[#8B2E1D] sm:text-sm">
            TIMES OF THE DAY
          </h3>
          <dl>
            {TIME_ROWS.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-[minmax(0,1fr)_minmax(0,auto)] items-baseline gap-x-3 py-2 sm:gap-x-4"
              >
                <dt
                  className={`min-w-0 text-[13px] leading-6 sm:text-sm ${labelToneClass(row.tone)}`}
                >
                  {row.label}
                </dt>
                <dd className="min-w-0 break-words text-right text-[13px] leading-6 tabular-nums text-[#302316] sm:text-sm">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="mt-6 border-t border-[#8A4A08]/35 pt-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6 xl:gap-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] text-[#302316] sm:gap-x-4 sm:text-sm xl:gap-x-5">
            <span className="inline-flex items-center gap-2 sm:whitespace-nowrap">
              <Sunrise
                className="size-4 shrink-0 text-[#8A4A08]"
                aria-hidden="true"
              />
              Sunrise 06:10 AM
            </span>
            <span
              aria-hidden="true"
              className="hidden h-4 w-px bg-[#8A4A08]/30 xl:block"
            />
            <span className="inline-flex items-center gap-2 sm:whitespace-nowrap">
              <Sunset
                className="size-4 shrink-0 text-[#8A4A08]"
                aria-hidden="true"
              />
              Sunset 05:39 PM
            </span>
            <span
              aria-hidden="true"
              className="hidden h-4 w-px bg-[#8A4A08]/30 xl:block"
            />
            <span className="inline-flex items-center gap-2 sm:whitespace-nowrap">
              <Sun
                className="size-4 shrink-0 text-[#8A4A08]"
                aria-hidden="true"
              />
              Next sunrise 06:11 AM, 22 Nov
            </span>
          </div>
          <p className="text-[13px] text-[#7A2418] sm:text-sm lg:text-right">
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
