"use client";

import * as React from "react";
import Link from "next/link";
import { useActiveSection } from "@/shared/providers/active-section-provider";

const SECTION_FONT = "Georgia, 'Times New Roman', serif";

const ACTIVE_LINK_CLASS = "rounded-sm bg-[#C8321D] text-white";
const INACTIVE_LINK_CLASS = "text-[#30231E] hover:text-[#C8321D]";

const SECTION_LINKS = [
  { label: "Today's Sacred Window", href: "#sacred-window" },
  { label: "Vedāṅga Jyotiṣa from the Śāstra", href: "#vedanga-jyotisha" },
  { label: "Tools", href: "#tools" },
  { label: "Today's Rāśi Phala", href: "#rashi-phala" },
];

// Ordered by document position, not by the order of the links above.
const SCROLL_SECTION_IDS = [
  "sacred-window",
  "vedanga-jyotisha",
  "tools",
  "rashi-phala",
];

const ANCHOR_IDS = [
  ...SECTION_LINKS.map((link) => link.href.slice(1)),
  "contact",
];

const SCROLL_OFFSET_TOLERANCE = 8;
const ACTIVE_SECTION_TOLERANCE = 4;

export function SecondaryNavigation() {
  const { activeSection, setActiveSection } = useActiveSection();
  const navRef = React.useRef<HTMLElement>(null);
  const pendingClickRef = React.useRef<string | null>(null);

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
    const scrollMarginTop = `${getStickyOffset()}px`;
    for (const id of ANCHOR_IDS) {
      document.getElementById(id)?.style.setProperty("scroll-margin-top", scrollMarginTop);
    }
  }, [getStickyOffset]);

  const scrollToSection = React.useCallback(
    (href: string) => {
      const target = document.getElementById(href.slice(1));
      if (!target) return;

      const top = target.getBoundingClientRect().top + window.scrollY - getStickyOffset();
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    },
    [getStickyOffset],
  );

  React.useEffect(() => {
    let frame: number | null = null;

    const syncActiveSection = () => {
      frame = null;
      applyScrollMargins();
      const scrollPosition = window.scrollY + getStickyOffset();
      let current = "";

      for (const id of SCROLL_SECTION_IDS) {
        const element = document.getElementById(id);
        if (!element) continue;

        const sectionTop = element.getBoundingClientRect().top + window.scrollY;
        if (scrollPosition + ACTIVE_SECTION_TOLERANCE >= sectionTop) {
          current = `#${id}`;
        }
      }

      // Keep the clicked item highlighted while smooth scrolling reaches its section.
      if (pendingClickRef.current !== null && pendingClickRef.current !== current) {
        setActiveSection(pendingClickRef.current);
        return;
      }

      pendingClickRef.current = null;
      setActiveSection(current);
    };

    const cancelPendingClick = () => {
      pendingClickRef.current = null;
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
    window.addEventListener("wheel", cancelPendingClick, { passive: true });
    window.addEventListener("touchstart", cancelPendingClick, { passive: true });
    window.addEventListener("keydown", cancelPendingClick);

    return () => {
      if (frame !== null) {
        window.cancelAnimationFrame(frame);
      }
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      window.removeEventListener("hashchange", scheduleSync);
      window.removeEventListener("wheel", cancelPendingClick);
      window.removeEventListener("touchstart", cancelPendingClick);
      window.removeEventListener("keydown", cancelPendingClick);
    };
  }, [applyScrollMargins, getStickyOffset, setActiveSection]);

  return (
    <nav
      ref={navRef}
      aria-label="Section navigation"
      className="sticky top-[73px] z-40 w-full border-b border-[#DCE4D8] bg-[#FFFEFA] md:top-[85px] lg:top-[93px]"
    >
      <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-3 px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-8 lg:h-[64px] lg:flex-nowrap lg:px-10 lg:py-0">
        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:gap-4 lg:gap-6">
          <span
            className="shrink-0 text-[13px] font-semibold tracking-[0.16em] text-[#30231E]"
            style={{ fontFamily: SECTION_FONT }}
          >
            ON THIS PAGE
          </span>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 sm:gap-x-4 lg:flex-nowrap lg:gap-x-5">
            {SECTION_LINKS.map((link) => {
              const isActive = activeSection === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  scroll={false}
                  aria-current={isActive ? "page" : undefined}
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
                    if (window.location.hash !== link.href) {
                      window.history.pushState(null, "", link.href);
                    }
                    pendingClickRef.current = link.href;
                    setActiveSection(link.href);
                    scrollToSection(link.href);
                  }}
                  className={`inline-flex items-center rounded-full px-5 py-3.5 text-[14px] leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F] lg:whitespace-nowrap ${
                    isActive ? ACTIVE_LINK_CLASS : INACTIVE_LINK_CLASS
                  }`}
                  style={{ fontFamily: SECTION_FONT, letterSpacing: "0.02em" }}
                >
                  <span className="relative inline-flex pb-1">{link.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <Link
            href="/prasna"
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#C8321D] px-5 py-2 text-[13px] font-semibold uppercase tracking-[0.1em] text-white shadow-[0_4px_14px_-6px_rgba(200,50,29,0.5)] transition-colors hover:bg-[#A82614] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8321D]"
            style={{ fontFamily: SECTION_FONT }}
          >
            Praśna Jyotiṣam
          </Link>

          <Link
            href="#contact"
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#FFA43B] px-5 py-2 text-[13px] font-semibold uppercase tracking-[0.1em] text-[#30231E] transition-colors hover:bg-[#F59A2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]"
            style={{ fontFamily: SECTION_FONT }}
          >
            Contact
          </Link>
        </div>
      </div>
    </nav>
  );
}
