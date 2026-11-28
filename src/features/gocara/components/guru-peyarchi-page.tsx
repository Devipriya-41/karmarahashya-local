"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, MapPin } from "lucide-react";
import {
  getCities,
  getStates,
  LOCATIONS,
} from "@/features/birth-chart/data/locations";
import {
  GURU_PEYARCHI_INTRO,
  GURU_PEYARCHI_LATEST_MOVEMENT,
  GURU_PEYARCHI_LOCATION_NOTE,
  GURU_PEYARCHI_SIGNS,
  GURU_PEYARCHI_TRANSIT_TEXT,
  GURU_TRANSIT_EVENTS,
} from "@/features/gocara/data/guru-peyarchi-data";
import {
  getTimeZoneForPlace,
  getUtcOffsetLabel,
  usesDaylightSaving,
  type SelectedPlace,
} from "@/features/gocara/lib/guru-peyarchi-location";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

type OnThisPageSection = "what-is-guru-peyarchi" | "choose-your-candra-sign";

const SECTION_IDS: Record<OnThisPageSection, string> = {
  "what-is-guru-peyarchi": "what-is-guru-peyarchi",
  "choose-your-candra-sign": "choose-your-candra-sign",
};

const ON_THIS_PAGE_LINK_BASE =
  "rounded-[3px] py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]";

const ON_THIS_PAGE_LINK_ACTIVE =
  "bg-[#C8321D] text-white hover:bg-[#A82614]";

const ON_THIS_PAGE_LINK_INACTIVE =
  "bg-white text-[#7A3B2C] hover:text-[#C8321D]";

const ON_THIS_PAGE_STICKY_CLASS =
  "sticky top-[73px] z-40 md:top-[85px] lg:top-[93px]";

const SECTION_SCROLL_MARGIN_CLASS =
  "scroll-mt-[240px] min-[360px]:scroll-mt-[214px] min-[640px]:scroll-mt-[179px] md:scroll-mt-[152px] lg:scroll-mt-[160px]";

const ACTIVE_SECTION_OFFSET_TOLERANCE = 16;
const SECTION_ALIGNMENT_TOLERANCE_PX = 8;
const ACTIVE_SECTION_VIEWPORT_FRACTION = 0.5;
const MIN_PAGE_BOTTOM_PADDING = 80;

const INITIAL_PLACE: SelectedPlace = {
  country: "India",
  state: "Tamil Nadu",
  city: "Chennai",
};

function getSectionFromHash(): OnThisPageSection | null {
  if (typeof window === "undefined") return null;
  if (window.location.hash === "#what-is-guru-peyarchi") {
    return "what-is-guru-peyarchi";
  }
  if (window.location.hash === "#choose-your-candra-sign") {
    return "choose-your-candra-sign";
  }
  return null;
}

interface LayoutMetrics {
  scrollMarginTop: number;
  paddingBottom: number;
}

