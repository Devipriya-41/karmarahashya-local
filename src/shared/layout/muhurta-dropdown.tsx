"use client";

import Link from "next/link";
import type { BirthChartMenuItem } from "@/features/birth-chart/components/birth-chart-dropdown";

export const MUHURTA_ITEMS: BirthChartMenuItem[] = [
  {
    title: "Subha Muhurta",
    description: "Auspicious times for an undertaking",
    href: "/tools/subha-muhurta/",
  },
  {
    title: "Hora Timings",
    description: "The planetary hours of the day",
    href: "/tools/hora-timings/",
  },
];

interface MuhurtaDropdownProps {
  open: boolean;
  onNavigate: () => void;
  items?: BirthChartMenuItem[];
  id?: string;
}

export function MuhurtaDropdown({
  open,
  onNavigate,
  items = MUHURTA_ITEMS,
  id = "muhurta-dropdown",
}: MuhurtaDropdownProps) {
  return (
    <div className={`absolute left-0 top-full z-50 pt-1.5 ${open ? "block" : "hidden"}`}>
      <div
        id={id}
        className="w-[310px] max-w-[calc(100vw-24px)] overflow-hidden rounded-b-[6px] border border-[#EAE3D8] border-t-2 border-t-[#C83B25] bg-white shadow-[0_14px_30px_-22px_rgba(48,35,30,0.45)]"
      >
        <ul className="py-1.5">
          {items.map((item) => (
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
