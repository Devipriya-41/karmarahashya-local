import type { CSSProperties } from "react";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

const COSMIC_SKY = {
  backgroundImage:
    "radial-gradient(rgba(255,255,255,0.8) 1px, transparent 1.5px), radial-gradient(circle at 74% 24%, rgba(212,166,74,0.45), transparent 48%), linear-gradient(155deg, #0A1024 0%, #1B2445 55%, #352048 100%)",
  backgroundSize: "26px 26px, auto, auto",
};

const SACRED_LAMP = {
  backgroundImage:
    "radial-gradient(circle at 50% 72%, rgba(255,196,104,0.9) 0%, rgba(226,112,42,0.4) 26%, transparent 58%), linear-gradient(155deg, #3A1B10 0%, #7A3115 55%, #B8551F 100%)",
};

const TEMPLE_TONES = {
  backgroundImage:
    "repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0 2px, transparent 2px 28px), radial-gradient(circle at 72% 28%, rgba(212,166,74,0.55), transparent 45%), linear-gradient(160deg, #16312A 0%, #2E5142 55%, #6B5636 100%)",
};

type FeatureCardProps = {
  title: string;
  description: string;
  background: CSSProperties;
  className?: string;
};

function FeatureCard({ title, description, background, className = "" }: FeatureCardProps) {
  return (
    <article
      className={`relative isolate overflow-hidden rounded-2xl shadow-[0_10px_30px_-20px_rgba(48,35,30,0.4)] ${className}`}
      style={background}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
      />
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
        <h3
          className="text-lg font-bold text-white sm:text-xl"
          style={{ fontFamily: SERIF_FONT }}
        >
          {title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-white/85 sm:text-sm">
          {description}
        </p>
      </div>
    </article>
  );
}

export function VedangaJyotishaSection() {
  return (
    <section className="mx-auto w-full max-w-[1106px]">
      <div className="mb-6">
        <h2
          className="text-2xl font-bold leading-tight text-[#30231E] sm:text-3xl"
          style={{ fontFamily: SERIF_FONT }}
        >
          VEDāṅGA JYOTIṣA FROM THE ŚāSTRA
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#6B5A4E] sm:text-base">
          Every calculation and planetary judgment on this platform is derived strictly from
          classical principles of Vedāṅga Jyotiṣa. We present authentic astrological evaluations
          in clear, plain language.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-5">
        <FeatureCard
          title="Birth Chart (Jātaka)"
          description="A classical map of planetary positions at birth, read through the śāstric framework."
          background={COSMIC_SKY}
          className="min-h-[300px] md:min-h-[420px]"
        />

        <div className="grid gap-4">
          <FeatureCard
            title="Śubha Muhūrta"
            description="Choose an auspicious moment for meaningful new beginnings."
            background={SACRED_LAMP}
            className="min-h-[200px]"
          />

          <FeatureCard
            title="Gocara Phala"
            description="Understand planetary transits and their influence on your chart."
            background={TEMPLE_TONES}
            className="min-h-[200px]"
          />
        </div>
      </div>
    </section>
  );
}
