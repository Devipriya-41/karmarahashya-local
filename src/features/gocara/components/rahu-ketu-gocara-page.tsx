"use client";

import * as React from "react";
import Link from "next/link";
import { Info } from "lucide-react";
import {
  JANMA_RASIS,
  type RasiId,
} from "@/features/gocara/data/surya-sankranti-data";
import {
  RAHU_KETU_GOCARA_INTRO,
  RAHU_KETU_TRANSIT_DETAILS,
  RAHU_KETU_TRANSIT_UNAVAILABLE_MESSAGE,
} from "@/features/gocara/data/rahu-ketu-gocara-data";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

type SectionId =
  | "what-is-rahu-ketu-gocara"
  | "choose-your-janma-rasi"
  | "rahu-ketu-transit-details";

const SECTION_IDS: Record<SectionId, string> = {
  "what-is-rahu-ketu-gocara": "what-is-rahu-ketu-gocara",
  "choose-your-janma-rasi": "choose-your-janma-rasi",
  "rahu-ketu-transit-details": "rahu-ketu-transit-details",
};

const SECTION_ORDER: readonly SectionId[] = [
  "what-is-rahu-ketu-gocara",
  "choose-your-janma-rasi",
  "rahu-ketu-transit-details",
];

const SECTION_LABELS: Record<SectionId, string> = {
  "what-is-rahu-ketu-gocara": "What Is Rāhu–Ketu Gocara?",
  "choose-your-janma-rasi": "Choose Your Janma Rāśi",
  "rahu-ketu-transit-details": "Rāhu–Ketu Transit Details",
};

const ON_THIS_PAGE_LINK_BASE =
  "inline-flex max-w-[210px] items-center rounded-[3px] px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]";

const ON_THIS_PAGE_LINK_ACTIVE =
  "bg-[#C8321D] text-white underline decoration-[#D9A94F] decoration-2 underline-offset-4 hover:bg-[#A82614]";

const ON_THIS_PAGE_LINK_INACTIVE =
  "text-[#5F5350] hover:text-[#C8321D]";

const ON_THIS_PAGE_STICKY_CLASS =
  "sticky top-[73px] z-40 md:top-[85px] lg:top-[93px]";

const SECTION_SCROLL_MARGIN_CLASS =
  "scroll-mt-[210px] min-[480px]:scroll-mt-[175px] min-[520px]:scroll-mt-[136px] md:scroll-mt-[148px] lg:scroll-mt-[156px]";

const ACTIVE_SECTION_OFFSET_TOLERANCE = 16;
const SECTION_ALIGNMENT_TOLERANCE_PX = 8;
const MIN_ACTIVATION_BAND_PX = 72;
const ACTIVATION_VIEWPORT_FRACTION = 0.35;
const DOCUMENT_BOTTOM_TOLERANCE_PX = 2;

function getSectionFromHash(): SectionId | null {
  if (typeof window === "undefined") return null;

  const hash = window.location.hash.replace("#", "");
  return SECTION_ORDER.find((section) => SECTION_IDS[section] === hash) ?? null;
}

