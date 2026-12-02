"use client";

import Link from "next/link";
import { useState } from "react";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

const SECTION_TITLE =
  "text-xs font-semibold uppercase tracking-[0.16em] text-[#C9311D] sm:text-sm";
const BODY = "text-sm leading-7 text-[#7A6F6B]";

const SPIRITUAL_PRACTICES = [
  {
    label: "Prayer",
    description:
      "Sincere prayer (prārthanā) turns the mind from complaint toward surrender, inviting grace to soften what effort alone cannot reach.",
  },
  {
    label: "Mantra",
    description:
      "Steady japa of a chosen mantra calms the breath and the mind, and is traditionally held to purify the subtle body and protect the seeker in unsettled periods.",
  },
  {
    label: "Charity",
    description:
      "Dāna, given according to one’s means and without expectation, loosens the grip of greed and redirects the fruit of action toward the welfare of others.",
  },
  {
    label: "Self-discipline",
    description:
      "Vrata — restraint in food, speech, and habit — is the classical remedy for a scattered life; discipline is the ground on which grace is said to act.",
  },
  {
    label: "Compassion",
    description:
      "Ahiṃsā and kindness toward all beings dissolve the isolation that hardship breeds, and are counted among the highest forms of propitiation.",
  },
];

const GRAHA_REFERENCE = [
  { name: "Sūrya · Sun", meaning: "Ātman, vitality, authority, and the father." },
  { name: "Candra · Moon", meaning: "Mind, emotion, nourishment, and the mother." },
  { name: "Maṅgala · Mars", meaning: "Courage, effort, conflict, and physical strength." },
  { name: "Budha · Mercury", meaning: "Intellect, speech, learning, and commerce." },
  { name: "Guru · Jupiter", meaning: "Wisdom, dharma, teachers, and expansion." },
  { name: "Śukra · Venus", meaning: "Harmony, devotion, relationship, and refinement." },
  { name: "Śani · Saturn", meaning: "Discipline, endurance, delay, and responsibility." },
  { name: "Rāhu", meaning: "Ambition, hunger, illusion, and the unfamiliar." },
  { name: "Ketu", meaning: "Detachment, renunciation, insight, and dissolution." },
];

const RASI_GRID = [
  { name: "Mesha", english: "Aries", symbol: "\u2648\uFE0E" },
  { name: "Vrishabha", english: "Taurus", symbol: "\u2649\uFE0E" },
  { name: "Mithuna", english: "Gemini", symbol: "\u264A\uFE0E" },
  { name: "Karka", english: "Cancer", symbol: "\u264B\uFE0E" },
  { name: "Simha", english: "Leo", symbol: "\u264C\uFE0E" },
  { name: "Kanya", english: "Virgo", symbol: "\u264D\uFE0E" },
  { name: "Tula", english: "Libra", symbol: "\u264E\uFE0E" },
  { name: "Vrischika", english: "Scorpio", symbol: "\u264F\uFE0E" },
  { name: "Dhanus", english: "Sagittarius", symbol: "\u2650\uFE0E" },
  { name: "Makara", english: "Capricorn", symbol: "\u2651\uFE0E" },
  { name: "Kumbha", english: "Aquarius", symbol: "\u2652\uFE0E" },
  { name: "Mina", english: "Pisces", symbol: "\u2653\uFE0E" },
];

