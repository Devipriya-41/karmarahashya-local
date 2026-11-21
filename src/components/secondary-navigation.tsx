"use client";

import { useState } from "react";
import Link from "next/link";

const SECTION_FONT = "Georgia, 'Times New Roman', serif";

const SECTION_LINKS = [
  { label: "Today's Sacred Window", href: "#sacred-window" },
  { label: "Vedāṅga Jyotiṣa from the Śāstra", href: "#vedanga-jyotisha" },
  { label: "Tools", href: "#tools" },
  { label: "Today's Rāśi Phala", href: "#rashi-phala" },
];

export function SecondaryNavigation() {
  const [activeHref, setActiveHref] = useState("#sacred-window");

  return (
    <nav
      aria-label="Section navigation"
      className="w-full border-b border-[#DCE4D8] bg-[#FFFEFA]"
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
              const isActive = activeHref === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setActiveHref(link.href)}
                  className={`inline-flex items-center rounded-full px-5 py-3.5 text-[14px] leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F] lg:whitespace-nowrap ${
                    isActive
                      ? "bg-[#C8321D] text-white"
                      : "bg-transparent text-[#30231E] hover:text-[#C8321D]"
                  }`}
                  style={{ fontFamily: SECTION_FONT, letterSpacing: "0.02em" }}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>

        <Link
          href="#contact"
          className="inline-flex shrink-0 items-center justify-center self-start rounded-full bg-[#FFA43B] px-5 py-2 text-[13px] font-semibold uppercase tracking-[0.1em] text-[#30231E] transition-colors hover:bg-[#F59A2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F] sm:self-auto"
          style={{ fontFamily: SECTION_FONT }}
        >
          Contact
        </Link>
      </div>
    </nav>
  );
}
