"use client";

import * as React from "react";
import { LEGAL_CONTACT_EMAIL } from "@/features/legal/legal-constants";
import type { LegalSection } from "@/features/legal/legal-sections";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

const SCROLL_OFFSET_TOLERANCE = 12;
const ACTIVE_SECTION_TOLERANCE = 4;

const ACTIVE_LINK_CLASS = "bg-[#C8321D] text-white";
const INACTIVE_LINK_CLASS =
  "text-[#5F5350] hover:bg-[#F7E9E4] hover:text-[#C8321D]";

const DEFAULT_CONTACT_BUTTON_CLASS =
  "inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-[#FFA43B] px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#30231E] transition-colors hover:bg-[#F59A2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F] sm:px-5 sm:text-[11px]";

interface LegalPageNavProps {
  sections: ReadonlyArray<LegalSection>;
  contactButtonClassName?: string;
}

export function LegalPageNav({
  sections,
  contactButtonClassName = DEFAULT_CONTACT_BUTTON_CLASS,
}: LegalPageNavProps) {
  const navRef = React.useRef<HTMLElement>(null);
  const pendingClickRef = React.useRef<string | null>(null);
  const [activeId, setActiveId] = React.useState(sections[0].id);

  const getStickyOffset = React.useCallback(() => {
    const header = document.querySelector("header");
    const headerHeight = header?.getBoundingClientRect().height ?? 0;
    const nav = navRef.current;
    const stickyTop = nav
      ? Number.parseFloat(window.getComputedStyle(nav).top) || headerHeight
      : headerHeight;
    const navHeight = nav?.getBoundingClientRect().height ?? 0;

    return Math.max(headerHeight, stickyTop) + navHeight + SCROLL_OFFSET_TOLERANCE;
  }, []);

  const applyScrollMargins = React.useCallback(() => {
    const margin = `${getStickyOffset()}px`;
    for (const section of sections) {
      document
        .getElementById(section.id)
        ?.style.setProperty("scroll-margin-top", margin);
    }
  }, [getStickyOffset, sections]);

  const scrollToSection = React.useCallback(
    (id: string, behavior: ScrollBehavior = "smooth") => {
      const target = document.getElementById(id);
      if (!target) return;

      const top =
        target.getBoundingClientRect().top + window.scrollY - getStickyOffset();
      window.scrollTo({ top: Math.max(0, top), behavior });
    },
    [getStickyOffset]
  );

  React.useEffect(() => {
    let frame: number | null = null;

    const syncActiveSection = () => {
      frame = null;
      applyScrollMargins();

      // When the page is scrolled to the very end, the last section wins even
      // if it cannot reach the top of the viewport.
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2
      ) {
        pendingClickRef.current = null;
        setActiveId(sections[sections.length - 1].id);
        return;
      }

      const scrollPosition = window.scrollY + getStickyOffset();
      let current = sections[0].id;

      for (const section of sections) {
        const element = document.getElementById(section.id);
        if (!element) continue;

        const sectionTop = element.getBoundingClientRect().top + window.scrollY;
        if (scrollPosition + ACTIVE_SECTION_TOLERANCE >= sectionTop) {
          current = section.id;
        }
      }

      // Keep the clicked item highlighted while smooth scrolling reaches it.
      if (
        pendingClickRef.current !== null &&
        pendingClickRef.current !== current
      ) {
        setActiveId(pendingClickRef.current);
        return;
      }

      pendingClickRef.current = null;
      setActiveId(current);
    };

    const cancelPendingClick = () => {
      pendingClickRef.current = null;
    };

    const syncHashNavigation = () => {
      const hash = window.location.hash.slice(1);
      if (!sections.some((section) => section.id === hash)) return;

      pendingClickRef.current = null;
      scrollToSection(hash, "auto");
      setActiveId(hash);
    };

    const scheduleSync = () => {
      if (frame === null) {
        frame = window.requestAnimationFrame(syncActiveSection);
      }
    };

    frame = window.requestAnimationFrame(syncActiveSection);
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync);
    window.addEventListener("hashchange", scheduleSync);
    window.addEventListener("popstate", syncHashNavigation);
    window.addEventListener("wheel", cancelPendingClick, { passive: true });
    window.addEventListener("touchstart", cancelPendingClick, { passive: true });
    window.addEventListener("keydown", cancelPendingClick);

    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      window.removeEventListener("hashchange", scheduleSync);
      window.removeEventListener("popstate", syncHashNavigation);
      window.removeEventListener("wheel", cancelPendingClick);
      window.removeEventListener("touchstart", cancelPendingClick);
      window.removeEventListener("keydown", cancelPendingClick);
    };
  }, [applyScrollMargins, getStickyOffset, scrollToSection, sections]);

  // Support opening the page directly with a section hash.
  React.useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!sections.some((section) => section.id === hash)) return;

    const frame = window.requestAnimationFrame(() => {
      applyScrollMargins();
      scrollToSection(hash, "auto");
      setActiveId(hash);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [applyScrollMargins, scrollToSection, sections]);

  return (
    <nav
      ref={navRef}
      aria-label="On this page"
      className="sticky top-[73px] z-40 border-y border-[#E2DED9] bg-white md:top-[85px] lg:top-[93px]"
    >
      <div className="mx-auto flex w-full max-w-[1500px] items-center gap-2.5 px-4 py-2.5 sm:gap-4 sm:px-6 lg:h-[64px] lg:px-10 lg:py-0">
        <span
          className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#30231E] sm:text-[11px] sm:tracking-[0.18em]"
          style={{ fontFamily: SERIF_FONT }}
        >
          ON THIS PAGE
        </span>

        <div className="min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <ol className="flex items-center gap-1.5 sm:gap-2">
            {sections.map((section) => {
              const isActive = activeId === section.id;

              return (
                <li key={section.id} className="shrink-0">
                  <a
                    href={`#${section.id}`}
                    title={section.heading}
                    aria-label={section.heading}
                    aria-current={isActive ? "location" : undefined}
                    onClick={(event) => {
                      if (
                        event.defaultPrevented ||
                        event.button !== 0 ||
                        event.metaKey ||
                        event.ctrlKey ||
                        event.shiftKey ||
                        event.altKey
                      ) {
                        return;
                      }

                      event.preventDefault();
                      const hash = `#${section.id}`;
                      if (window.location.hash !== hash) {
                        window.history.pushState(null, "", hash);
                      }
                      pendingClickRef.current = section.id;
                      setActiveId(section.id);
                      scrollToSection(section.id);
                    }}
                    className={`inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-sm px-3 text-[11px] font-semibold tracking-[0.06em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F] sm:px-3.5 ${
                      isActive ? ACTIVE_LINK_CLASS : INACTIVE_LINK_CLASS
                    }`}
                  >
                    {section.heading}
                  </a>
                </li>
              );
            })}
          </ol>
        </div>

        <a
          href={`mailto:${LEGAL_CONTACT_EMAIL}`}
          className={contactButtonClassName}
          style={{ fontFamily: SERIF_FONT }}
        >
          CONTACT
        </a>
      </div>
    </nav>
  );
}
