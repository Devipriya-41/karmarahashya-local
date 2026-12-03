"use client";

import * as React from "react";

const ACCENT_HEADING_CLASS =
  "text-[20px] font-bold leading-snug text-[#B08434] sm:text-[23px]";

const TOC_PANEL_CLASS =
  "rounded-sm border-l-2 border-[#D9A94F] bg-[#F7F5F1] px-5 py-6 sm:px-7 sm:py-7";

const TOC_LINK_CLASS =
  "break-words text-[14px] leading-7 text-[#1D4ED8] underline decoration-[#1D4ED8]/40 underline-offset-4 transition-colors hover:text-[#1E40AF] hover:decoration-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F] sm:text-[15px]";

const SCROLL_OFFSET_TOLERANCE = 12;

export interface TableOfContentsItem {
  id: string;
  label: string;
}

interface TableOfContentsProps {
  items: ReadonlyArray<TableOfContentsItem>;
  heading?: string;
  headingId?: string;
  className?: string;
}

export function TableOfContents({
  items,
  heading = "Table of Contents",
  headingId = "table-of-contents-heading",
  className = "mt-12",
}: TableOfContentsProps) {
  const midpoint = Math.ceil(items.length / 2);
  const columns = [items.slice(0, midpoint), items.slice(midpoint)].filter(
    (column) => column.length > 0
  );

  const handleAnchorClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    id: string
  ) => {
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

    const target = document.getElementById(id);
    if (!target) return;

    event.preventDefault();

    const header = document.querySelector("header");
    const headerHeight = header?.getBoundingClientRect().height ?? 0;
    target.style.scrollMarginTop = `${headerHeight + SCROLL_OFFSET_TOLERANCE}px`;

    const hash = `#${id}`;
    if (window.location.hash !== hash) {
      window.history.pushState(null, "", hash);
    }

    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section aria-labelledby={headingId} className={className}>
      <div className={TOC_PANEL_CLASS}>
        <h2 id={headingId} className={ACCENT_HEADING_CLASS}>
          {heading}
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-2">
          {columns.map((column, columnIndex) => (
            <ol key={columnIndex} className="space-y-2">
              {column.map((item) => (
                <li key={item.id} className="min-w-0">
                  <a
                    href={`#${item.id}`}
                    className={TOC_LINK_CLASS}
                    onClick={(event) => handleAnchorClick(event, item.id)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ol>
          ))}
        </div>
      </div>
    </section>
  );
}