export function RahuKetuGocaraPage() {
  const onThisPageNavRef = React.useRef<HTMLElement>(null);
  const [activeSection, setActiveSection] =
    React.useState<SectionId>("what-is-rahu-ketu-gocara");
  const [selectedRasiId, setSelectedRasiId] = React.useState<RasiId>("mesa");

  const selectedRasi =
    JANMA_RASIS.find((rasi) => rasi.id === selectedRasiId) ?? JANMA_RASIS[0];
  const transitDetails = RAHU_KETU_TRANSIT_DETAILS[selectedRasi.id];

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

  const scrollToSection = React.useCallback(
    (section: SectionId) => {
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
        return;
      }

      element.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [getSectionScrollMargin]
  );

  const updateActiveSection = React.useCallback(() => {
    const topLimit = getStickyOffset();
    const viewportHeight = window.innerHeight;
    const activationBand = Math.max(
      MIN_ACTIVATION_BAND_PX,
      (viewportHeight - topLimit) * ACTIVATION_VIEWPORT_FRACTION
    );

    const sections = SECTION_ORDER.flatMap((section) => {
      const element = document.getElementById(SECTION_IDS[section]);
      if (!element) return [];

      const rect = element.getBoundingClientRect();
      const sectionTopLimit = Math.max(
        topLimit,
        getSectionScrollMargin(element)
      );

      return [
        {
          section,
          rect,
          activationLine: sectionTopLimit + activationBand,
          isInReadingArea:
            rect.bottom > topLimit && rect.top < viewportHeight,
        },
      ];
    });

    if (sections.length === 0) return;

    const isAtDocumentBottom =
      window.scrollY + viewportHeight >=
      document.documentElement.scrollHeight - DOCUMENT_BOTTOM_TOLERANCE_PX;

    let nextActive: SectionId | null = null;

    // The last section whose reading line has been crossed owns the active
    // state. Checking bottom as well as top keeps tall sections active and
    // prevents sections hidden behind the sticky nav from winning.
    for (const entry of sections) {
      if (entry.isInReadingArea && entry.rect.top <= entry.activationLine) {
        nextActive = entry.section;
      }
    }

    if (!nextActive) {
      nextActive =
        sections.find((entry) => entry.isInReadingArea)?.section ??
        sections[0].section;
    }

    // A short final section may never reach the activation line, so pin it at
    // the document bottom.
    if (isAtDocumentBottom) {
      nextActive = sections[sections.length - 1].section;
    }

    setActiveSection((current) =>
      current === nextActive ? current : nextActive
    );
  }, [getSectionScrollMargin, getStickyOffset]);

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

    const syncFromHash = () => {
      const section = getSectionFromHash();
      if (section) {
        scrollToSection(section);
        return;
      }
      scheduleUpdate();
    };

    initialSyncFrame = window.requestAnimationFrame(() => {
      initialSyncFrame = 0;
      syncFromHash();
    });
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("popstate", syncFromHash);

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("popstate", syncFromHash);
      if (frame) window.cancelAnimationFrame(frame);
      if (initialSyncFrame) window.cancelAnimationFrame(initialSyncFrame);
    };
  }, [scrollToSection, updateActiveSection]);

  const hasVerifiedTransitDetails =
    transitDetails.available &&
    transitDetails.rahuHouse !== undefined &&
    transitDetails.ketuHouse !== undefined;

  return (
    <section
      className="w-full bg-[#FFFEFA] px-4 pb-24 pt-12 sm:px-6 sm:pt-16"
      style={{ fontFamily: SERIF_FONT }}
    >
      <div className="mx-auto w-full max-w-[1050px]">
        <h1 className="text-center text-[30px] font-bold leading-tight text-[#C8321D] sm:text-[38px] lg:text-[44px]">
          Rāhu–Ketu Gocara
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
          className={`mt-9 flex flex-nowrap items-center gap-3 overflow-x-auto border-y border-[#E4E7E3] bg-white px-3 py-2.5 sm:px-4 ${ON_THIS_PAGE_STICKY_CLASS}`}
        >
          <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A6F6B]">
            On this page
          </span>

          {SECTION_ORDER.map((section) => {
            const isActive = activeSection === section;
            const label = SECTION_LABELS[section];

            return (
              <a
                key={section}
                href={`#${SECTION_IDS[section]}`}
                title={label}
                aria-current={isActive ? "location" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  scrollToSection(section);
                }}
                className={`${ON_THIS_PAGE_LINK_BASE} shrink-0 ${
                  isActive
                    ? ON_THIS_PAGE_LINK_ACTIVE
                    : ON_THIS_PAGE_LINK_INACTIVE
                }`}
              >
                <span className="truncate">{label}</span>
              </a>
            );
          })}

          <Link
            href="/#contact"
            className="ml-auto shrink-0 rounded-[3px] border border-[#D8D4D3] bg-white px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#30231E] transition-colors hover:border-[#C8321D] hover:text-[#C8321D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]"
          >
            Contact
          </Link>
        </nav>

        <div className="mt-8 rounded-[6px] border border-[#E4E7E3] border-t-2 border-t-[#C8321D] bg-white px-5 py-7 shadow-[0_18px_40px_-28px_rgba(48,35,30,0.45)] sm:px-9 sm:py-9">
          <section
            id={SECTION_IDS["what-is-rahu-ketu-gocara"]}
            aria-labelledby="rahu-ketu-intro-heading"
            className={SECTION_SCROLL_MARGIN_CLASS}
          >
            <h2
              id="rahu-ketu-intro-heading"
              className="text-[18px] font-bold leading-tight tracking-[0.04em] text-[#30231E] sm:text-[20px]"
            >
              WHAT IS RĀHU–KETU GOCARA?
            </h2>

            <p className="mt-3 text-[14px] leading-7 text-[#5F5350] sm:text-[15px]">
              {RAHU_KETU_GOCARA_INTRO}
            </p>
          </section>

          <section
            id={SECTION_IDS["choose-your-janma-rasi"]}
            aria-labelledby="rahu-ketu-rasi-heading"
            className={`${SECTION_SCROLL_MARGIN_CLASS} mt-12`}
          >
            <h2
              id="rahu-ketu-rasi-heading"
              className="text-[18px] font-bold leading-tight tracking-[0.04em] text-[#30231E] sm:text-[20px]"
            >
              Choose Your Janma Rāśi (Candra Sign)
            </h2>

            <p className="mt-3 text-[14px] leading-7 text-[#5F5350]">
              Select your Rāśi below to view the Rāhu–Ketu transit information:
            </p>

            <div
              role="group"
              aria-label="Select your Janma Rāśi"
              className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
            >
              {JANMA_RASIS.map((rasi) => {
                const isSelected = selectedRasi.id === rasi.id;

                return (
                  <button
                    key={rasi.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedRasiId(rasi.id)}
                    className={`flex min-h-[104px] flex-col items-center justify-center gap-1 rounded-[5px] border px-2 py-3 text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8321D] ${
                      isSelected
                        ? "border-[#B83A25] bg-[#F4FAF6] shadow-[inset_0_0_0_1px_rgba(184,58,37,0.15)]"
                        : "border-[#E4E7E3] bg-[#FBFCFB] hover:border-[#D8A79B] hover:bg-[#F8FAF7]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="text-[24px] leading-none text-[#C8321D]"
                    >
                      {rasi.symbol}
                    </span>
                    <span className="text-[13px] font-bold leading-tight text-[#30231E] sm:text-sm">
                      {rasi.sanskrit}
                    </span>
                    <span className="text-[10px] leading-tight text-[#7A6F6B] sm:text-[11px]">
                      {rasi.english}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section
            id={SECTION_IDS["rahu-ketu-transit-details"]}
            aria-labelledby="rahu-ketu-details-heading"
            className={`${SECTION_SCROLL_MARGIN_CLASS} mt-10 overflow-hidden rounded-[6px] border border-[#E4E7E3] bg-[#F4FAF6] px-5 py-6 sm:px-7 sm:py-7`}
          >
            <h2
              id="rahu-ketu-details-heading"
              className="text-[19px] font-bold leading-tight text-[#30231E] sm:text-[22px]"
            >
              {selectedRasi.sanskrit} ({selectedRasi.english}) — Rāhu–Ketu
              Gocara
            </h2>

            {hasVerifiedTransitDetails ? (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-[5px] border border-[#E4E7E3] bg-white px-4 py-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C8321D]">
                    Rāhu
                  </p>
                  <p className="mt-2 text-[13px] leading-6 text-[#30231E]">
                    House {transitDetails.rahuHouse}
                  </p>
                </div>
                <div className="rounded-[5px] border border-[#E4E7E3] bg-white px-4 py-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C8321D]">
                    Ketu
                  </p>
                  <p className="mt-2 text-[13px] leading-6 text-[#30231E]">
                    House {transitDetails.ketuHouse}
                  </p>
                </div>
                {transitDetails.note ? (
                  <p className="text-[13px] leading-6 text-[#5F5350] sm:col-span-2">
                    {transitDetails.note}
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="mt-5 rounded-[6px] border border-[#E4E7E3] border-l-2 border-l-[#C8321D] bg-white px-5 py-6">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-[#F4FAF6] text-[#C8321D]">
                    <Info className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-[13px] font-bold uppercase tracking-[0.12em] text-[#30231E]">
                      Rāhu–Ketu Transit Details
                    </h3>
                    <p className="mt-2 text-[13px] leading-7 text-[#5F5350]">
                      {RAHU_KETU_TRANSIT_UNAVAILABLE_MESSAGE}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </section>
  );
}
