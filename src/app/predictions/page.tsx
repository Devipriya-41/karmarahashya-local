import type { Metadata } from "next";
import { LotusDivider } from "@/shared/components/lotus-divider";
import { PredictionForm } from "@/features/birth-chart/components/prediction-form";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

export const metadata: Metadata = {
  title: "Predictions | KarmaRahasya",
  description:
    "Enter your birth details for a scripturally grounded Vedic reading.",
};


export default function PredictionsPage() {
  return (
    <section className="w-full bg-[#FFFEFA] px-4 py-10 sm:px-6 sm:py-12">
      <div
        className="mx-auto w-full max-w-[1026px]"
        style={{ fontFamily: SERIF_FONT }}
      >
        <h1 className="text-center text-[26px] font-bold leading-tight text-[#C8321D] sm:text-[32px] lg:text-[38px]">
          Predictions
        </h1>

        <p className="mx-auto mt-4 max-w-[760px] text-center text-sm leading-7 text-[#6B5A4E] sm:text-base">
          Enter your birth details to receive a reading grounded in your Vedic
          chart and the Jyotiṣa scriptures.
        </p>

        <LotusDivider
          className="mx-auto mt-5 flex items-center justify-center gap-2"
          lineClassName="h-px w-8 bg-[#C8321D]"
        />

        <PredictionForm />
      </div>
    </section>
  );
}
