"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import {
  JANMA_RASIS,
  REFERENCE_INGRESS,
  SURYA_INGRESSES,
  SURYA_INGRESS_DATA_NOTE,
  SURYA_SANKRANTI_INTRO,
  SURYA_SANKRANTI_LOCATION_NOTE,
  type RasiId,
} from "@/features/gocara/data/surya-sankranti-data";
import {
  getOrdinal,
  getSuryaGocaraReading,
  getTransitHouse,
} from "@/features/gocara/lib/surya-gocara";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

type SectionId =
  | "what-is-surya-sankranti"
  | "choose-your-janma-rasi"
  | "surya-gocara-reading";

const SECTION_IDS: Record<SectionId, string> = {
  "what-is-surya-sankranti": "what-is-surya-sankranti",
  "choose-your-janma-rasi": "choose-your-janma-rasi",
  "surya-gocara-reading": "surya-gocara-reading",
};

const SECTION_ORDER: readonly SectionId[] = [
  "what-is-surya-sankranti",
  "choose-your-janma-rasi",
  "surya-gocara-reading",
];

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

function formatIngressDateTime(dateTime: string): string {
  const date = new Date(dateTime);
  if (Number.isNaN(date.getTime())) return dateTime;

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZoneName: "short",
  }).format(date);
}

