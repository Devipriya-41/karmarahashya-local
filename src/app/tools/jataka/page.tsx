import type { Metadata } from "next";
import { LotusDivider } from "@/shared/components/lotus-divider";
import { JatakaForm } from "@/features/birth-chart/components/jataka-form";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

export const metadata: Metadata = {
  title: "Birth Chart Generator (Jātaka) | KarmaRahasya",
  description:
    "Cast your Vedic birth chart (Jātaka) from your birth date, time and place.",
};

export default function JatakaPage() {
  return (
    <section className="w-full bg-[#FFFEFA] px-4 py-10 sm:px-6 sm:py-12">
      <div className="mx-auto w-full max-w-[1026px]" style={{ fontFamily: SERIF_FONT }}>
        <h1 className="text-center text-[26px] font-bold leading-tight text-[#C8321D] sm:text-[32px] lg:text-[38px]">
          Birth Chart Generator (Jātaka)
        </h1>

        <LotusDivider
          className="mx-auto mt-5 flex items-center justify-center gap-2"
          lineClassName="h-px w-8 bg-[#C8321D]"
        />

        <JatakaForm />
      </div>
    </section>
  );
}
