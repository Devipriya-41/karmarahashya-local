import type { Metadata } from "next";
import { SubhaMuhurtaForm } from "@/features/muhurta/components/subha-muhurta-form";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

export const metadata: Metadata = {
  title: "Find Subha Muhurta | KarmaRahasya",
  description:
    "Find auspicious days and hours based on your janma nakṣatra and candra rāśi.",
};

export default function SubhaMuhurtaPage() {
  return (
    <section className="w-full bg-[#FFFEFA] px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto w-full max-w-[1026px]" style={{ fontFamily: SERIF_FONT }}>
        <h1 className="text-center text-[30px] font-bold leading-tight text-[#C8321D] sm:text-[38px] lg:text-[44px]">
          Find Subha Muhurta
        </h1>

        <div
          aria-hidden="true"
          className="mx-auto mt-5 flex items-center justify-center gap-3"
        >
          <span className="h-px w-12 bg-[#C8321D]/50" />
          <span className="size-1.5 rotate-45 border border-[#C8321D]" />
          <span className="h-px w-12 bg-[#C8321D]/50" />
        </div>

        <SubhaMuhurtaForm />
      </div>
    </section>
  );
}