export function SuryaSankrantiPage() {
  const onThisPageNavRef = React.useRef<HTMLElement>(null);
  const [activeSection, setActiveSection] =
    React.useState<SectionId>("what-is-surya-sankranti");
  const [selectedRasiId, setSelectedRasiId] = React.useState<RasiId>("mesa");

  const selectedRasi =
    JANMA_RASIS.find((rasi) => rasi.id === selectedRasiId) ?? JANMA_RASIS[0];
  const reading = getSuryaGocaraReading(selectedRasi.id);
  const transitHouse = getTransitHouse(
    selectedRasi.id,
    reading.transitSignIndex
  );
  const nextIngress = SURYA_INGRESSES[0];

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

    // A section owns the reading line while it is actually visible below the
    // sticky header/nav. Checking the bottom as well as the top keeps tall
    // sections active and prevents sections hidden behind the nav from winning.
    for (const entry of sections) {
      if (
        entry.isInReadingArea &&
        entry.rect.top <= entry.activationLine
      ) {
        nextActive = entry.section;
      }
    }

    // Before the first section reaches the line, fall back to the first
    // section currently visible in the reading area.
    if (!nextActive) {
      nextActive =
        sections.find((entry) => entry.isInReadingArea)?.section ??
        sections[0].section;
    }

    // The last section can be shorter than the remaining scroll distance, so
    // its top may never reach the activation line. Pin it at the page bottom.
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

  const readingNavLabel = `${selectedRasi.sanskrit} (${selectedRasi.english}) — ${reading.ingressName}...`;

  return (
    <section
      className="w-full bg-[#FFFEFA] px-4 pb-24 pt-12 sm:px-6 sm:pt-16"
      style={{ fontFamily: SERIF_FONT }}
    >
      <div className="mx-auto w-full max-w-[1050px]">
        <h1 className="text-center text-[30px] font-bold leading-tight text-[#C8321D] sm:text-[38px] lg:text-[44px]">
          Surya Sankranti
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
            const label =
              section === "surya-gocara-reading"
                ? readingNavLabel
                : section === "what-is-surya-sankranti"
                  ? "What is Surya Sankranti?"
                  : "Choose Your Janma Rāśi (Chandra Sign)";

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
            id={SECTION_IDS["what-is-surya-sankranti"]}
            aria-labelledby="surya-what-heading"
            className={SECTION_SCROLL_MARGIN_CLASS}
          >
            <h2
              id="surya-what-heading"
              className="text-[18px] font-bold leading-tight tracking-[0.04em] text-[#30231E] sm:text-[20px]"
            >
              WHAT IS SURYA SANKRANTI?
            </h2>

            <p className="mt-3 text-[14px] leading-7 text-[#5F5350] sm:text-[15px]">
              {SURYA_SANKRANTI_INTRO}
            </p>

            <div className="mt-5 rounded-[6px] border border-[#E8A79A] bg-[#F4FAF6] px-4 py-3.5 shadow-[0_10px_30px_-24px_rgba(48,35,30,0.25)]">
              <p className="text-[13px] leading-6 text-[#30231E]">
                <span className="font-semibold text-[#C8321D]">
                  Next solar ingress:
                </span>{" "}
                {nextIngress
                  ? `${formatIngressDateTime(nextIngress.dateTime)} · ${nextIngress.sankranti} · ${nextIngress.signSanskrit}`
                  : "Not available in this build"}
              </p>
              <p className="mt-1 text-[11px] leading-5 text-[#7A6F6B]">
                {SURYA_SANKRANTI_LOCATION_NOTE} {SURYA_INGRESS_DATA_NOTE}
              </p>
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E4E7E3] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A6F6B]">
                    <th scope="col" className="py-2.5 pr-4 font-semibold">
                      Date &amp; Time
                    </th>
                    <th scope="col" className="py-2.5 pr-4 font-semibold">
                      Sankranti (Ingress)
                    </th>
                    <th scope="col" className="py-2.5 font-semibold">
                      Sign (Rāśi)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {SURYA_INGRESSES.length > 0 ? (
                    SURYA_INGRESSES.map((ingress, index) => (
                      <tr
                        key={`${ingress.dateTime}-${ingress.sankranti}-${index}`}
                        className="border-b border-[#EFECE7] last:border-b-0"
                      >
                        <td className="py-2.5 pr-4 text-[13px] text-[#30231E]">
                          {formatIngressDateTime(ingress.dateTime)}
                        </td>
                        <td className="py-2.5 pr-4 text-[13px] text-[#30231E]">
                          {ingress.sankranti}
                        </td>
                        <td className="py-2.5 text-[13px] text-[#5F5350]">
                          {ingress.signSanskrit} ({ingress.signEnglish})
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={3}
                        className="py-4 text-center text-[13px] leading-6 text-[#7A6F6B]"
                      >
                        No verified upcoming Sankranti dates are connected in
                        this build.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section
            id={SECTION_IDS["choose-your-janma-rasi"]}
            aria-labelledby="surya-rasi-heading"
            className={`${SECTION_SCROLL_MARGIN_CLASS} mt-12`}
          >
            <h2
              id="surya-rasi-heading"
              className="text-[18px] font-bold leading-tight tracking-[0.04em] text-[#30231E] sm:text-[20px]"
            >
              Choose Your Janma Rāśi (Chandra Sign)
            </h2>

            <p className="mt-3 text-[14px] leading-7 text-[#5F5350]">
              Click your Rāśi below to receive your Surya Gocara reading:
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
            id={SECTION_IDS["surya-gocara-reading"]}
            aria-labelledby="surya-reading-heading"
            className={`${SECTION_SCROLL_MARGIN_CLASS} mt-10 overflow-hidden rounded-[6px] border border-[#E4E7E3] bg-[#F4FAF6] px-5 py-6 sm:px-7 sm:py-7`}
          >
            <h2
              id="surya-reading-heading"
              className="text-[19px] font-bold leading-tight text-[#30231E] sm:text-[22px]"
            >
              {selectedRasi.sanskrit} ({selectedRasi.english}) —{" "}
              {reading.ingressName} Reading
            </h2>

            {/* <p className="mt-3 text-[13px] leading-6 text-[#5F5350] sm:text-[14px]">
              Surya enters {REFERENCE_INGRESS.signSanskrit} (
              {REFERENCE_INGRESS.signEnglish}): Transits your{" "}
              {getOrdinal(transitHouse)} house from {selectedRasi.sanskrit}{" "}
              Candra sign
            </p> */}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8A79A] bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#C8321D]">
                <AlertTriangle className="size-3.5" aria-hidden="true" />
                {reading.caution}
              </span>
              {!reading.available ? (
                <span className="text-[11px] italic text-[#7A6F6B]">
                  Verified reading text is not connected for this Rāśi.
                </span>
              ) : null}
            </div>

            <div className="mt-6 rounded-[5px] border border-[#E4E7E3] bg-white px-4 py-4 sm:px-5">
              {reading.sanskritVerse ? (
                <>
                  <p
                    lang="sa"
                    className="text-center text-[16px] font-semibold leading-8 text-[#30231E] sm:text-[18px]"
                  >
                    {reading.sanskritVerse}
                  </p>
                  <p className="mt-3 text-center text-[12px] italic leading-6 text-[#7A6F6B]">
                    {reading.transliteration}
                  </p>
                  <div className="mt-4 border-t border-[#E4E7E3] pt-4">
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C8321D]">
                      Meaning
                    </h3>
                    <p className="mt-2 text-[13px] leading-6 text-[#5F5350]">
                      {reading.verseMeaning}
                    </p>
                  </div>
                </>
              ) : (
                <p className="text-[13px] leading-6 text-[#7A6F6B]">
                  No verified Sanskrit verse is available for this Rāśi in this
                  build.
                </p>
              )}
            </div>

            <div className="mt-6">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C8321D]">
                Detailed Surya Gocara interpretation
              </h3>
              <p className="mt-2 text-[13px] leading-7 text-[#5F5350]">
                {reading.interpretation}
              </p>
            </div>

            <div className="mt-6">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C8321D]">
                Guidance &amp; Points of Caution
              </h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-[13px] leading-6 text-[#5F5350] marker:text-[#C8321D]">
                {reading.guidance.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="mt-6 border-l-2 border-l-[#C8321D] bg-[#FBF7F2] px-4 py-4">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C8321D]">
                Sacred Traditional Remedy (Surya Shanti)
              </h3>
              <p className="mt-2 text-[13px] leading-6 text-[#5F5350]">
                {reading.remedy}
              </p>
            </div>

            <div className="mt-6 border-t border-[#E4E7E3] pt-4">
              <p className="text-[12px] leading-6 text-[#7A6F6B]">
                {reading.finalNote}
              </p>
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
