import { BhavaRoute, GrahaName } from "./types";

interface BhavaDefinition {
  house: number;
  name: string;
  theme: string;
  keywords: string[];
  supportingBhavas: number[];
  keyGrahaKarakas: GrahaName[];
  classicalRule: string;
  authority: string;
}

export const BHAVA_ROUTING_DEFINITIONS: BhavaDefinition[] = [
  {
    house: 1,
    name: "Lagna Bhāva",
    theme: "Self, Identity, Longevity, General Vitality",
    keywords: ["health", "vitality", "personality", "physique", "longevity", "self", "appearance", "constitution", "nature"],
    supportingBhavas: [8, 9],
    keyGrahaKarakas: ["Sun"],
    classicalRule: "RULE_16: Kendra-Trikoṇa Covenant (Lagna as Supreme Vessel)",
    authority: "BPHS Ch 11; Phaladīpikā Ch 5",
  },
  {
    house: 2,
    name: "Dhana Bhāva",
    theme: "Wealth, Savings, Speech, Family Assets",
    keywords: ["wealth", "money", "savings", "family", "speech", "jewels", "bank balance", "accumulated money", "food"],
    supportingBhavas: [11, 9],
    keyGrahaKarakas: ["Jupiter", "Mercury"],
    classicalRule: "RULE_19: Bhavat Bhāvam & Dhana Sthāna Expansion",
    authority: "BPHS Ch 12; Bṛhat Jātaka Ch 10 Karmajīva",
  },
  {
    house: 3,
    name: "Bhrātṛ Bhāva",
    theme: "Younger Siblings, Courage, Writing, Short Travel",
    keywords: ["sibling", "brother", "sister", "younger brother", "courage", "writing", "communication", "short trip", "initiative"],
    supportingBhavas: [9, 11],
    keyGrahaKarakas: ["Mars", "Mercury"],
    classicalRule: "RULE_26: Sibling & Relational Bhavat Bhāvam Anchor (3rd = younger)",
    authority: "Jyothisha Gurunathan; BPHS",
  },
  {
    house: 4,
    name: "Mātṛ / Sukha Bhāva",
    theme: "Mother, Land, Real Estate, Vehicles, Inner Peace",
    keywords: ["mother", "property", "house", "car", "vehicle", "land", "real estate", "happiness", "inner peace", "home"],
    supportingBhavas: [8, 12],
    keyGrahaKarakas: ["Moon", "Venus"],
    classicalRule: "RULE_16: Kendra Sthāna of Domestic Harmony & Sukha",
    authority: "BPHS Ch 13; Phaladīpikā Ch 6",
  },
  {
    house: 5,
    name: "Putra / Buddhi Bhāva",
    theme: "Children, Progeny, Intellect, Pūrva Puṇya, Mantras",
    keywords: ["children", "child", "son", "daughter", "pregnancy", "intellect", "creativity", "past karma", "mantra", "education", "speculation"],
    supportingBhavas: [9, 1],
    keyGrahaKarakas: ["Jupiter", "Sun"],
    classicalRule: "RULE_16: Trikoṇa of Divine Grace & Pūrva Puṇya",
    authority: "BPHS Ch 14; Phaladīpikā Ch 7",
  },
  {
    house: 6,
    name: "Śatru / Roga / Ṛṇa Bhāva",
    theme: "Litigation, Debts, Enemies, Diseases, Daily Job",
    keywords: ["litigation", "court", "lawsuit", "debt", "loan", "disease", "illness", "competitor", "enemy", "conflict", "job", "service"],
    supportingBhavas: [10, 8],
    keyGrahaKarakas: ["Mars", "Saturn"],
    classicalRule: "RULE_23: Trika Discrimination (6th = Solvable Friction & Competition)",
    authority: "Jyothisha Brahmarahasyam (6 vs 8 Discrimination)",
  },
  {
    house: 7,
    name: "Jāyā / Kāma Bhāva",
    theme: "Marriage, Spouse, Business Partnerships, Public",
    keywords: ["marriage", "spouse", "husband", "wife", "partner", "wedding", "matrimony", "love", "business partnership", "relational"],
    supportingBhavas: [2, 11], // Evaluated with Upapada Lagna
    keyGrahaKarakas: ["Venus", "Jupiter"],
    classicalRule: "RULE_25: Two-Tier Marital Evaluation Protocol (Occurrence vs Sustenance)",
    authority: "Rule 25; BPHS Adhyāya 83; Jyothisha Gurunathan",
  },
  {
    house: 8,
    name: "Randhra / Āyus Bhāva",
    theme: "Sudden Crisis, Longevity, Secret Knowledge, Occult",
    keywords: ["sudden", "accident", "crisis", "inheritance", "transformation", "occult", "secret", "mystic", "death", "chronic illness", "surgery"],
    supportingBhavas: [12, 4],
    keyGrahaKarakas: ["Saturn", "Ketu"],
    classicalRule: "RULE_23: Trika Discrimination (8th = Uncontrollable Karmic Transformation)",
    authority: "Jyothisha Brahmarahasyam; BPHS",
  },
  {
    house: 9,
    name: "Dharma / Pitṛ Bhāva",
    theme: "Father, Dharma, Guru, Ancestral Merit, Long Voyages",
    keywords: ["father", "guru", "dharma", "religion", "pilgrimage", "ancestral", "luck", "fortune", "higher learning", "divine grace"],
    supportingBhavas: [5, 1],
    keyGrahaKarakas: ["Sun", "Jupiter"],
    classicalRule: "RULE_8: Universal Pitṛ & Kula Devatā Diagnostic Anchor",
    authority: "Praśna Mārga; BPHS Ch 15",
  },
  {
    house: 10,
    name: "Karma Bhāva",
    theme: "Career, Executive Vocation, Fame, Promotion, Honor",
    keywords: ["career", "job", "profession", "business", "promotion", "fame", "status", "reputation", "leadership", "work", "boss", "livelihood"],
    supportingBhavas: [2, 6, 11],
    keyGrahaKarakas: ["Sun", "Saturn", "Mercury"],
    classicalRule: "RULE_16: Viṣṇu's Sovereign Pillar & Karmajīva Principle",
    authority: "Bṛhat Jātaka Ch 10 (Karmajīva); BPHS",
  },
  {
    house: 11,
    name: "Lābha Bhāva",
    theme: "Liquid Gains, Large Organizations, Elder Siblings",
    keywords: ["gain", "profit", "network", "income", "elder brother", "elder sister", "friend", "social circle", "cash flow", "fulfillment"],
    supportingBhavas: [2, 10],
    keyGrahaKarakas: ["Jupiter"],
    classicalRule: "RULE_19: Pillar 4: 11th House as Mitra Bhāva & Liquid Gains",
    authority: "Phaladīpikā Ch 11; BPHS",
  },
  {
    house: 12,
    name: "Vyaya / Mokṣa Bhāva",
    theme: "Foreign Residence, Hospitalization, Expenses, Mokṣa",
    keywords: ["foreign", "travel", "abroad", "overseas", "relocation", "visa", "expenses", "loss", "isolation", "hospital", "spiritual liberation", "moksha"],
    supportingBhavas: [8, 9],
    keyGrahaKarakas: ["Ketu", "Saturn"],
    classicalRule: "RULE_19: Vyaya Bhāva and Foreign Horizons",
    authority: "Phaladīpikā Ch 12; BPHS",
  },
];

