export type RasiId =
  | "mesa"
  | "vrishabha"
  | "mithuna"
  | "karka"
  | "simha"
  | "kanya"
  | "tula"
  | "vrishchika"
  | "dhanus"
  | "makara"
  | "kumbha"
  | "mina";

export interface JanmaRasi {
  id: RasiId;
  sanskrit: string;
  english: string;
  symbol: string;
}

/** One solar ingress. Times must come from an astronomical source, never from guesses. */
export interface SuryaIngress {
  /** ISO 8601 date-time with an explicit UTC offset, e.g. 2026-12-16T13:22:00+05:30. */
  dateTime: string;
  sankranti: string;
  signSanskrit: string;
  signEnglish: string;
}

export interface SuryaGocaraReading {
  available: boolean;
  ingressName: string;
  transitSignIndex: number;
  caution: string;
  sanskritVerse?: string;
  transliteration?: string;
  verseMeaning?: string;
  interpretation?: string;
  guidance: string[];
  remedy?: string;
  finalNote?: string;
}

export const SURYA_SANKRANTI_INTRO =
  "Surya Sankranti (Surya Gocara, Surya's transit) is the monthly ingress of Surya into a new zodiac sign (Rāśi), governing vital life-force, career status, authority, and health. The classical effects on your life are judged strictly from your natal Candra sign (Janma Rāśi), rooted in ancient Sanskrit astrological wisdom.";

export const SURYA_SANKRANTI_LOCATION_NOTE =
  "Dates and times are calculated from the astronomical ingress for the selected location.";

export const SURYA_INGRESS_DATA_NOTE =
  "Astronomical ingress data is not connected in this build. Connect a reliable ephemeris source to populate the next ingress and the table below.";

export const JANMA_RASIS: readonly JanmaRasi[] = [
  { id: "mesa", sanskrit: "Meṣa", english: "Aries", symbol: "\u2648\uFE0E" },
  { id: "vrishabha", sanskrit: "Vṛṣabha", english: "Taurus", symbol: "\u2649\uFE0E" },
  { id: "mithuna", sanskrit: "Mithuna", english: "Gemini", symbol: "\u264A\uFE0E" },
  { id: "karka", sanskrit: "Karka", english: "Cancer", symbol: "\u264B\uFE0E" },
  { id: "simha", sanskrit: "Siṃha", english: "Leo", symbol: "\u264C\uFE0E" },
  { id: "kanya", sanskrit: "Kanyā", english: "Virgo", symbol: "\u264D\uFE0E" },
  { id: "tula", sanskrit: "Tulā", english: "Libra", symbol: "\u264E\uFE0E" },
  { id: "vrishchika", sanskrit: "Vṛścika", english: "Scorpio", symbol: "\u264F\uFE0E" },
  { id: "dhanus", sanskrit: "Dhanus", english: "Sagittarius", symbol: "\u2650\uFE0E" },
  { id: "makara", sanskrit: "Makara", english: "Capricorn", symbol: "\u2651\uFE0E" },
  { id: "kumbha", sanskrit: "Kumbha", english: "Aquarius", symbol: "\u2652\uFE0E" },
  { id: "mina", sanskrit: "Mīna", english: "Pisces", symbol: "\u2653\uFE0E" },
];

/**
 * The supplied reference reading is for Surya's ingress into Dhanus. It is used
 * as the reading set's identifying ingress until live ingress data is connected.
 */
export const REFERENCE_INGRESS = {
  name: "Dhanus Sankranti",
  signSanskrit: "Dhanus",
  signEnglish: "Sagittarius",
  signIndex: 8,
} as const;

/**
 * Populate from a trustworthy ephemeris/ingress source. Kept empty rather than
 * filled with approximate dates that could be wrong for a given location.
 */
export const SURYA_INGRESSES: readonly SuryaIngress[] = [];

function unavailableReading(rasiSanskrit: string): SuryaGocaraReading {
  return {
    available: false,
    ingressName: REFERENCE_INGRESS.name,
    transitSignIndex: REFERENCE_INGRESS.signIndex,
    caution: "Reading not connected",
    interpretation: `A verified classical Surya Gocara reading for ${rasiSanskrit} is not available in this build.`,
    guidance: [
      "Connect a verified reading source to display the traditional guidance for this Rāśi.",
    ],
    remedy: `Traditional Surya Shanti remedy text is not connected for ${rasiSanskrit} in this build.`,
    finalNote: "No reading text has been fabricated for this sign.",
  };
}

/**
 * Only the Meṣa reading is populated because it is the only verified classical
 * content supplied for this page. Every other sign has a typed placeholder
 * so a calculation/reading source can be connected without changing the UI.
 */
export const SURYA_GOCARA_READINGS: Record<RasiId, SuryaGocaraReading> = {
  // mesa: {
  //   available: true,
  //   ingressName: REFERENCE_INGRESS.name,
  //   transitSignIndex: REFERENCE_INGRESS.signIndex,
  //   caution: "Patience in Duty & Reverence",
  //   sanskritVerse:
  //     "भाग्यवर्धनं दैन्यवैरं गुरुविरोधं च नवमे दिवाकरः ।",
  //   transliteration:
  //     "bhāgyavardhanaṃ dainyavairāyaṃ guruvirodhaṃ ca navame divākaraḥ",
  //   verseMeaning:
  //     "In the 9th house, Surya causes delays in fortune, misunderstandings with preceptors and father figures, and fatigue in long-distance travel.",
  //   interpretation:
  //     "In the 9th house, Surya causes delays in fortune, misunderstandings with preceptors and father figures, and fatigue in long-distance travel.",
  //   guidance: [
  //     "Delays in fortune",
  //     "Misunderstandings with preceptors and father figures",
  //     "Fatigue in long-distance travel",
  //   ],
  //   remedy:
  //     "Traditional Surya Shanti remedy text is not connected in this build.",
  //   finalNote:
  //     "This reading reproduces the reference Dhanus Sankranti content supplied for the Meṣa Candra sign. Live ingress-based calculation is not connected.",
  // }
  mesa: unavailableReading("Meṣa"),
  vrishabha: unavailableReading("Vṛṣabha"),
  mithuna: unavailableReading("Mithuna"),
  karka: unavailableReading("Karka"),
  simha: unavailableReading("Siṃha"),
  kanya: unavailableReading("Kanyā"),
  tula: unavailableReading("Tulā"),
  vrishchika: unavailableReading("Vṛścika"),
  dhanus: unavailableReading("Dhanus"),
  makara: unavailableReading("Makara"),
  kumbha: unavailableReading("Kumbha"),
  mina: unavailableReading("Mīna"),
};
