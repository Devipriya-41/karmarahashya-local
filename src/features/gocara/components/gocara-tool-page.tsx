const SERIF_FONT = "Georgia, 'Times New Roman', serif";

interface GocaraToolPageProps {
  title: string;
  description: string;
}

export function GocaraToolPage({ title, description }: GocaraToolPageProps) {
  return (
    <section className="w-full bg-[#FFFEFA] px-4 py-10 sm:px-6 sm:py-14">
      <div
        className="mx-auto w-full max-w-[1026px]"
        style={{ fontFamily: SERIF_FONT }}
      >
        <h1 className="text-center text-[30px] font-bold leading-tight text-[#C8321D] sm:text-[38px] lg:text-[44px]">
          {title}
        </h1>

        <div
          aria-hidden="true"
          className="mx-auto mt-5 flex items-center justify-center gap-3"
        >
          <span className="h-px w-12 bg-[#C8321D]/50" />
          <span className="size-1.5 rotate-45 border border-[#C8321D]" />
          <span className="h-px w-12 bg-[#C8321D]/50" />
        </div>

        <div className="mt-8 rounded-[6px] border border-[#E2DED9] border-t-2 border-t-[#C8321D] bg-white px-6 py-8 shadow-[0_18px_40px_-28px_rgba(48,35,30,0.45)] sm:px-10 sm:py-10">
          <p className="text-center text-[16px] leading-relaxed text-[#30231E] sm:text-[18px]">
            {description}
          </p>
          <p
            role="status"
            className="mt-6 text-center text-[13px] leading-relaxed text-[#8E8682]"
          >
            Detailed transit calculations are not connected in this build yet.
          </p>
        </div>
      </div>
    </section>
  );
}