/**
 * Routes seeker free-text query to classical Bhāvas using keyword semantics and intent scoring.
 */
export function routeSeekerQuery(query: string): BhavaRoute {
  const normalized = query.toLowerCase();

  let bestMatch: BhavaDefinition = BHAVA_ROUTING_DEFINITIONS[0]; // fallback to 1st house
  let highestScore = -1;

  for (const def of BHAVA_ROUTING_DEFINITIONS) {
    let score = 0;
    for (const kw of def.keywords) {
      if (normalized.includes(kw)) {
        score += 2;
      }
    }
    // Context theme bonus
    if (normalized.includes(def.name.toLowerCase().split(" ")[0])) {
      score += 3;
    }
    if (score > highestScore) {
      highestScore = score;
      bestMatch = def;
    }
  }

  // Smart astrological defaults for frequent queries
  if (normalized.includes("job") || normalized.includes("career") || normalized.includes("promotion")) {
    bestMatch = BHAVA_ROUTING_DEFINITIONS[9]; // 10th
  } else if (normalized.includes("marry") || normalized.includes("marriage") || normalized.includes("spouse") || normalized.includes("partner")) {
    bestMatch = BHAVA_ROUTING_DEFINITIONS[6]; // 7th
  } else if (normalized.includes("overseas") || normalized.includes("abroad") || normalized.includes("foreign") || normalized.includes("visa")) {
    bestMatch = BHAVA_ROUTING_DEFINITIONS[11]; // 12th
  } else if (normalized.includes("wealth") || normalized.includes("finance") || normalized.includes("money")) {
    bestMatch = BHAVA_ROUTING_DEFINITIONS[1]; // 2nd
  }

  return {
    seekerQuery: query,
    primaryBhava: bestMatch.house,
    supportingBhavas: bestMatch.supportingBhavas,
    keyGrahaKarakas: bestMatch.keyGrahaKarakas,
    classicalRule: bestMatch.classicalRule,
    authority: bestMatch.authority,
  };
}
