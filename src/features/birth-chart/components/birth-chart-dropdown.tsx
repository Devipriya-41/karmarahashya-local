"use client";

import Link from "next/link";

export interface BirthChartMenuItem {
  title: string;
  description: string;
  href: string;
}

export const BIRTH_CHART_ITEMS: BirthChartMenuItem[] = [
  {
    title: "Birth Chart (Jātaka)",
    description: "Your horoscope from birth date, time and place",
    href: "/tools/jataka/",
  },
  {
    title: "Predictions",
    description: "Readings for the topics of your chart",
    href: "/predictions/",
  },
  {
    title: "Doṣa Analysis",
    description: "The dosas active in a chart",
    href: "/tools/dosha/",
  },
  {
    title: "Graha Positions (Rāśi Cakra)",
    description: "The planets in the rāśi chart",
    href: "/tools/graha-positions/",
  },
  {
    title: "Nakṣatra Finder",
    description: "A birth star and its characteristics",
    href: "/tools/nakshatra/",
  },
];

interface BirthChartDropdownProps {
  open: boolean;
  onNavigate: () => void;
}

export function BirthChartDropdown({ open, onNavigate }: BirthChartDropdownProps) {
  return (
    <div
      className={`absolute left-0 top-full z-50 pt-1.5 ${
        open ? "block" : "hidden"
      }`}
    >
      <div
        id="birth-chart-dropdown"
        className="w-[297px] max-w-[calc(100vw-24px)] overflow-hidden rounded-b-[6px] border border-[#EAE3D8] border-t-2 border-t-[#C83B25] bg-white shadow-[0_14px_30px_-22px_rgba(48,35,30,0.45)]"
      >
        <ul className="py-1.5">
          {BIRTH_CHART_ITEMS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                className="block px-4 py-2 transition-colors hover:bg-[#FBF7F2] focus-visible:bg-[#FBF7F2] focus-visible:outline-none"
              >
                <span className="block text-[13px] leading-tight text-[#30231E]">
                  {item.title}
                </span>
                <span className="mt-0.5 block text-[11px] leading-tight text-[#8E8682]">
                  {item.description}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
