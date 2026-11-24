import { Flame } from "lucide-react";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

export function NitiShastraSection() {
  return (
    <section
      className="mx-auto w-full max-w-[1106px] rounded-2xl border border-[#CFE3D2] bg-[#F6FBF5] p-4 shadow-[0_10px_30px_-20px_rgba(48,35,30,0.28)] sm:p-5"
      style={{ fontFamily: SERIF_FONT }}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Flame className="size-3.5 shrink-0 text-[#C8321D]" aria-hidden="true" />
          <h2 className="text-sm font-bold uppercase tracking-[0.1em] text-[#C8321D] sm:text-base">
            NĪTI ŚĀSTRA · DAILY REFLECTION
          </h2>
          <span className="text-xs text-[#2F6B4F]">Adhyāya 2 · Śloka 3</span>
        </div>

        <button
          type="button"
          className="self-start rounded-full border border-[#2F6B4F]/40 px-3 py-1 text-xs font-semibold text-[#2F6B4F] transition-colors hover:bg-[#2F6B4F]/5 sm:self-auto"
        >
          Another Shloka
        </button>
      </div>

      <p className="mt-4 text-base font-medium leading-relaxed text-[#C8321D] sm:text-xl">
        आपदर्थे धनं रक्षेद् दारान् रक्षेद् धनैरपि। आत्मानं सततं रक्षेद् दारैरपि धनैरपि॥
      </p>

      <p className="mt-2 text-xs leading-relaxed text-[#30231E] sm:text-sm">
        Learning, charity, noble conduct, knowledge and humility — these qualities are especially praiseworthy in a person.
      </p>

      <div className="mt-4 border-t border-dotted border-[#C8321D]/30 pt-3 text-right">
        <p className="text-xs font-semibold text-[#C8321D] sm:text-sm">Śubham Bhavatu</p>
      </div>
    </section>
  );
}
