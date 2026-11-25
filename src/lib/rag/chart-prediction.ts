import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { openai } from "@ai-sdk/openai";
import { env } from "@/lib/config/env";
import { AstrologicalChartData, RasiSign } from "@/lib/astrology/types";
import { RASI_LORDS, RASI_NAMES } from "@/lib/astrology/astronomy";
import { retrieveContext, RetrievedChunk } from "./retrieve";

export interface VerifiedReference {
  refId: string;
  chunkId: number;
  bookTitle: string;
  filename: string | null;
  author: string | null;
  authority: string | null;
  chapter: string | null;
  slokaRef: string | null;
  page: number;
  score: number;
  content: string;
}

export interface ChartGroundedPredictionResult {
  answer: string;
  sources: VerifiedReference[];
  chartData: AstrologicalChartData;
  model: string;
  queriesExecuted: string[];
}

function getGoogleKey(): string {
  return (
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    env.GEMINI_API_KEY ||
    ""
  ).trim();
}

function getHouseSignAndLord(lagnaRasi: RasiSign, houseNum: number) {
  const lagnaIdx = RASI_NAMES.indexOf(lagnaRasi);
  const rasi = RASI_NAMES[(lagnaIdx + houseNum - 1) % 12];
  const lord = RASI_LORDS[rasi];
  return { rasi, lord };
}

/**
 * Builds multiple chart-aware bilingual queries from the computed natal chart,
 * active Daśā, transits, and user questions so Sanskrit and English books are both searched.
 */
export function buildChartAwareQueries(
  chartData: AstrologicalChartData,
  userQuestion: string
): Array<{ label: string; query: string; bhava?: number[] }> {
  const { lagna, planets, upapadaLagna, neechaBhanga, futureTransits } =
    chartData.astronomy;
  const moon = planets.Moon;
  const h7 = getHouseSignAndLord(lagna.rasi, 7);
  const h10 = getHouseSignAndLord(lagna.rasi, 10);
  const h10LordPos = planets[h10.lord];
  const h7LordPos = planets[h7.lord];

  const queries: Array<{ label: string; query: string; bhava?: number[] }> = [
    {
      label: "Natal Foundation & Lagna/Moon/Nakshatra",
      query: `${lagna.rasi} Lagna ${lagna.lord} ${moon.rasi} Moon ${moon.nakshatra} Ashlesha ${
        neechaBhanga?.length
          ? neechaBhanga
              .map((n) => `${n.planet} debilitated ${n.sign} Neecha Bhanga ${n.house}th house`)
              .join(" ")
          : ""
      }`,
      bhava: [1, 3, 9],
    },
    {
      label: "Career & 10th/11th Bhāva (Karmajīva)",
      query: `career profession Karmajiva 10th house ${h10.rasi} ${h10.lord} in ${h10LordPos.house}th house ${h10LordPos.rasi} Saturn 11th house Pisces`,
      bhava: [10, 11, 2, 6],
    },
    {
      label: "Marriage & 7th Bhāva / Upapada",
      query: `marriage spouse relationship vivaha kalatra 7th house ${h7.rasi} ${h7.lord} in ${h7LordPos.house}th house Venus Mercury 8th Mars Rahu 5th Upapada ${upapadaLagna.rasi}`,
      bhava: [7, 5, 8, 2],
    },
    {
      label: "Sanskrit Marriage & Spouse Verses (Vivāha / Kalatra)",
      query: `विवाह कलत्र सप्तम दार भार्या शुक्र भौम`,
    },
    {
      label: "Sanskrit Career, 10th & 11th House Verses (Karma / Lābha)",
      query: `दशम कर्म आजीव लाभ एकादश राजयोग`,
    },
    {
      label: "Sanskrit Daśā & Transits (Venus/Rahu & Gochara)",
      query: `शुक्रदशा राहु अन्तर्दशा गोचर शनि गुरु ${chartData.runningDasha.mahadasha} ${chartData.runningDasha.antardasha} ${
        futureTransits?.[0]?.jupiter.rasi || "Leo"
      }`,
    },
    {
      label: "Direct User Inquiry",
      query: userQuestion,
    },
  ];

  return queries;
}

/**
 * Selects a balanced, diverse set of high-scoring chunks across multiple imported books.
 */
