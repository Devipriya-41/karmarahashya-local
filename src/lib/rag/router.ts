import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { openai } from "@ai-sdk/openai";
import { env } from "@/lib/config/env";

export interface RouteResult {
  primaryBhava: number;
  supportingBhavas: number[];
  themes: string[];
  ruleCodes: string[];
  confidence: number;
}

interface BhavaDefinition {
  primaryBhava: number;
  supportingBhavas: number[];
  theme: string;
  ruleCodes: string[];
  keywords: string[];
}

/**
 * Deterministic 12-Bhava Semantic Routing Matrix from Module IV of Karmarahasya Knowledge Base.
 */
const BHAVA_MATRIX: BhavaDefinition[] = [
  {
    primaryBhava: 1,
    supportingBhavas: [8, 9],
    theme: "natal_blueprint",
    ruleCodes: ["RULE_16"],
    keywords: [
      "self", "identity", "vitality", "longevity", "complexion", "body",
      "lagna", "ascendant", "head", "appearance", "character", "constitution",
      "atma", "ātman", "tanu"
    ],
  },
  {
    primaryBhava: 2,
    supportingBhavas: [11, 9],
    theme: "wealth",
    ruleCodes: ["RULE_19"],
    keywords: [
      "wealth", "savings", "dhana", "kutumba", "speech", "family assets",
      "bank balance", "food", "voice", "eyes", "accumulation"
    ],
  },
  {
    primaryBhava: 3,
    supportingBhavas: [9, 11],
    theme: "natal_blueprint",
    ruleCodes: ["RULE_26"],
    keywords: [
      "younger sibling", "brother", "sister", "courage", "valour", "writing",
      "communication", "media", "short travel", "bhratri", "bhrātṛ", "arms", "hands"
    ],
  },
  {
    primaryBhava: 4,
    supportingBhavas: [8, 12],
    theme: "natal_blueprint",
    ruleCodes: ["RULE_16"],
    keywords: [
      "mother", "land", "real estate", "property", "vehicle", "car", "inner peace",
      "sukha", "matru", "mātṛ", "home", "residence", "education", "chest", "heart"
    ],
  },
  {
    primaryBhava: 5,
    supportingBhavas: [9, 1],
    theme: "natal_blueprint",
    ruleCodes: ["RULE_16"],
    keywords: [
      "children", "child", "son", "daughter", "progeny", "intellect", "purva punya",
      "pūrva puṇya", "mantra", "speculation", "creativity", "pregnancy", "putra"
    ],
  },
  {
    primaryBhava: 6,
    supportingBhavas: [10, 8],
    theme: "health",
    ruleCodes: ["RULE_23"],
    keywords: [
      "litigation", "court", "legal", "debt", "loan", "enemies", "disease",
      "illness", "shatru", "roga", "rina", "daily job", "service", "competition"
    ],
  },
  {
    primaryBhava: 7,
    supportingBhavas: [1, 2], // Supporting Upapada Lagna
    theme: "marriage",
    ruleCodes: ["RULE_25", "RULE_29"],
    keywords: [
      "marriage", "spouse", "husband", "wife", "wedding", "partner", "partnership",
      "upapada", "kalatra", "jaya", "jāyā", "relationship", "divorce", "separation", "viyoga"
    ],
  },
  {
    primaryBhava: 8,
    supportingBhavas: [12, 4],
    theme: "timing",
    ruleCodes: ["RULE_23"],
    keywords: [
      "sudden crisis", "accident", "longevity", "secret", "occult", "astrology",
      "inheritance", "chronic", "randhra", "ayur", "surgery", "hidden", "transformation"
    ],
  },
  {
    primaryBhava: 9,
    supportingBhavas: [5, 1],
    theme: "dosha",
    ruleCodes: ["RULE_8", "RULE_16"],
    keywords: [
      "father", "dharma", "guru", "ancestral", "pitru", "pitṛ", "curse", "shapa",
      "śāpa", "fortune", "bhagya", "higher learning", "pilgrimage", "long travel"
    ],
  },
  {
    primaryBhava: 10,
    supportingBhavas: [2, 6, 11],
    theme: "career",
    ruleCodes: ["RULE_16", "RULE_19"],
    keywords: [
      "career", "job", "profession", "vocation", "karma", "karmajiva", "karmajīva",
      "promotion", "executive", "fame", "honor", "business", "authority", "status", "work"
    ],
  },
  {
    primaryBhava: 11,
    supportingBhavas: [2, 10],
    theme: "wealth",
    ruleCodes: ["RULE_19", "RULE_26"],
    keywords: [
      "gains", "liquid gains", "large organization", "elder sibling", "older brother",
      "older sister", "labha", "lābha", "network", "profits", "friends", "ambition"
    ],
  },
  {
    primaryBhava: 12,
    supportingBhavas: [8, 9],
    theme: "timing",
    ruleCodes: ["RULE_21"],
    keywords: [
      "foreign", "abroad", "overseas", "relocation", "visa", "hospitalization",
      "expenses", "expenditure", "loss", "vyaya", "moksha", "mokṣa", "isolation", "sleep"
    ],
  },
];

