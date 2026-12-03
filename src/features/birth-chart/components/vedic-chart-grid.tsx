"use client";

import * as React from "react";
import { RasiSign } from "@/lib/astrology/types";
import { RASI_NAMES } from "@/lib/astrology/astronomy";
import { toRasiIast } from "../lib/iast";

export interface ChartOccupants {
  lagnaRasi: RasiSign;
  byRasi: Partial<Record<RasiSign, string[]>>;
  moonNakshatraIast: string;
  moonRasiIast: string;
  nativeName: string;
}

const SOUTH_INDIAN_GRID: Array<{ row: number; col: number; rasi: RasiSign }> = [
  { row: 1, col: 1, rasi: "Pisces" },
  { row: 1, col: 2, rasi: "Aries" },
  { row: 1, col: 3, rasi: "Taurus" },
  { row: 1, col: 4, rasi: "Gemini" },
  { row: 2, col: 4, rasi: "Cancer" },
  { row: 3, col: 4, rasi: "Leo" },
  { row: 4, col: 4, rasi: "Virgo" },
  { row: 4, col: 3, rasi: "Libra" },
  { row: 4, col: 2, rasi: "Scorpio" },
  { row: 4, col: 1, rasi: "Sagittarius" },
  { row: 3, col: 1, rasi: "Capricorn" },
  { row: 2, col: 1, rasi: "Aquarius" },
];

const NORTH_INDIAN_HOUSE_COORDS: Array<{ house: number; x: number; y: number }> = [
  { house: 1, x: 200, y: 88 },
  { house: 2, x: 100, y: 46 },
  { house: 3, x: 46, y: 100 },
  { house: 4, x: 105, y: 200 },
  { house: 5, x: 46, y: 300 },
  { house: 6, x: 100, y: 354 },
  { house: 7, x: 200, y: 308 },
  { house: 8, x: 300, y: 354 },
  { house: 9, x: 354, y: 300 },
  { house: 10, x: 295, y: 200 },
  { house: 11, x: 354, y: 100 },
  { house: 12, x: 300, y: 46 },
];

export function VedicChartGrid({
  style,
  data,
  chartLabel,
}: {
  style: "south" | "north";
  data: ChartOccupants;
  chartLabel: string;
}) {
  if (style === "north") {
    const lagnaIdx = RASI_NAMES.indexOf(data.lagnaRasi);
    return (
      <svg
        aria-label={`${chartLabel}, North Indian style`}
        className="block aspect-square w-full max-w-[360px] border border-[#30231E] bg-[#FAFCFA]"
        role="img"
        viewBox="0 0 400 400"
      >
        <rect x="0" y="0" width="400" height="400" fill="#FAFCFA" />
        <path d="M200 0 400 200 200 400 0 200Z" fill="none" stroke="#C7DCCB" strokeWidth="1.2" />
        <path d="M0 0 400 400M400 0 0 400" fill="none" stroke="#C7DCCB" strokeWidth="1.2" />
        {NORTH_INDIAN_HOUSE_COORDS.map(({ house, x, y }) => {
          const rasi = RASI_NAMES[(lagnaIdx + house - 1) % 12];
          const occupants = data.byRasi[rasi] || [];
          const items = house === 1 ? ["Lagna", ...occupants] : occupants;
          return (
            <text key={house} x={x} y={y - 8} textAnchor="middle" className="fill-[#30231E] text-[11px]">
              <tspan x={x} dy="0" className="fill-[#8E8682] text-[10px]">
                {toRasiIast(rasi)}
              </tspan>
              {items.slice(0, 4).map((item, idx) => (
                <tspan
                  key={`${house}-${idx}`}
                  x={x}
                  dy="13"
                  className={item === "Lagna" ? "fill-[#C8321D] font-semibold text-[11px]" : "fill-[#30231E] font-medium text-[11px]"}
                >
                  {item}
                </tspan>
              ))}
            </text>
          );
        })}
      </svg>
    );
  }

  return (
    <div
      aria-label={`${chartLabel}, South Indian style`}
      className="grid w-full max-w-[360px] grid-cols-4 grid-rows-4 border-[1.5px] border-[#30231E] bg-[#F8FCF9]"
      role="img"
    >
      {SOUTH_INDIAN_GRID.map(({ row, col, rasi }) => {
        const isLagna = rasi === data.lagnaRasi;
        const occupants = data.byRasi[rasi] || [];

        return (
          <div
            key={rasi}
            style={{ gridRowStart: row, gridColumnStart: col }}
            className={`flex min-h-[78px] flex-col justify-between border border-[#D8E5D9] p-1.5 text-[11px] leading-tight text-[#30231E] ${
              isLagna ? "bg-[#F5E6E4]" : "bg-[#F8FCF9]"
            }`}
          >
            <div className="flex flex-col gap-0.5">
              {isLagna && (
                <span className="font-semibold text-[#30231E]">Lagna</span>
              )}
              {occupants.map((occ, idx) => (
                <span key={`${rasi}-${idx}`} className="font-medium text-[#30231E]">
                  {occ}
                </span>
              ))}
            </div>
          </div>
        );
      })}

      {/* Center 2x2 mantra & native cell */}
      <div className="col-start-2 col-end-4 row-start-2 row-end-4 flex flex-col items-center justify-center border border-[#D8E5D9] bg-[#F8FCF9] px-2 py-3 text-center">
        <span className="text-[11px] font-bold leading-snug text-[#C8321D]">
          shri rama jaya rama jaya jaya rama
        </span>
        <span className="mt-1.5 text-[10px] font-semibold text-[#30231E]">
          {data.moonNakshatraIast} &nbsp; {data.moonRasiIast} &nbsp; {data.nativeName}
        </span>
        <span className="mt-0.5 text-[10px] text-[#6B5A4E]">anugrahena</span>
      </div>
    </div>
  );
}