function selectDiverseChunks(
  allHits: RetrievedChunk[],
  maxTotal = 14
): RetrievedChunk[] {
  const byChunkId = new Map<number, RetrievedChunk>();
  for (const hit of allHits) {
    const existing = byChunkId.get(hit.chunkId);
    if (!existing || hit.score > existing.score) {
      byChunkId.set(hit.chunkId, hit);
    }
  }

  const sorted = Array.from(byChunkId.values()).sort((a, b) => b.score - a.score);
  const selected: RetrievedChunk[] = [];
  const perBookCount = new Map<string, number>();

  // First pass: guarantee multi-book diversity (cap canonical summary at 3 so classical books surface)
  for (const hit of sorted) {
    if (selected.length >= maxTotal) break;
    const isSummaryBook = hit.bookTitle.includes("Canonical Astrological Knowledge Base");
    const cap = isSummaryBook ? 3 : 4;
    const count = perBookCount.get(hit.bookTitle) || 0;
    if (count < cap) {
      selected.push(hit);
      perBookCount.set(hit.bookTitle, count + 1);
    }
  }

  // Second pass: fill remaining slots by score
  for (const hit of sorted) {
    if (selected.length >= maxTotal) break;
    if (!selected.some((s) => s.chunkId === hit.chunkId)) {
      selected.push(hit);
    }
  }

  return selected;
}

function buildDeterministicChartSummary(chartData: AstrologicalChartData) {
  const { lagna, planets, upapadaLagna, mandi, transits, futureTransits, neechaBhanga } =
    chartData.astronomy;

  const houseMap: Record<number, string[]> = {};
  for (let h = 1; h <= 12; h++) houseMap[h] = [];
  houseMap[1].push(`Ascendant/Lagna (${lagna.rasi} ${lagna.degree}°, lord ${lagna.lord})`);

  for (const [name, p] of Object.entries(planets)) {
    houseMap[p.house].push(
      `${name} in ${p.rasi} (${p.degree}°, ${p.dignity}, ${p.nakshatra} Pada ${p.pada}${
        p.isRetrograde ? ", Retrograde" : ""
      }, D9: ${p.navamsaRasi}, aspects houses: ${p.specialAspectsOnHouses.join("/")})`
    );
  }

  return {
    native: {
      name: chartData.native.name,
      dob: chartData.native.dob,
      tob: chartData.native.tob,
      place: chartData.native.place,
      coordinates: {
        latitude: chartData.native.latitude,
        longitude: chartData.native.longitude,
        timezone: chartData.native.timezone,
      },
    },
    ayanamsa: chartData.astronomy.ayanamsa,
    lagna,
    moonSign: {
      rasi: planets.Moon.rasi,
      lord: RASI_LORDS[planets.Moon.rasi],
      nakshatra: planets.Moon.nakshatra,
      pada: planets.Moon.pada,
      starLord: planets.Moon.starLord,
    },
    housePlacements: Object.fromEntries(
      Object.entries(houseMap)
        .filter(([, items]) => items.length > 0)
        .map(([h, items]) => {
          const { rasi, lord } = getHouseSignAndLord(lagna.rasi, Number(h));
          return [`House ${h} (${rasi}, lord ${lord})`, items];
        })
    ),
    upapadaLagna,
    mandi,
    neechaBhanga: neechaBhanga || [],
    runningDasha: chartData.runningDasha,
    currentTransits: transits,
    upcomingTransits2026_2027: futureTransits || [],
    diagnosticsSummary: {
      kujaDosha: chartData.diagnostics.kujaDosha,
      upapadaViyoga: chartData.diagnostics.upapadaViyoga,
    },
  };
}

/**
 * Generates an astrological interpretation grounded strictly in:
 * 1. The deterministically calculated sidereal birth chart + Daśā + Gochara transits
 * 2. The actual passages retrieved from the PostgreSQL book corpus, with verified references.
 */