export function TodaysRasiPhalaSection() {
  const [selectedRasi, setSelectedRasi] = useState("Mesha");

  return (
    <div
      className="mx-auto w-full max-w-[1106px] rounded-2xl border border-[#E3A499]/70 border-t-2 border-t-[#C9311D] bg-[#F6FAF7] px-5 py-6 shadow-[0_10px_30px_-20px_rgba(48,35,30,0.28)] sm:px-10 sm:py-8"
      style={{ fontFamily: SERIF_FONT }}
    >
      <h2 className="mb-4 text-base font-bold uppercase tracking-[0.08em] text-[#C8321D] sm:text-lg">
        TODAY’S RĀŚI PHALA
      </h2>

      <p className="max-w-4xl text-sm leading-7 text-[#8E8682] sm:text-base">
        Daily insights for your Moon sign, interpreted from authentic classical planetary transits (Gocara) with scriptural remedies.
      </p>

      <p className="mt-3 text-sm leading-7 text-[#8E8682]">
           <span className="text-[#C8321D] tracking-[2px]">Your Location</span>
            (the day is reckoned from your local sunrise)
      </p>

      <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[#8E8682]">
        <span>
          <span className="text-[#231815] font-semibold">Chennai, India</span>
          {" · IST · from your device’s time zone"}
        </span>
        <button
          type="button"
          className="inline-flex shrink-0 items-center rounded-sm border border-[#D8D4D3] px-3 py-1 text-[13px] font-semibold text-[#C9311D] transition-colors duration-200 hover:border-[#C8321D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8321D]"
        >
          Change location
        </button>
      </p>

       <p className="mt-3 text-sm leading-7 text-[#8E8682]">
        <span className="text-[#C8321D] tracking-[2px]">Your Janma Rāśi </span>
         (the Moon’s sign at your birth) 
       </p>

      <div
        role="group"
        aria-label="Select your Janma Rāśi"
        className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6"
      >
        {RASI_GRID.map((rasi) => {
          const isSelected = selectedRasi === rasi.name;

          return (
            <button
              key={rasi.name}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedRasi(rasi.name)}
              className={`flex h-full flex-col items-center justify-center gap-1 rounded-[4px] border px-2 py-3 text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9311D] ${
                isSelected
                  ? "border-[#C9311D] bg-[#FBF4EE]"
                  : "border-[#D8D4D3] bg-[#FBFCFB] hover:border-[#C9B3AC] hover:bg-[#F7FAF7]"
              }`}
            >
              <span aria-hidden="true" className="text-[22px] leading-none text-[#C9311D]">
                {rasi.symbol}
              </span>
              <span className="text-[13px] font-bold leading-tight text-[#231815] sm:text-sm">
                {rasi.name}
              </span>
              <span className="text-[10px] leading-tight text-[#6B5A4E] sm:text-[11px]">
                {rasi.english}
              </span>
            </button>
          );
        })}
      </div>

      {/* <div className="mt-6 overflow-hidden rounded-xl border border-[#D8D4D3] bg-white shadow-[0_10px_30px_-26px_rgba(48,35,30,0.35)]">
        <div className="border-b border-[#D8D4D3] px-5 py-5 sm:px-7 sm:py-6">
          <h3 className={SECTION_TITLE}>Planetary Influence and Karma</h3>
          <p className={`mt-2.5 ${BODY}`}>
            Karma is the accumulated fruit of intention and action, and the grahas are the
            instrument through which that fruit ripens at its appointed time. A planet does not
            manufacture suffering; it marks the season in which a particular karmic seed comes to
            maturity. This is why the same transit may coincide with hardship for one person and
            opportunity for another — the planets describe the timing, while karma describes the
            harvest. Jyotiṣa is therefore called the eye of the Veda: it shows what is already
            present, so that it may be met with understanding rather than fear.
          </p>
        </div>

        <div className="border-b border-[#D8D4D3] px-5 py-5 sm:px-7 sm:py-6">
          <h3 className={SECTION_TITLE}>Understanding Difficult Periods</h3>
          <p className={`mt-2.5 ${BODY}`}>
            Difficult periods — whether read through daśā, gocara, or the condition of a bhāva —
            are traditionally treated as seasons of discipline rather than doom. They are said to
            test resolve, expose attachments, and turn the mind toward what is essential. Classical
            authors counsel patience (kṣamā), steadiness in duty (dharma), and restraint of speech
            and appetite during such times. The purpose attributed to them is transformation: the
            shedding of what can no longer be carried, and the strengthening of what can.
          </p>
        </div>

        <div className="border-b border-[#D8D4D3] px-5 py-5 sm:px-7 sm:py-6">
          <h3 className={SECTION_TITLE}>Spiritual Guidance</h3>
          <p className={`mt-2.5 ${BODY}`}>
            Traditional guidance meets difficulty with five steady practices:
          </p>

          <ul className="mt-3 space-y-2.5">
            {SPIRITUAL_PRACTICES.map((practice) => (
              <li key={practice.label} className="grid grid-cols-[auto_1fr] gap-x-3">
                <span
                  aria-hidden="true"
                  className="mt-[0.65em] size-1.5 shrink-0 rounded-full bg-[#C9311D]"
                />
                <p className={BODY}>
                  <span className="font-semibold text-[#C9311D]">{practice.label}</span>
                  <span className="text-[#9F9995]"> — </span>
                  {practice.description}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="px-5 py-5 sm:px-7 sm:py-6">
          <h3 className={SECTION_TITLE}>Conclusion</h3>
          <p className={`mt-2.5 ${BODY}`}>
            Planetary indications are given for reflection, awareness, and righteous action —
            never for fear or fatalism. A chart describes tendencies and timings, not verdicts. The
            tradition consistently places human effort, ethical conduct, and devotion above passive
            resignation: the grahas show the weather, but the seeker still chooses how to walk in
            it.
          </p>
        </div>
      </div> */}

      {/* <div className="mt-6 rounded-xl border border-[#D8D4D3] bg-white px-5 py-5 shadow-[0_10px_30px_-26px_rgba(48,35,30,0.35)] sm:px-7 sm:py-6">
        <h3 className={SECTION_TITLE}>Navagraha · Traditional Significations</h3>

        <dl className="mt-3">
          {GRAHA_REFERENCE.map((row, index) => (
            <div
              key={row.name}
              className={`flex flex-col gap-0.5 py-2 sm:grid sm:grid-cols-[150px_1fr] sm:items-baseline sm:gap-x-6 ${
                index < GRAHA_REFERENCE.length - 1 ? "border-b border-[#D8D4D3]" : ""
              }`}
            >
              <dt className="text-sm text-[#C9311D]">{row.name}</dt>
              <dd className="text-sm leading-6 text-[#7A6F6B]">{row.meaning}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-3 border-t border-dotted border-[#C9311D]/30 pt-3 text-xs leading-6 text-[#9F9995]">
          Significations as given in the classical Jyotiṣa texts. This card is a static reference —
          it is not a computed chart, transit, or personal reading.
        </p>
      </div> */}

      <p className="mt-6 border-t border-[#E6F1E9] pt-5 text-xs leading-6 text-[#8E8682] sm:text-sm">
        Jyotiṣa is presented here as a traditional discipline of reflection. Nothing in this
        section should be read as a prediction of specific events, a medical or financial
        instruction, or a claim that the planets punish. Where a reading is sought, it belongs with
        a qualified jyotiṣa and should be weighed alongside personal responsibility and appropriate
        expert advice.
      </p>
    </div>
  );
}

