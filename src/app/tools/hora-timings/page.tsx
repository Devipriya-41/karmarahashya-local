import type { Metadata } from "next";
import { HoraTimingsPanel } from "@/features/hora/components/hora-timings-panel";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

export const metadata: Metadata = {
  title: "Hora Timings | KarmaRahasya",
  description:
    "Day and night planetary horā sequences for your place, with the current horā and rising lagna.",
};

export default function HoraTimingsPage() {
  return (
    <section className="w-full bg-[#FFFEFA] px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto w-full max-w-[1026px]" style={{ fontFamily: SERIF_FONT }}>
        <h1 className="text-center text-[30px] font-bold leading-tight text-[#C8321D] sm:text-[38px] lg:text-[44px]">
          Hora Timings
        </h1>

        <div
          aria-hidden="true"
          className="mx-auto mt-5 flex items-center justify-center gap-3"
        >
          <span className="h-px w-12 bg-[#C8321D]/50" />
          <span className="size-1.5 rotate-45 border border-[#C8321D]" />
          <span className="h-px w-12 bg-[#C8321D]/50" />
        </div>

        <HoraTimingsPanel />
      </div>
    </section>
  );
}
