import type { Metadata } from "next";
import { DoshaForm } from "@/features/birth-chart/components/dosha-form";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

export const metadata: Metadata = {
  title: "Doṣa Analysis | KarmaRahasya",
  description:
    "Analyse the doṣas active in a Vedic birth chart from your birth details.",
};

export default function DoshaPage() {
  return (
    <section className="w-full bg-[#FFFEFA] px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto w-full max-w-[1026px]" style={{ fontFamily: SERIF_FONT }}>
        <h1 className="text-center text-[26px] font-bold leading-tight text-[#C8321D] sm:text-[32px] lg:text-[38px]">
          Doṣa Analysis
        </h1>

        <div
          aria-hidden="true"
          className="mx-auto mt-5 flex items-center justify-center gap-3"
        >
          <span className="h-px w-12 bg-[#C8321D]" />
          <span className="size-1.5 rotate-45 bg-[#C8321D]" />
          <span className="h-px w-12 bg-[#C8321D]" />
        </div>

        <DoshaForm />
      </div>
    </section>
  );
}
