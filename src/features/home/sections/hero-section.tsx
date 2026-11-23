export function HeroSection() {
  return (
    <section className="flex h-[166px] w-full flex-col items-center justify-center bg-[#24201E] px-4 text-center sm:h-[260px] lg:h-[339px]">
      <h1
        className="text-2xl font-medium leading-tight tracking-[0.03em] text-[#F5F0E8] sm:text-4xl lg:text-5xl"
        style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
      >
        <span className="block">KARMARAHASYA —</span>
        <span className="mt-2 block">VEDāṅGA JYOTIṣA ŚāSTRA</span>
      </h1>
      <div aria-hidden="true" className="mt-5 h-px w-16 bg-[#C83B25]" />
    </section>
  );
}
