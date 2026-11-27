"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import {
  BLESSING_TEXT,
  CALCULATION_NOTE,
  COUNTRY_OPTIONS,
  CURRENT_HORA_TEXT,
  DAY_HORA_ROWS,
  DAY_TEXT,
  LAGNA_TEXT,
  NIGHT_HORA_ROWS,
  type HoraTimingRow,
} from "@/features/hora/data/hora-timings-data";

const INPUT_CLASS =
  "h-[46px] w-full rounded-[4px] border border-[#D8D4D3] bg-white px-4 text-[13px] text-[#30231E] outline-none transition-colors placeholder:text-[#9F9995] focus-visible:border-[#C8321D] focus-visible:ring-2 focus-visible:ring-[#C8321D]/20";

const COUNTRY_SELECT_CLASS =
  "h-[46px] w-full rounded-[4px] border border-[#D8D4D3] bg-[#F6FAF7] px-4 text-[13px] text-[#30231E] outline-none transition-colors focus-visible:border-[#C8321D] focus-visible:ring-2 focus-visible:ring-[#C8321D]/20";

const COUNTRY_OPTION_STYLE: React.CSSProperties = {
  backgroundColor: "#F6FAF7",
  color: "#30231E",
};

const LABEL_CLASS =
  "block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#30231E]";

const SELECT_INDICATOR_CLASS =
  "pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#D9A94F]";

const SHOW_NOW_CLASS =
  "inline-flex h-[40px] items-center justify-center rounded-[4px] border border-[#C8321D] bg-white px-7 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C8321D] shadow-[0_2px_6px_rgba(48,35,30,0.10)] transition-colors hover:bg-[#FFF4EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]";

const LEARN_MORE_CLASS =
  "inline-flex h-[24px] items-center justify-center rounded-[3px] border border-[#E2A88F] bg-[#FFF3EE] px-2 text-[10px] font-semibold text-[#C8321D] shadow-[0_1px_2px_rgba(48,35,30,0.12)] transition-colors hover:bg-[#FFE7DD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]";

function LearnMoreButton({
  label,
  onClick,
}: {
  label: string;
  onClick: (label: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onClick(label)}
      aria-label={`Learn more about ${label} horā`}
      className={LEARN_MORE_CLASS}
    >
      Learn More
    </button>
  );
}

function HoraTable({
  title,
  rows,
  onLearnMore,
}: {
  title: string;
  rows: HoraTimingRow[];
  onLearnMore: (label: string) => void;
}) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#5F5350]">
        {title}
      </h2>
      <div className="overflow-x-auto rounded-[4px] border border-[#E6E0DA]">
        <table
          aria-label={title}
          className="w-full min-w-[640px] border-collapse text-left text-[12px] leading-5 text-[#30231E]"
        >
          <thead>
            <tr className="border-b border-[#E5E0DA] bg-[#FCFAF7] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C8321D]">
              <th scope="col" className="w-[46px] px-3 py-2.5">
                #
              </th>
              <th scope="col" className="w-[30%] px-3 py-2.5">
                Horā Lord
              </th>
              <th scope="col" className="w-[16%] px-3 py-2.5">
                From
              </th>
              <th scope="col" className="w-[16%] px-3 py-2.5">
                To
              </th>
              <th scope="col" className="px-3 py-2.5 text-right">
                Details
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.number}>
                <td className="border-t border-[#EBE6E1] px-3 py-2 tabular-nums">
                  {row.number}
                </td>
                <td className="border-t border-[#EBE6E1] px-3 py-2">
                  {row.lord}
                </td>
                <td className="border-t border-[#EBE6E1] px-3 py-2 tabular-nums">
                  {row.from}
                </td>
                <td className="border-t border-[#EBE6E1] px-3 py-2 tabular-nums">
                  {row.to}
                </td>
                <td className="border-t border-[#EBE6E1] px-3 py-2 text-right">
                  <LearnMoreButton label={row.lord} onClick={onLearnMore} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function HoraTimingsPanel() {
  const [countryCode, setCountryCode] = React.useState("IN");
  const [city, setCity] = React.useState("Chennai");
  const [status, setStatus] = React.useState("");

  const handleShowNow = () => {
    if (!city.trim()) {
      setStatus("Please enter a city or town.");
      return;
    }

    setStatus(
      "Live Hora calculation is not connected in this build. The reference schedule shown is for Chennai, India."
    );
  };

  const handleLearnMore = (label: string) => {
    setStatus(`Detailed notes for ${label} horā are not available in this build.`);
  };

  return (
    <div className="mt-8 overflow-clip rounded-[6px] border border-[#E2DED9] border-t-2 border-t-[#C8321D] bg-white px-5 py-6 shadow-[0_18px_40px_-28px_rgba(48,35,30,0.45)] sm:px-8 sm:py-8">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="hora-country" className={LABEL_CLASS}>
            Country
          </label>
          <div className="relative mt-2">
            <select
              id="hora-country"
              name="country"
              value={countryCode}
              onChange={(event) => setCountryCode(event.target.value)}
              className={`${COUNTRY_SELECT_CLASS} appearance-none pr-10`}
            >
              {COUNTRY_OPTIONS.map((option) => (
                <option
                  key={option.code}
                  value={option.code}
                  style={COUNTRY_OPTION_STYLE}
                >
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className={SELECT_INDICATOR_CLASS} aria-hidden="true" />
          </div>
        </div>

        <div>
          <label htmlFor="hora-city" className={LABEL_CLASS}>
            City / Town
          </label>
          <input
            id="hora-city"
            name="city"
            type="text"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            className={`mt-2 ${INPUT_CLASS}`}
            placeholder="City or town"
          />
        </div>
      </div>

      <div className="mt-5">
        <button type="button" onClick={handleShowNow} className={SHOW_NOW_CLASS}>
          Show Now
        </button>
      </div>

      <div className="mt-7">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className="text-[13px] font-semibold leading-6 text-[#30231E] sm:text-[14px]">
            {CURRENT_HORA_TEXT}
          </p>
          <LearnMoreButton label="Guru" onClick={handleLearnMore} />
        </div>
        <p className="mt-2 text-[12px] leading-6 text-[#6B5A4E] sm:text-[13px]">
          {LAGNA_TEXT}
        </p>
        <p className="mt-1 text-[12px] leading-6 text-[#6B5A4E] sm:text-[13px]">
          {DAY_TEXT}
        </p>
        {status ? (
          <p role="status" className="mt-3 text-[11px] leading-5 text-[#7A6F6B]">
            {status}
          </p>
        ) : null}
      </div>

      <HoraTable
        title="Day Horas. Sunrise to Sunset"
        rows={DAY_HORA_ROWS}
        onLearnMore={handleLearnMore}
      />
      <HoraTable
        title="Night Horas. Sunset to Next Sunrise"
        rows={NIGHT_HORA_ROWS}
        onLearnMore={handleLearnMore}
      />

      <div className="mt-8 rounded-[4px] border border-[#EBC98F] bg-[#FFF7E8] px-4 py-4 text-center">
        <p className="text-[13px] font-bold text-[#C8321D] sm:text-[14px]">
          {BLESSING_TEXT}
        </p>
      </div>
      <p className="mx-auto mt-4 max-w-[900px] text-center text-[11px] leading-5 text-[#7A6F6B] sm:text-[12px]">
        {CALCULATION_NOTE}
      </p>
    </div>
  );
}
