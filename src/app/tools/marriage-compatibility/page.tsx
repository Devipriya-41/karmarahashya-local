import { LotusDivider } from "@/shared/components/lotus-divider";
import type { Metadata } from "next";
import { MarriageCompatibilityForm } from "@/features/compatibility/components/marriage-compatibility-form";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

export const metadata: Metadata = {
  title: "Marriage Compatibility | KarmaRahasya",
  description:
    "Compare two Vedic birth charts for classical marriage compatibility factors (kūṭas).",
};

export default function MarriageCompatibilityPage() {
  return (
    <section className="w-full bg-[#FFFEFA] px-4 py-10 sm:px-6 sm:py-14">
      <div
        className="mx-auto w-full max-w-[1160px]"
        style={{ fontFamily: SERIF_FONT }}
      >
        <h1 className="text-center text-[30px] font-bold leading-tight text-[#C8321D] sm:text-[38px] lg:text-[44px]">
          Marriage Compatibility
        </h1>

        <LotusDivider
          className="mx-auto mt-5 flex items-center justify-center gap-3"
          lineClassName="h-px w-12 bg-[#C8321D]/50"
        />

        <MarriageCompatibilityForm />
      </div>
    </section>
  );
}