const CARD =
  "h-full rounded-[4px] border border-[#D8D4D3] border-t-2 border-t-[#C9311D] bg-white px-5 py-5 shadow-[0_10px_30px_-26px_rgba(48,35,30,0.35)] sm:px-6 sm:py-6";

const CARD_TITLE = "text-[15px] font-bold text-[#C8321D] sm:text-base";
const CARD_BODY = "mt-2 text-sm leading-6 text-[#7A6F6B]";
const CARD_LINK =
  `${CARD} block transition-shadow hover:shadow-[0_14px_34px_-22px_rgba(48,35,30,0.5)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9A94F]`;

const RASI_PHALA_TOOLS: {
  title: string;
  description: string;
  href?: string;
}[] = [
  {
    title: "Birth Chart (Jātaka)",
    description:
      "Cast your Vedic birth chart (Rāśi D1 and Navāṁśa D9) with planetary positions, lagna, daśā-bhukti sequence, and classical house judgments.",
    href: "/tools/jataka",
  },
  {
    title: "Nakṣatra Finder",
    description:
      "Determine your Janma Nakṣatra, pāda, lord, gana, yoni, and rāśi — including date-only analysis when exact birth time is unrecorded.",
    href: "/tools/nakshatra",
  },
  {
    title: "Today’s Planetary Positions",
    description:
      "View real-time sidereal graha positions and today’s South Indian rāśi cakra updated dynamically.",
    href: "/tools/graha-positions",
  },
  {
    title: "Horā Timings",
    description:
      "Day and night planetary horā sequences calculated from true astronomical sunrise and sunset for your exact location.",
    href: "/tools/hora-timings",
  },
  {
    title: "Marriage Compatibility",
    description:
      "Authentic marriage matching evaluated across classical compatibility factors (Kūṭas) with thorough point-by-point analysis.",
    href: "/tools/marriage-compatibility",
  },
  {
    title: "Doṣa Analysis",
    description:
      "Rigorous evaluation of Kuja (Maṅgala) doṣa, Kalatra Doṣa, and placement conditions with verified classical rules.",
    href: "/tools/dosha",
  },
];

export function RasiPhalaToolsGrid() {
  return (
    <div className="mx-auto w-full max-w-[1106px]">
      <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2">
        {RASI_PHALA_TOOLS.map((tool) => {
          const content = (
            <>
              <h3 className={CARD_TITLE}>{tool.title}</h3>
              <p className={CARD_BODY}>{tool.description}</p>
            </>
          );

          return tool.href ? (
            <Link key={tool.title} href={tool.href} className={CARD_LINK}>
              {content}
            </Link>
          ) : (
            <div key={tool.title} className={CARD}>
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}
