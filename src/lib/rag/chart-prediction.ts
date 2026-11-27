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
  /** Point-blank answer to the first question, with embedded śloka + source citation */
  answer1: string;
  /** Point-blank answer to the second question (empty string when no second question was asked) */
  answer2: string;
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
  firstQuery: string,
  options?: { topKPerQuery?: number; maxSources?: number; secondQuery?: string }
): Promise<ChartGroundedPredictionResult> {
  const secondQuery = options?.secondQuery?.trim() ?? "";
  const topKPerQuery = options?.topKPerQuery ?? 5;
  const maxSources = options?.maxSources ?? 14;

  // Build retrieval queries for Q1 (and optionally Q2)
  const q1Queries = buildChartAwareQueries(chartData, firstQuery);
  const q2Queries = secondQuery ? buildChartAwareQueries(chartData, secondQuery) : [];
  const allQueries = [...q1Queries, ...q2Queries];

  const hitArrays = await Promise.all(
    allQueries.map((q) =>
      retrieveContext(q.query, { topK: topKPerQuery, bhava: q.bhava })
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

  // ── RAPC-C System Prompt ────────────────────────────────────────────────
  // R — Role: Classical Vedic Jyotiṣa pandit giving a live consultation
  // A — Action: Answer each question separately, point-blank, with one precise śloka
  // P — Purpose: Scripture-backed verdict the seeker can act on — no filler
  // C — Context: Calculated chart JSON + retrieved classical book passages
  // C — Constraints: Strict format, no padding, no invented verses
  // ───────────────────────────────────────────────────────────────────────
  const systemPrompt = `You are a classical Vedic Jyotiṣa pandit giving a live, two-question consultation.
You have access to the native's deterministically calculated sidereal birth chart and a set of retrieved passages from classical Sanskrit texts (BPHS, Phaladīpikā, Jātaka Pārijāta, Bṛhat Jātaka, Praśna Mārga, and others).

INVIOLABLE OUTPUT FORMAT
————————————————
You MUST produce EXACTLY the following structure — nothing more, nothing less:

## Question 1
<2 to 4 precise sentences answering the first question directly from the chart placements and classical rules. No introduction, no chart overview, no padding.>

॥ <Sanskrit verse in Devanāgarī, transliterated IAST below it> ॥

— Source: <Book Title>, <Chapter or Adhyāya name>, Śloka <number if available>

## Question 2
<2 to 4 precise sentences answering the second question. Omit this section entirely if no second question was provided.>

॥ <Sanskrit verse in Devanāgarī, transliterated IAST below it> ॥

— Source: <Book Title>, <Chapter or Adhyāya name>, Śloka <number if available>

STRICT RULES
1. CHART DATA IS AUTHORITATIVE — use only the placements, degrees, house lords, daśā, and transits from the provided JSON. Do not recalculate.
2. SCRIPTURE GROUNDING — select your śloka from the retrieved book passages below. If no perfectly matching verse exists, use the closest thematically relevant one that is actually present in the passages. NEVER invent or fabricate a verse.
3. CITE THE SOURCE — always end each answer block with the "— Source:" line. Use the exact book title and chapter from the retrieved passage metadata.
4. ONE ŚLOKA PER QUESTION — Devanāgarī on one line, IAST transliteration on the next, inside ॥ ॥ markers.
5. NO NARRATIVE PADDING — do not add birth chart overviews, general life commentary, remedies, or closing blessings. Answer only what was asked.
6. NEVER use reference tags like [REF-1], [BPHS], or [RULE_25] in your output.`;

  const questionsBlock = secondQuery
    ? `Question 1: ${firstQuery}\n\nQuestion 2: ${secondQuery}`
    : `Question 1: ${firstQuery}`;

  const userPrompt = `CALCULATED BIRTH CHART JSON (Deterministic sidereal Lahiri ephemeris):
${JSON.stringify(chartSummary, null, 2)}

RETRIEVED CLASSICAL BOOK PASSAGES (cite only verses actually present here):
${
  refContextText ||
  "No specific passages retrieved; answer strictly from the calculated chart without citing a verse."
}

QUESTIONS FOR THIS CONSULTATION:
${questionsBlock}`;

  /** Strip leaked internal citation tags but preserve śloka and Source lines */
  const sanitizeAnswer = (raw: string): string => {
    return raw
      .replace(/\s*\[(?:REF-\d+|Source\s*\d+|BPHS|PD|JM|RULE_?\d+)[^\]]*\]/gi, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  };

  /**
   * Splits the combined LLM output into per-question blocks.
   * Expects "## Question 1" and optional "## Question 2" headings.
   */
  const splitAnswerBlocks = (raw: string): { a1: string; a2: string } => {
    const q2Match = raw.match(/(##\s*Question\s*2[\s\S]*)$/im);
    if (q2Match) {
      const a2 = sanitizeAnswer(q2Match[1].replace(/^##\s*Question\s*2\s*/im, "").trim());
      const a1 = sanitizeAnswer(raw.slice(0, q2Match.index).replace(/^##\s*Question\s*1\s*/im, "").trim());
      return { a1, a2 };
    }
    // No Q2 section found — entire response is Q1
    return {
      a1: sanitizeAnswer(raw.replace(/^##\s*Question\s*1\s*/im, "").trim()),
      a2: "",
    };
  };

  let rawOutput = "";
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
          rawOutput = text;
          usedModel = modelName;
          break;
        }
      } catch (err) {
        console.warn(`[ChartPrediction] Gemini '${modelName}' failed:`, err);
      }
    }
  }

  if (
    !rawOutput &&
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
      rawOutput = text;
      usedModel = modelName;
    } catch (err) {
      console.warn("[ChartPrediction] OpenAI fallback failed:", err);
    }
  }

  // Fallback: build a minimal structured answer if the LLM produced nothing
  if (!rawOutput) {
    const lagna = chartSummary.lagna;
    const dasha = chartData.runningDasha;
    const fallbackQ1 = `Based on your sidereal chart (${lagna.rasi} Ascendant, ${chartSummary.moonSign.rasi} Moon, ${chartSummary.moonSign.nakshatra} birth star), running ${dasha.mahadasha}–${dasha.antardasha} Daśā until ${dasha.endDate}: ${firstQuery} — the chart placements suggest significant activity in the relevant house during this period.`;
    const fallbackQ2 = secondQuery
      ? `Regarding your second question — ${secondQuery} — the chart indicates this area comes under focus through the 2026–2027 transits.`
      : "";
    return {
      answer1: fallbackQ1,
      answer2: fallbackQ2,
      sources: verifiedRefs,
      chartData,
      model: usedModel,
      queriesExecuted: allQueries.map((q) => `${q.label}: ${q.query}`),
    };
  }

  const { a1, a2 } = splitAnswerBlocks(rawOutput);

  return {
    answer1: a1,
    answer2: a2,
    sources: verifiedRefs,
    chartData,
    model: usedModel,
    queriesExecuted: allQueries.map((q) => `${q.label}: ${q.query}`),
  };
}
