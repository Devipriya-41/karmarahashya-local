"use client";

export type ChartStyle = "south" | "north";

const SOUTH_INDIAN_CELLS = [
  ["Mīna", "Śani (R)", "Meṣa", "Candra", "Vṛṣabha", "Lagna", "Mithuna", ""],
  ["Kumbha", "Rāhu (R)", "", "", "", "", "Karka", ""],
  ["Makara", "", "", "", "", "", "Siṃha", "Ma · Gu · Ke (R)"],
  ["Dhanu", "", "Vṛścika", "Sūrya", "Tulā", "Bu · Śu", "Kanyā", ""],
] as const;

const NORTH_INDIAN_LABELS = [
  { x: 200, y: 58, rasi: "Meṣa", planets: "Candra" },
  { x: 300, y: 108, rasi: "Vṛṣabha", planets: "Lagna" },
  { x: 342, y: 200, rasi: "Mithuna", planets: "" },
  { x: 300, y: 292, rasi: "Karka", planets: "" },
  { x: 200, y: 342, rasi: "Siṃha", planets: "Ma · Gu · Ke (R)" },
  { x: 100, y: 292, rasi: "Kanyā", planets: "" },
  { x: 58, y: 200, rasi: "Tulā", planets: "Bu · Śu" },
  { x: 100, y: 108, rasi: "Vṛścika", planets: "Sūrya" },
  { x: 200, y: 122, rasi: "Dhanu", planets: "" },
  { x: 278, y: 200, rasi: "Makara", planets: "" },
  { x: 200, y: 278, rasi: "Kumbha", planets: "Rāhu (R)" },
  { x: 122, y: 200, rasi: "Mīna", planets: "Śani (R)" },
] as const;

function SouthIndianChart() {
  return (
    <div
      aria-label="South Indian style sample rāśi chart"
      className="mr-auto grid aspect-[1.52] w-full max-w-[300px] grid-cols-4 grid-rows-4 border border-[#8A8A7B] bg-white"
      role="img"
    >
      {SOUTH_INDIAN_CELLS.flatMap((row, rowIndex) =>
        Array.from({ length: 4 }, (_, columnIndex) => {
          const labelIndex = columnIndex * 2;
          const rasi = row[labelIndex];
          const planets = row[labelIndex + 1];
          const isCenter =
            rowIndex > 0 && rowIndex < 3 && columnIndex > 0 && columnIndex < 3;

          if (isCenter) return null;

          return (
            <div
              key={`${rowIndex}-${columnIndex}`}
              className="flex min-h-0 flex-col justify-between overflow-hidden border border-[#C7DCCB] p-1.5 text-[10px] leading-[1.1] text-[#30231E]"
            >
              <span className="text-[10px] text-[#7A6F6B]">{rasi}</span>
              <span className="break-words text-center font-medium text-[#C8321D]">
                {planets}
              </span>
            </div>
          );
        })
      )}
      <div className="col-start-2 col-end-4 row-start-2 row-end-4 flex flex-col items-center justify-center border border-[#C7DCCB] bg-[#FFFDF8] p-2 text-center">
        <span className="text-[11px] font-semibold text-[#C8321D]">
          Sample Rāśi · D1
        </span>
        <span className="mt-1 text-[10px] text-[#6B5A4E]">
          Illustrative placements
        </span>
      </div>
    </div>
  );
}

function NorthIndianChart() {
  return (
    <svg
      aria-label="North Indian style sample rāśi chart"
      className="mr-auto block aspect-square w-full max-w-[300px] bg-white"
      role="img"
      viewBox="0 0 400 400"
    >
      <rect x="10" y="10" width="380" height="380" fill="white" stroke="#8A8A7B" />
      <path d="M200 10 390 200 200 390 10 200Z" fill="none" stroke="#C7DCCB" />
      <path
        d="M10 10 200 200 390 10M390 390 200 200 10 390"
        fill="none"
        stroke="#C7DCCB"
      />
      {NORTH_INDIAN_LABELS.map(({ x, y, rasi, planets }) => (
        <text
          key={rasi}
          textAnchor="middle"
          x={x}
          y={y}
          className="fill-[#30231E] text-[14px]"
        >
          <tspan x={x} dy="0" className="fill-[#7A6F6B] text-[12px]">
            {rasi}
          </tspan>
          {planets ? (
            <tspan x={x} dy="14" className="fill-[#C8321D] text-[12px]">
              {planets}
            </tspan>
          ) : null}
        </text>
      ))}
      <text
        x="200"
        y="205"
        textAnchor="middle"
        className="fill-[#C8321D] text-[15px] font-semibold"
      >
        Sample D1
      </text>
    </svg>
  );
}

export function RasiChart({ style }: { style: ChartStyle }) {
  return style === "south" ? <SouthIndianChart /> : <NorthIndianChart />;
}