export async function generateChartGroundedPrediction(
  chartData: AstrologicalChartData,
  userQuestion: string,
  options?: { topKPerQuery?: number; maxSources?: number }
): Promise<ChartGroundedPredictionResult> {
  const queries = buildChartAwareQueries(chartData, userQuestion);
  const topKPerQuery = options?.topKPerQuery ?? 5;
  const maxSources = options?.maxSources ?? 14;

  const hitArrays = await Promise.all(
    queries.map((q) =>
      retrieveContext(q.query, {
        topK: topKPerQuery,
        bhava: q.bhava,
      })
    )
  );

  const mergedHits = selectDiverseChunks(hitArrays.flat(), maxSources);
  const chartSummary = buildDeterministicChartSummary(chartData);

  const verifiedRefs: VerifiedReference[] = mergedHits.map((h, i) => ({
    refId: `REF-${i + 1}`,
    chunkId: h.chunkId,
    bookTitle: h.bookTitle,
    filename: h.filename ?? null,
    author: h.author,
    authority: h.authority,
    chapter: h.chapter,
    slokaRef: h.slokaRef ?? null,
    page: h.page,
    score: h.score,
    content: h.content,
  }));

  const refContextText = verifiedRefs
    .map((ref) => {
      const metaParts = [
        `Book: "${ref.bookTitle}"`,
        ref.author ? `Author: ${ref.author}` : null,
        `Chapter: ${ref.chapter || "Not specified in scan"}`,
        `Page: ${ref.page}`,
        ref.slokaRef ? `Sloka: ${ref.slokaRef}` : null,
      ]
        .filter(Boolean)
        .join(" | ");
      return `[${ref.refId}] (${metaParts})\n${ref.content}`;
    })
    .join("\n\n---\n\n");

  const systemPrompt = `You are a warm, insightful Vedic astrologer writing a personalized consultation reading directly for the user.

STRICT GROUNDING & STYLE RULES:
1. USE ONLY THE CALCULATED CHART DATA:
   - Rely strictly on the Ascendant (Lagna), Moon Sign (Rashi), Birth Star (Nakshatra), house placements, debilitation cancellations, running planetary period (Dasha), and 2026–2027 transits in CALCULATED BIRTH CHART JSON.
   - Never recalculate or alter any planetary placement, degree, sign, or transit.

2. GROUND INTERPRETATIONS IN RETRIEVED BOOK KNOWLEDGE — DO NOT DISPLAY CITATIONS:
   - Draw your astrological reasoning from the RETRIEVED CLASSICAL BOOK PASSAGES provided below, translating classical rules into clear, practical life insights.
   - NEVER include reference tags (such as [REF-1], [BPHS], [RULE_25]), book titles, chapter names, page numbers, śloka numbers, or a "Verified Book References" section in your response.
   - Do NOT mention internal retrieval mechanisms, JSON property names, or what is or isn't in a database.

3. CLEAR, CONVERSATIONAL, USER-FRIENDLY TONE:
   - Write in natural, warm, encouraging, easy-to-understand English—like a thoughtful human astrologer speaking directly to the seeker.
   - Avoid heavy Sanskrit or technical jargon (avoid terms like "Sama-kṣetra", "Śatru-kṣetra", "Lagneśa–Saptameśa Maitrī", "Bhavat Bhāvam", "Pūrva Puṇya", "Karmajīva", or "Viyoga Yoga") unless briefly explained in plain English. Use familiar terms like "Ascendant (Taurus)", "Moon Sign (Cancer)", "Birth Star (Ashlesha)", "debilitated, with cancellation", etc.
   - Focus ONLY on the specific life areas the user asked about (for example, Marriage and Career). Do not add unrelated technical diagnostics (such as Mandi/Gulika) unless directly asked.
   - Give balanced, constructive, realistic guidance—do not issue fatalistic or alarmist warnings (e.g., avoid predicting "divorce" or "estrangement"; instead frame sensitive placements constructively as areas requiring patience, communication, and mutual understanding).

4. STRUCTURE (adapt headings to the user's exact questions):
   - Brief warm opening referencing their birth details.
   - **Birth Chart Overview**: Ascendant, Moon Sign, Birth Star (Nakshatra), and Key Planetary Placements by house/sign (written cleanly and concisely, noting any debilitation cancellation naturally).
   - Dedicated sections for the exact topics the user asked about (e.g., **Career Predictions**: Core Strengths & Suitable Fields, Work Style & Growth, 2026–2027 Outlook; **Marriage & Relationship Predictions**: Partner Profile, Nature of Relationship, Timing & Favorable Windows).
   - End with a short, supportive closing question inviting them to explore any specific timeline or transition further.`;

  const userPrompt = `CALCULATED BIRTH CHART JSON (Deterministic sidereal Lahiri ephemeris):
${JSON.stringify(chartSummary, null, 2)}

INTERNAL CLASSICAL BOOK KNOWLEDGE (Ground your interpretation in these principles, but NEVER output [REF-N], book names, chapters, or page numbers):
${
  refContextText ||
  "No specific passages retrieved; interpret strictly from the calculated chart geometry without citing books."
}

USER PROMPT / QUESTIONS:
${userQuestion}`;

  const sanitizeUserFacingAnswer = (raw: string): string => {
    return raw
      // Remove inline [REF-N], [BPHS], [RULE_X], [Source N] tags
      .replace(/\s*\[(?:REF-\d+|Source\s*\d+|BPHS|PD|JM|RULE_?\d+)[^\]]*\]/gi, "")
      // Remove any trailing Verified Book References section if emitted
      .replace(/\n+(?:#{1,4}\s*|\*\*)?(?:Verified\s+(?:Database\s+)?Book\s+References|Scriptural\s+References|References)\b[\s\S]*$/i, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  };

  let answer = "";
  let usedModel = "fallback-synthesizer";

  const googleKey = getGoogleKey();
  if (googleKey && verifiedRefs.length > 0) {
    const google = createGoogleGenerativeAI({ apiKey: googleKey });
    const modelsToTry = Array.from(
      new Set([
        "gemini-2.5-flash",
        env.GOOGLE_CHAT_MODEL || "gemini-2.5-flash-lite",
        "gemini-2.5-flash-lite",
      ])
    );

    for (const modelName of modelsToTry) {
      try {
        const { text } = await generateText({
          model: google(modelName),
          system: systemPrompt,
          prompt: userPrompt,
          temperature: 0.25,
          maxRetries: 1,
        });
        if (text && text.trim().length > 100) {
          answer = sanitizeUserFacingAnswer(text);
          usedModel = modelName;
          break;
        }
      } catch (err) {
        console.warn(`[ChartPrediction] Gemini '${modelName}' failed:`, err);
      }
    }
  }

  if (
    !answer &&
    verifiedRefs.length > 0 &&
    env.OPENAI_API_KEY &&
    env.OPENAI_API_KEY !== "your-openai-api-key"
  ) {
    try {
      const modelName = env.OPENAI_CHAT_MODEL || "gpt-4o-mini";
      const { text } = await generateText({
        model: openai(modelName),
        system: systemPrompt,
        prompt: userPrompt,
        temperature: 0.25,
        maxRetries: 1,
      });
      answer = sanitizeUserFacingAnswer(text);
      usedModel = modelName;
    } catch (err) {
      console.warn("[ChartPrediction] OpenAI fallback failed:", err);
    }
  }

  if (!answer) {
    const lines = Object.entries(chartSummary.housePlacements)
      .map(([house, items]) => `- **${house}**: ${items.join("; ")}`)
      .join("\n");

    answer = `Based on your birth details (${chartData.native.dob}, ${chartData.native.tob}, ${chartData.native.place}), here is an overview of your foundational Vedic astrological placements:

### Birth Chart Overview
- **Ascendant (Lagna):** ${chartSummary.lagna.rasi} (${chartSummary.lagna.degree}°) — ruled by ${chartSummary.lagna.lord}
- **Moon Sign (Rashi):** ${chartSummary.moonSign.rasi} — ruled by Moon
- **Birth Star (Nakshatra):** ${chartSummary.moonSign.nakshatra} (Pada ${chartSummary.moonSign.pada})
- **Active Planetary Period:** ${chartData.runningDasha.mahadasha} major period and ${chartData.runningDasha.antardasha} sub-period (${chartData.runningDasha.startDate} to ${chartData.runningDasha.endDate})

**Key Planetary Placements:**
${lines}`;
  }

  return {
    answer,
    sources: verifiedRefs,
    chartData,
    model: usedModel,
    queriesExecuted: queries.map((q) => `${q.label}: ${q.query}`),
  };
}