export function GuruPeyarchiPage() {
  const pageRef = React.useRef<HTMLElement>(null);
  const onThisPageNavRef = React.useRef<HTMLElement>(null);
  const [activeSection, setActiveSection] =
    React.useState<OnThisPageSection>("what-is-guru-peyarchi");
  const [layoutMetrics, setLayoutMetrics] =
    React.useState<LayoutMetrics | null>(null);
  const pendingScrollSectionRef = React.useRef<OnThisPageSection | null>(null);

  const [place, setPlace] = React.useState<SelectedPlace>(INITIAL_PLACE);
  const [locationEditorOpen, setLocationEditorOpen] = React.useState(false);
  const [currentDate, setCurrentDate] = React.useState<Date | null>(null);

  const states = React.useMemo(() => getStates(place.country), [place.country]);
  const cities = React.useMemo(
    () => getCities(place.country, place.state),
    [place.country, place.state]
  );

  const timeZone = getTimeZoneForPlace(place);
  const utcOffsetLabel = currentDate
    ? getUtcOffsetLabel(timeZone, currentDate)
    : "UTC+5:30";
  const daylightSaving = currentDate
    ? usesDaylightSaving(timeZone, currentDate)
    : false;

  React.useEffect(() => {
    const frame = window.requestAnimationFrame(() => setCurrentDate(new Date()));
    return () => window.cancelAnimationFrame(frame);
  }, [timeZone]);

  const measureLayout = React.useCallback(() => {
    const page = pageRef.current;
    const nav = onThisPageNavRef.current;
    const lastSection = document.getElementById(
      SECTION_IDS["choose-your-candra-sign"]
    );
    if (!page || !nav || !lastSection) return;

    const headerHeight =
      document.querySelector("header")?.getBoundingClientRect().height ?? 0;
    const stickyTop =
      Number.parseFloat(window.getComputedStyle(nav).top) || headerHeight;
    const scrollMarginTop =
      Math.max(headerHeight, stickyTop) +
      nav.getBoundingClientRect().height +
      ACTIVE_SECTION_OFFSET_TOLERANCE;

    const currentPadding =
      Number.parseFloat(window.getComputedStyle(page).paddingBottom) || 0;
    const sectionTop = lastSection.getBoundingClientRect().top + window.scrollY;
    const contentWithoutPadding =
      document.documentElement.scrollHeight - currentPadding;

    // Leave enough room below the final section so scroll-margin-top can align
    // it below the sticky nav instead of being clamped at the document bottom.
    const requiredPadding =
      window.innerHeight -
      scrollMarginTop -
      (contentWithoutPadding - sectionTop);

    setLayoutMetrics({
      scrollMarginTop,
      paddingBottom: Math.ceil(
        Math.max(MIN_PAGE_BOTTOM_PADDING, requiredPadding)
      ),
    });
  }, []);

  React.useEffect(() => {
    let frame = 0;

    const scheduleMeasurement = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        measureLayout();
      });
    };

    scheduleMeasurement();
    window.addEventListener("resize", scheduleMeasurement);

    return () => {
      window.removeEventListener("resize", scheduleMeasurement);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [measureLayout]);

  const getStickyOffset = React.useCallback(() => {
    const header = document.querySelector("header");
    const nav = onThisPageNavRef.current;
    const headerHeight = header?.getBoundingClientRect().height ?? 0;
    const stickyTop = nav
      ? Number.parseFloat(window.getComputedStyle(nav).top) || headerHeight
      : headerHeight;
    const navHeight = nav?.getBoundingClientRect().height ?? 0;

    return (
      Math.max(headerHeight, stickyTop) +
      navHeight +
      ACTIVE_SECTION_OFFSET_TOLERANCE
    );
  }, []);

  const getSectionScrollMargin = React.useCallback(
    (element: HTMLElement) => {
      return (
        Number.parseFloat(window.getComputedStyle(element).scrollMarginTop) ||
        getStickyOffset()
      );
    },
    [getStickyOffset]
  );

  const updateActiveSection = React.useCallback(() => {
    const signSection = document.getElementById(
      SECTION_IDS["choose-your-candra-sign"]
    );
    if (!signSection) return;

    const pendingSection = pendingScrollSectionRef.current;
    if (pendingSection) {
      const pendingElement = document.getElementById(SECTION_IDS[pendingSection]);
      if (pendingElement) {
        const pendingTop = pendingElement.getBoundingClientRect().top;
        if (
          Math.abs(pendingTop - getSectionScrollMargin(pendingElement)) <=
          SECTION_ALIGNMENT_TOLERANCE_PX
        ) {
          pendingScrollSectionRef.current = null;
          setActiveSection(pendingSection);
          return;
        }
      }

      // Keep the clicked section active while its smooth scroll is in progress.
      return;
    }

    const activationLine =
      getStickyOffset() + window.innerHeight * ACTIVE_SECTION_VIEWPORT_FRACTION;

    setActiveSection(
      signSection.getBoundingClientRect().top <= activationLine
        ? "choose-your-candra-sign"
        : "what-is-guru-peyarchi"
    );
  }, [getSectionScrollMargin, getStickyOffset]);

  const syncActiveSectionFromHash = React.useCallback(() => {
    const section = getSectionFromHash();
    if (section) {
      setActiveSection(section);
      return;
    }

    updateActiveSection();
  }, [updateActiveSection]);

  const scrollToSection = React.useCallback(
    (section: OnThisPageSection) => {
      const element = document.getElementById(SECTION_IDS[section]);
      if (!element) return;

      setActiveSection(section);

      const hash = `#${SECTION_IDS[section]}`;
      if (window.location.hash !== hash) {
        window.history.pushState(null, "", hash);
      }

      if (
        Math.abs(
          element.getBoundingClientRect().top - getSectionScrollMargin(element)
        ) <= SECTION_ALIGNMENT_TOLERANCE_PX
      ) {
        pendingScrollSectionRef.current = null;
        return;
      }

      pendingScrollSectionRef.current = section;
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [getSectionScrollMargin]
  );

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
      pendingScrollSectionRef.current = null;
      scheduleUpdate();
    };

    const handleManualScroll = () => {
      pendingScrollSectionRef.current = null;
    };

    initialSyncFrame = window.requestAnimationFrame(() => {
      syncActiveSectionFromHash();
    });
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("scrollend", handleScrollEnd);
    window.addEventListener("wheel", handleManualScroll, { passive: true });
    window.addEventListener("touchstart", handleManualScroll, { passive: true });
    window.addEventListener("keydown", handleManualScroll);
    window.addEventListener("hashchange", syncActiveSectionFromHash);
    window.addEventListener("popstate", syncActiveSectionFromHash);

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("scrollend", handleScrollEnd);
      window.removeEventListener("wheel", handleManualScroll);
      window.removeEventListener("touchstart", handleManualScroll);
      window.removeEventListener("keydown", handleManualScroll);
      window.removeEventListener("hashchange", syncActiveSectionFromHash);
      window.removeEventListener("popstate", syncActiveSectionFromHash);
      if (frame) window.cancelAnimationFrame(frame);
      if (initialSyncFrame) window.cancelAnimationFrame(initialSyncFrame);
    };
  }, [syncActiveSectionFromHash, updateActiveSection]);

  const handleCountryChange = (country: string) => {
    const nextStates = getStates(country);
    const state = nextStates[0]?.name ?? "";
    const citiesForState = getCities(country, state);

    setPlace({ country, state, city: citiesForState[0] ?? "" });
  };

  const handleStateChange = (state: string) => {
    const citiesForState = getCities(place.country, state);

    setPlace((current) => ({
      ...current,
      state,
      city: citiesForState[0] ?? "",
    }));
  };

  const introIsActive = activeSection === "what-is-guru-peyarchi";
  const signsAreActive = activeSection === "choose-your-candra-sign";

  return (
    <section
      ref={pageRef}
      className="w-full bg-[#FFFEFA] px-4 pb-20 pt-10 sm:px-6 sm:pt-14"
      style={{
        fontFamily: SERIF_FONT,
        paddingBottom: layoutMetrics?.paddingBottom,
      }}
    >
      <div className="mx-auto w-full max-w-[880px]">
        <h1 className="text-center text-[30px] font-bold leading-tight text-[#C8321D] sm:text-[38px] lg:text-[44px]">
          Guru Peyarchi 2026–27
        </h1>

        <div
          aria-hidden="true"
          className="mx-auto mt-5 flex items-center justify-center gap-3"
        >
          <span className="h-px w-12 bg-[#C8321D]/50" />
          <span className="size-1.5 rotate-45 border border-[#C8321D]" />
          <span className="h-px w-12 bg-[#C8321D]/50" />
        </div>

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
              href="#what-is-guru-peyarchi"
              aria-current={introIsActive ? "location" : undefined}
              onClick={(event) => {
                event.preventDefault();
                scrollToSection("what-is-guru-peyarchi");
              }}
              className={`${ON_THIS_PAGE_LINK_BASE} px-3 ${
                introIsActive
                  ? ON_THIS_PAGE_LINK_ACTIVE
                  : ON_THIS_PAGE_LINK_INACTIVE
              }`}
            >
              What is Guru Peyarchi?
            </a>
            <a
              href="#choose-your-candra-sign"
              aria-current={signsAreActive ? "location" : undefined}
              onClick={(event) => {
                event.preventDefault();
                scrollToSection("choose-your-candra-sign");
              }}
              className={`${ON_THIS_PAGE_LINK_BASE} px-1 ${
                signsAreActive
                  ? ON_THIS_PAGE_LINK_ACTIVE
                  : ON_THIS_PAGE_LINK_INACTIVE
              }`}
            >
              Choose your Candra sign
            </a>
          </div>
          <Link
            href="/#contact"
            className="rounded-[3px] border border-[#D8D4D3] bg-white px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#30231E] transition-colors hover:border-[#C8321D] hover:text-[#C8321D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]"
          >
            Contact
          </Link>
        </nav>

        <div className="mt-8 overflow-clip rounded-[6px] border border-[#E2DED9] border-t-2 border-t-[#C8321D] bg-white px-5 py-6 shadow-[0_18px_40px_-28px_rgba(48,35,30,0.45)] sm:px-8 sm:py-8">
          <section
            id="what-is-guru-peyarchi"
            aria-labelledby="guru-what-heading"
            className={SECTION_SCROLL_MARGIN_CLASS}
            style={
              layoutMetrics
                ? { scrollMarginTop: layoutMetrics.scrollMarginTop }
                : undefined
            }
          >
            <h2
              id="guru-what-heading"
              className="text-[18px] font-bold leading-tight tracking-[0.04em] text-[#30231E] sm:text-[20px]"
            >
              WHAT IS GURU PEYARCHI?
            </h2>
            <p className="mt-3 text-[14px] leading-7 text-[#5F5350] sm:text-[15px]">
              {GURU_PEYARCHI_INTRO}
            </p>

            <div className="mt-5 rounded-[6px] border border-[#E8A79A] bg-[#F4F9F1] px-4 py-4 shadow-[0_10px_30px_-20px_rgba(48,35,30,0.25)]">
              <div className="flex flex-col gap-3 border-b border-[#E8A79A]/70 pb-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] text-[#30231E]">
                  <MapPin
                    className="mr-0.5 size-4 shrink-0 text-[#C8321D]"
                    aria-hidden="true"
                  />
                  <span>
                    Times shown for {place.city}, {place.country} · {timeZone} ·{" "}
                    {utcOffsetLabel} now
                  </span>
                </div>

                <div className="relative flex items-center">
                  <button
                    type="button"
                    aria-expanded={locationEditorOpen}
                    aria-controls="guru-place-editor"
                    onClick={() => setLocationEditorOpen((open) => !open)}
                    className="self-start rounded-sm border border-[#C8321D]/50 px-3 py-1 text-[13px] font-semibold text-[#C8321D] transition-colors hover:bg-[#C8321D]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8321D] lg:self-auto"
                  >
                    Change place
                  </button>

                  {locationEditorOpen ? (
                    <div
                      id="guru-place-editor"
                      role="dialog"
                      aria-label="Choose place"
                      className="absolute right-0 top-full z-30 mt-2 w-[290px] max-w-[calc(100vw-40px)] rounded-[6px] border border-[#E2DED9] bg-white p-3 shadow-[0_18px_40px_-22px_rgba(48,35,30,0.45)]"
                    >
                      <label
                        htmlFor="guru-place-country"
                        className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B5A4E]"
                      >
                        Country
                      </label>
                      <select
                        id="guru-place-country"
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
                        htmlFor="guru-place-state"
                        className="mt-2 block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B5A4E]"
                      >
                        State
                      </label>
                      <select
                        id="guru-place-state"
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
                        htmlFor="guru-place-city"
                        className="mt-2 block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B5A4E]"
                      >
                        City
                      </label>
                      <select
                        id="guru-place-city"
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
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3">
                <label
                  htmlFor="guru-daylight-saving"
                  className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#30231E]"
                >
                  Daylight saving:
                </label>
                <div className="relative">
                  <select
                    id="guru-daylight-saving"
                    defaultValue="auto"
                    className="w-[250px] max-w-full appearance-none rounded-md border border-[#C8321D] bg-white/80 py-1.5 pl-3 pr-8 text-[13px] text-[#30231E] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#C8321D]/25"
                  >
                    <option value="auto">Auto (follow local clock rules)</option>
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#6B5A4E]"
                    aria-hidden="true"
                  />
                </div>
                <p className="text-[12px] text-[#6B5A4E]">
                  {daylightSaving
                    ? "This place uses daylight saving."
                    : "This place does not use daylight saving."}
                </p>
              </div>
            </div>

            <p className="mt-5 text-[14px] leading-7 text-[#30231E] sm:text-[15px]">
              {GURU_PEYARCHI_TRANSIT_TEXT}
            </p>
            <p className="mt-3 text-[13px] leading-6 text-[#6B5A4E]">
              {GURU_PEYARCHI_LOCATION_NOTE}
            </p>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left">
                <thead>
                  <tr>
                    <th className="border-b border-[#C8321D]/40 pb-2 pr-4 text-[11px] font-bold uppercase tracking-[0.16em] text-[#C8321D]">
                      Date
                    </th>
                    <th className="border-b border-[#C8321D]/40 pb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#C8321D]">
                      Event
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {GURU_TRANSIT_EVENTS.map((row) => (
                    <tr key={`${row.date}-${row.event}`} className="border-b border-[#EAE3D8]">
                      <td className="w-[190px] py-2.5 pr-4 align-top text-[13px] leading-6 text-[#30231E]">
                        {row.date}
                      </td>
                      <td className="py-2.5 text-[13px] leading-6 text-[#30231E]">
                        {row.event}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-5 text-[13px] font-bold leading-6 text-[#30231E]">
              {GURU_PEYARCHI_LATEST_MOVEMENT}
            </p>
          </section>

          <section
            id="choose-your-candra-sign"
            aria-labelledby="guru-candra-heading"
            className={`${SECTION_SCROLL_MARGIN_CLASS} mt-10 border-t border-[#EAE3D8] pt-8`}
            style={
              layoutMetrics
                ? { scrollMarginTop: layoutMetrics.scrollMarginTop }
                : undefined
            }
          >
            <h2
              id="guru-candra-heading"
              className="text-[18px] font-bold leading-tight tracking-[0.04em] text-[#30231E] sm:text-[20px]"
            >
              CHOOSE YOUR CANDRA SIGN
            </h2>
            <p className="mt-3 text-[14px] leading-7 text-[#5F5350] sm:text-[15px]">
              Click your rāśi to read its Guru Peyarchi phala.
            </p>

            <div
              role="group"
              aria-label="Choose your Candra sign"
              className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
            >
              {GURU_PEYARCHI_SIGNS.map((sign) => (
                <Link
                  key={sign.name}
                  href={`#${sign.anchor}`}
                  className="flex min-h-[46px] items-center justify-center rounded-[4px] border border-[#E2B45C] bg-[#F7D489] px-2 py-2.5 text-center text-[13px] font-semibold leading-tight text-[#30231E] transition-colors duration-150 hover:bg-[#F2C970] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8321D]"
                >
                  {sign.name}
                </Link>
              ))}
            </div>

            {/* <div className="mt-6 space-y-2">
              {GURU_PEYARCHI_SIGNS.map((sign) => (
                <section
                  key={sign.anchor}
                  id={sign.anchor}
                  aria-labelledby={`${sign.anchor}-heading`}
                  className={`${SECTION_SCROLL_MARGIN_CLASS} rounded-[4px] border border-[#EAE3D8] bg-[#FFFDFA] px-4 py-3`}
                >
                  <h3
                    id={`${sign.anchor}-heading`}
                    className="text-[14px] font-bold text-[#30231E]"
                  >
                    Guru Peyarchi phala for {sign.name}
                  </h3>
                  <p className="mt-1 text-[12px] leading-6 text-[#6B5A4E]">
                    A sign-specific reading is not connected in this build yet.
                  </p>
                </section>
              ))}
            </div> */}
          </section>
        </div>
      </div>
    </section>
  );
}
