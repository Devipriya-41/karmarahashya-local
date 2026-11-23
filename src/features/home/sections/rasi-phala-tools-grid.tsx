const CARD =
  "h-full rounded-[4px] border border-[#D8D4D3] border-t-2 border-t-[#C9311D] bg-white px-5 py-5 shadow-[0_10px_30px_-26px_rgba(48,35,30,0.35)] sm:px-6 sm:py-6";

const CARD_TITLE = "text-[15px] font-bold text-[#C8321D] sm:text-base";
const CARD_BODY = "mt-2 text-sm leading-6 text-[#7A6F6B]";

const RASI_PHALA_TOOLS = [
  {
    title: "Birth Chart (Jātaka)",
    description:
      "Cast your Vedic birth chart (Rāśi D1 and Navāṁśa D9) with planetary positions, lagna, daśā-bhukti sequence, and classical house judgments.",
  },
  {
    title: "Nakṣatra Finder",
    description:
      "Determine your Janma Nakṣatra, pāda, lord, gana, yoni, and rāśi — including date-only analysis when exact birth time is unrecorded.",
  },
  {
    title: "Today’s Planetary Positions",
    description:
      "View real-time sidereal graha positions and today’s South Indian rāśi cakra updated dynamically.",
  },
  {
    title: "Horā Timings",
    description:
      "Day and night planetary horā sequences calculated from true astronomical sunrise and sunset for your exact location.",
  },
  {
    title: "Marriage Compatibility",
    description:
      "Authentic marriage matching evaluated across classical compatibility factors (Kūṭas) with thorough point-by-point analysis.",
  },
  {
    title: "Doṣa Analysis",
    description:
      "Rigorous evaluation of Kuja (Maṅgala) doṣa, Kalatra Doṣa, and placement conditions with verified classical rules.",
  },
];

export function RasiPhalaToolsGrid() {
  return (
    <div className="mx-auto w-full max-w-[1106px]">
      <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2">
        {RASI_PHALA_TOOLS.map((tool) => (
          <div key={tool.title} className={CARD}>
            <h3 className={CARD_TITLE}>{tool.title}</h3>
            <p className={CARD_BODY}>{tool.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