/**
 * Deterministic keyword router for free-text seeker queries.
 */
function routeByKeywords(query: string): RouteResult | null {
  const lower = query.toLowerCase();

  let bestMatch: BhavaDefinition | null = null;
  let maxScore = 0;

  for (const def of BHAVA_MATRIX) {
    let score = 0;
    for (const kw of def.keywords) {
      if (lower.includes(kw)) {
        // Boost longer, more specific multi-word matches
        score += kw.includes(" ") ? 3 : 1;
      }
    }

    if (score > maxScore) {
      maxScore = score;
      bestMatch = def;
    }
  }

  if (bestMatch && maxScore > 0) {
    return {
      primaryBhava: bestMatch.primaryBhava,
      supportingBhavas: bestMatch.supportingBhavas,
      themes: [bestMatch.theme],
      ruleCodes: bestMatch.ruleCodes,
      confidence: Math.min(1.0, 0.5 + maxScore * 0.1),
    };
  }

  return null;
}

/**
 * Lightweight LLM fallback classifier when deterministic keyword mapping is ambiguous.
 */
async function routeWithLLM(query: string): Promise<RouteResult> {
  const prompt = `Classify this astrology query into the 12 Vedic Bhavas (1-12).
Query: "${query}"

Return ONLY a valid JSON object matching:
{
  "primaryBhava": 1-12,
  "supportingBhavas": [number, number],
  "theme": "natal_blueprint" | "career" | "marriage" | "health" | "timing" | "dosha" | "remedy",
  "ruleCodes": ["RULE_16" | "RULE_19" | "RULE_25" | "RULE_8" | "RULE_23"]
}`;

  try {
    const googleKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY || env.GEMINI_API_KEY;
    if (googleKey) {
      const google = createGoogleGenerativeAI({ apiKey: googleKey });
      const { text } = await generateText({
        model: google(env.GOOGLE_CHAT_MODEL || "gemini-2.5-flash"),
        prompt,
        temperature: 0.1,
      });

      const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
      return {
        primaryBhava: Number(parsed.primaryBhava) || 1,
        supportingBhavas: Array.isArray(parsed.supportingBhavas) ? parsed.supportingBhavas.map(Number) : [9],
        themes: [parsed.theme || "natal_blueprint"],
        ruleCodes: Array.isArray(parsed.ruleCodes) ? parsed.ruleCodes : ["RULE_16"],
        confidence: 0.85,
      };
    }
  } catch (err) {
    console.warn("[Router] LLM routing classification fallback failed:", err);
  }

  // Safe universal default fallback: Lagna (1st house) + 9th/10th
  return {
    primaryBhava: 1,
    supportingBhavas: [9, 10],
    themes: ["natal_blueprint"],
    ruleCodes: ["RULE_16"],
    confidence: 0.4,
  };
}

/**
 * Maps free-text queries to classical Bhavas, supporting Bhavas, themes, and rule codes.
 */
export async function routeQuery(query: string): Promise<RouteResult> {
  const deterministic = routeByKeywords(query);
  if (deterministic) {
    return deterministic;
  }
  return routeWithLLM(query);
}
