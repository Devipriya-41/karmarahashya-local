"use client";

import * as React from "react";
import { RasiChart, type ChartStyle } from "@/features/birth-chart/components/rasi-chart";
import { SAMPLE_GRAHA_POSITIONS } from "@/features/birth-chart/data/graha-sample";

const INPUT_CLASS =
  "h-12 w-full rounded-[3px] border border-[#D8E5D9] bg-white px-3 text-base text-[#30231E] outline-none focus-visible:border-[#C8321D] focus-visible:ring-2 focus-visible:ring-[#C8321D]/20";

const LABEL_CLASS =
  "mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-[#8E8682]";

export function GrahaPositionsPage() {
  const [place, setPlace] = React.useState("Chennai");
  const [country, setCountry] = React.useState("India");
  const [chartStyle, setChartStyle] = React.useState<ChartStyle>("south");
  const resultRef = React.useRef<HTMLDivElement>(null);

  const showSample = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="w-full bg-white px-4 pb-12 pt-9 sm:px-6 sm:pb-16 sm:pt-12">
      <div className="mx-auto w-full max-w-[1180px]">
        <h1
          className="text-center text-[34px] font-bold leading-tight text-[#C8321D] sm:text-[44px]"
          style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
        >
          Today&apos;s Planetary Positions
        </h1>
        <div
          aria-hidden="true"
          className="mx-auto mt-4 flex items-center justify-center gap-2"
        >
          <span className="h-px w-10 bg-[#E8A79A]" />
          <span className="size-1.5 rotate-45 border border-[#C8321D]" />
          <span className="h-px w-10 bg-[#E8A79A]" />
        </div>

        <div className="mt-10 rounded-[4px] border border-[#E3E9E3] border-t border-t-[#C8321D] bg-white px-5 py-6 shadow-[0_10px_24px_-18px_rgba(48,35,30,0.32)] sm:px-8 sm:py-8">
          <form onSubmit={showSample}>
            <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <div>
                <label htmlFor="graha-place" className={LABEL_CLASS}>
                  Place
                </label>
                <input
                  id="graha-place"
                  className={INPUT_CLASS}
                  value={place}
                  onChange={(event) => setPlace(event.target.value)}
                />
              </div>
              <div>
                <label htmlFor="graha-country" className={LABEL_CLASS}>
                  Country
                </label>
                <input
                  id="graha-country"
                  className={INPUT_CLASS}
                  value={country}
                  onChange={(event) => setCountry(event.target.value)}
                />
              </div>
              <div className="sm:col-start-1">
                <label htmlFor="graha-chart-style" className={LABEL_CLASS}>
                  Chart Style
                </label>
                <select
                  id="graha-chart-style"
                  className={INPUT_CLASS}
                  value={chartStyle}
                  onChange={(event) =>
                    setChartStyle(
                      event.target.value === "north" ? "north" : "south"
                    )
                  }
                >
                  <option value="south">South Indian</option>
                  <option value="north">North Indian</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="mt-3 h-11 rounded-[2px] border border-[#E8A79A] bg-white px-5 text-sm font-semibold uppercase tracking-[0.08em] text-[#C8321D] transition-colors hover:border-[#C8321D] hover:bg-[#FFF8F3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8321D]"
            >
              Show Sample
            </button>
          </form>

          <div ref={resultRef} className="scroll-mt-24">
            <p className="mt-4 text-base leading-relaxed text-[#6B5A4E]">
              Sample reference: 23 Nov 2026, 17:48 at {place || "Chennai"},{" "}
              {country || "India"} · UTC+5:30
            </p>

            <div
              aria-label="Choose rāśi chart style"
              className="mt-3 flex flex-wrap gap-2"
              role="group"
            >
              <button
                type="button"
                aria-pressed={chartStyle === "south"}
                onClick={() => setChartStyle("south")}
                className={`rounded-[2px] px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8321D] ${
                  chartStyle === "south"
                    ? "bg-[#C8321D] text-white"
                    : "border border-[#D8E5D9] bg-[#F6FAF7] text-[#30231E]"
                }`}
              >
                South Indian style
              </button>
              <button
                type="button"
                aria-pressed={chartStyle === "north"}
                onClick={() => setChartStyle("north")}
                className={`rounded-[2px] px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8321D] ${
                  chartStyle === "north"
                    ? "bg-[#C8321D] text-white"
                    : "border border-[#D8E5D9] bg-[#F6FAF7] text-[#30231E]"
                }`}
              >
                North Indian style
              </button>
            </div>

            <div className="mt-4">
              <RasiChart style={chartStyle} />
              <p className="mt-2 text-xs leading-5 text-[#6B5A4E]">
                Rāśi chart (D1), {chartStyle === "south" ? "South" : "North"} Indian
                style. The chart signs keep their traditional layout; Lagna is
                marked, and (R) denotes a retrograde graha.
              </p>
            </div>

            <div className="mt-7">
              <h2 className="mb-3 text-sm font-medium uppercase tracking-[0.12em] text-[#A09A96]">
                Graha Positions
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse text-left text-sm text-[#30231E]">
                  <thead>
                    <tr className="border-b border-[#E8A79A] text-xs font-semibold uppercase tracking-[0.1em] text-[#C8321D]">
                      <th className="py-4 pr-3">Graha</th>
                      <th className="px-3 py-4">Rāśi</th>
                      <th className="px-3 py-4">Degree</th>
                      <th className="px-3 py-4">Nakṣatra</th>
                      <th className="px-3 py-4">Pāda</th>
                      <th className="px-3 py-4">Retrograde</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SAMPLE_GRAHA_POSITIONS.map((position) => (
                      <tr
                        key={position.graha}
                        className="border-b border-[#E4ECE4]"
                      >
                        <th scope="row" className="py-3.5 pr-3 text-left font-normal">
                          {position.graha}
                        </th>
                        <td className="px-3 py-3.5">{position.rasi}</td>
                        <td className="whitespace-nowrap px-3 py-3.5 tabular-nums">
                          {position.degree}
                        </td>
                        <td className="px-3 py-3.5">{position.nakshatra}</td>
                        <td className="px-3 py-3.5">{position.pada}</td>
                        <td className="px-3 py-3.5">{position.retrograde}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <p className="mt-6 rounded-[4px] border border-[#F0D8C8] bg-[#FFF9F2] px-4 py-4 text-center text-base font-semibold text-[#C8321D]">
              We wish you all the best, May Kālikā bless you!
            </p>
            <p className="mt-3 text-xs leading-5 text-[#6B5A4E]">
              These planetary positions are illustrative sample data and are not
              updated live. The current build has no connected ephemeris
              calculation; changing the place does not recalculate the displayed
              positions.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
