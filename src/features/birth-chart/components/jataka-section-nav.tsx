"use client";

import * as React from "react";
import Link from "next/link";

const JATAKA_SECTIONS = [
  { id: "panchanga", label: "Pañcāṅga at birth" },
  { id: "dasha-bhukti", label: "Daśā-Bhukti" },
  { id: "graha-status", label: "Graha status in your horoscope" },
  { id: "vedic-predictions", label: "Vedic Horoscope Predictions" },
  { id: "doshas", label: "Doṣas in your horoscope" },
  { id: "chara-karakas", label: "The eight chara karakas" },
] as const;

export function JatakaSectionNav() {
  const [activeId, setActiveId] = React.useState<string>("panchanga");

  React.useEffect(() => {
    const handleScroll = () => {
      const offset = 180;
      let current = JATAKA_SECTIONS[0].id as string;
      for (const sec of JATAKA_SECTIONS) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= offset) {
          current = sec.id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    setActiveId(id);
    const el = document.getElementById(id);
    if (!el) return;
    const header = document.querySelector("header");
    const headerH = header?.getBoundingClientRect().height ?? 93;
    const y = el.getBoundingClientRect().top + window.scrollY - headerH - 64;
    window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
  };

  return (
    <nav
      aria-label="On this page"
      className="sticky top-[73px] z-40 w-full border-b border-[#DCE4D8] bg-[#FFFEFA] md:top-[85px] lg:top-[93px]"
      style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
    >
      <div className="mx-auto flex w-full max-w-[1500px] flex-wrap items-center justify-between gap-2 px-5 py-2.5 sm:px-8 lg:h-[56px] lg:flex-nowrap lg:px-10 lg:py-0">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1.5 lg:flex-nowrap lg:gap-x-3">
          <span className="mr-1 shrink-0 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8E8682]">
            ON THIS PAGE
          </span>
          {JATAKA_SECTIONS.map((sec) => {
            const isActive = activeId === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollTo(sec.id)}
                className={`cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] transition-colors ${
                  isActive
                    ? "bg-[#C8321D] font-semibold text-white"
                    : "text-[#30231E] hover:text-[#C8321D]"
                }`}
              >
                {sec.label}
              </button>
            );
          })}
        </div>

        <Link
          href="/contact"
          className="shrink-0 rounded-full bg-[#FFA43B] px-5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#30231E] transition-colors hover:bg-[#F59A2E]"
        >
          CONTACT
        </Link>
      </div>
    </nav>
  );
}
