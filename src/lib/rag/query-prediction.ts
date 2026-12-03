import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { env } from "@/lib/config/env";
import { AstrologicalChartData, BhavaRoute, RasiSign } from "@/lib/astrology/types";
import { RASI_LORDS, RASI_NAMES } from "@/lib/astrology/astronomy";
import {
  BHAVA_ROUTING_DEFINITIONS,
  routeSeekerQuery,
} from "@/lib/astrology/routing";
import { retrieveContext, RetrievedChunk } from "./retrieve";
import type { VerifiedReference } from "./chart-prediction";

export interface FocusedPredictionSection {
  heading: string;
  content: string;
}

export interface FocusedQuestionResult {
  question: string;
  topicTitle: string;
  sections: FocusedPredictionSection[];
  shloka?: string;
  source?: string;
}

export interface FocusedPredictionResponse {
  answer1: FocusedQuestionResult;
  answer2?: FocusedQuestionResult;
  sources: VerifiedReference[];
  model: string;
}

const FocusedOutputSchema = z.object({
  topicTitle: z.string().min(2),
  sections: z
    .array(
      z.object({
        heading: z.string().min(2),
        content: z.string().min(10),
      })
    )
    .min(1),
  shloka: z.string().optional(),
  source: z.string().optional(),
});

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
 * Maps a primary Bhava to domain-specific Sanskrit & English search terms
 * so RAG retrieval stays strictly scoped to the user's question.
 */
function getDomainKeywordsForBhava(primaryBhava: number): {
  english: string;
  sanskrit: string;
} {
  switch (primaryBhava) {
    case 7:
      return {
        english:
          "marriage spouse vivaha kalatra 7th house Venus Jupiter Darakaraka Upapada Lagna marital life timing",
        sanskrit: "विवाह कलत्र सप्तम दार भार्या शुक्र गुरु उपपद",
      };
    case 10:
      return {
        english:
          "career profession Karmajiva 10th house vocation promotion leadership Saturn Sun Mercury Amatyakaraka",
        sanskrit: "दशम कर्म आजीव राज्य व्यवसाय शनि सूर्य",
      };
    case 2:
    case 11:
      return {
        english:
          "wealth finance dhana labha 2nd house 11th house income savings prosperity Jupiter Venus",
        sanskrit: "धन लाभ द्वितीय एकादश लक्ष्मी कोष बृहस्पति",
      };
    case 5:
      return {
        english:
          "children progeny putra santana education intellect purva punya 5th house Jupiter",
        sanskrit: "पुत्र सन्तान पञ्चम विद्या बुद्धि गुरु",
      };
    case 4:
      return {
        english:
          "property home land real estate vehicles mother sukha 4th house Moon Venus Mars",
        sanskrit: "चतुर्थ सुख गृह भूमि वाहन मातृ चन्द्र",
      };
    case 6:
    case 8:
      return {
        english:
          "health disease roga longevity ayus litigation debts crisis 6th house 8th house Saturn Mars",
        sanskrit: "रोग शत्रु षष्ठ अष्टम आयुष्य स्वास्थ्य शनि",
      };
    case 9:
      return {
        english:
          "dharma fortune bhagya father guru pilgrimage higher learning 9th house Sun Jupiter",
        sanskrit: "धर्म भाग्य नवम पितृ गुरु तीर्थ",
      };
    case 12:
      return {
        english:
          "foreign travel settlement overseas moksha expenditure 12th house Rahu Moon",
        sanskrit: "द्वादश व्यय विदेश यात्रा मोक्ष",
      };
    default:
      return {
        english:
          "lagna personality vitality constitution 1st house ascendant Sun Moon",
        sanskrit: "लग्न तनु प्रथम भाव स्वास्थ्य स्वभाव",
      };
  }
}

/**
 * Builds retrieval queries strictly scoped to the routed Bhava and user question.
 */
function buildQueryScopedRetrievalQueries(
  chartData: AstrologicalChartData,
  question: string,
  route: BhavaRoute
): Array<{ query: string; bhava?: number[] }> {
  const { lagna, planets, upapadaLagna } = chartData.astronomy;
  const primary = getHouseSignAndLord(lagna.rasi, route.primaryBhava);
  const primaryLordPos = planets[primary.lord];
  const karakaDetails = route.keyGrahaKarakas
    .map((g) => {
      const p = planets[g];
      return p ? `${g} in ${p.rasi} ${p.house}th house` : g;
    })
    .join(" ");

  const domain = getDomainKeywordsForBhava(route.primaryBhava);
  const targetBhavas = Array.from(
    new Set([route.primaryBhava, ...route.supportingBhavas])
  );

  const queries: Array<{ query: string; bhava?: number[] }> = [
    {
      query: `${question} ${primary.rasi} ${route.primaryBhava}th house lord ${primary.lord} in ${primaryLordPos.house}th house ${primaryLordPos.rasi} ${karakaDetails}`,
      bhava: targetBhavas,
    },
    {
      query: `${domain.english} ${
        route.primaryBhava === 7 ? `Upapada ${upapadaLagna.rasi}` : ""
      }`,
      bhava: targetBhavas,
    },
    {
      query: domain.sanskrit,
    },
    {
      query: `${chartData.runningDasha.mahadasha} Mahadasha ${chartData.runningDasha.antardasha} Antardasha ${domain.english}`,
      bhava: targetBhavas,
    },
  ];

  return queries;
}

function selectDiverseChunks(
  allHits: RetrievedChunk[],
  maxTotal = 10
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

  for (const hit of sorted) {
    if (selected.length >= maxTotal) break;
    const count = perBookCount.get(hit.bookTitle) ?? 0;
    if (count < 3) {
      selected.push(hit);
      perBookCount.set(hit.bookTitle, count + 1);
    }
  }

  for (const hit of sorted) {
    if (selected.length >= maxTotal) break;
    if (!selected.some((s) => s.chunkId === hit.chunkId)) {
      selected.push(hit);
    }
  }

  return selected;
}

function buildVerifiedChartPayload(chartData: AstrologicalChartData) {
  const { lagna, planets, upapadaLagna, mandi, transits, futureTransits, neechaBhanga } =
    chartData.astronomy;

  const houses = Array.from({ length: 12 }, (_, idx) => {
    const houseNum = idx + 1;
    const { rasi, lord } = getHouseSignAndLord(lagna.rasi, houseNum);
    const occupants = Object.entries(planets)
      .filter(([, p]) => p.house === houseNum)
      .map(([name]) => name);
    return {
      house: houseNum,
      rasi,
      lord,
      occupants,
    };
  });

  return {
    native: {
      name: chartData.native.name,
      gender: chartData.native.gender,
      dob: chartData.native.dob,
      tob: chartData.native.tob,
      place: chartData.native.place,
    },
    ayanamsa: chartData.astronomy.ayanamsa,
    lagna,
    houses,
    planets,
    upapadaLagna,
    mandi,
    neechaBhanga: neechaBhanga ?? [],
    charaKarakas: chartData.charaKarakas ?? [],
    runningDasha: chartData.runningDasha,
    dashaTimeline: chartData.dashaTimeline?.slice(0, 6) ?? [],
    currentTransits: transits,
    upcomingTransits: futureTransits ?? [],
    diagnostics: chartData.diagnostics,
  };
}

function parseJsonResponse(raw: string): z.infer<typeof FocusedOutputSchema> | null {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    const parsed = JSON.parse(cleaned);
    const validated = FocusedOutputSchema.safeParse(parsed);
    return validated.success ? validated.data : null;
  } catch {
    return null;
  }
}

async function generateSingleFocusedAnswer(
  question: string,
  route: BhavaRoute,
  chartData: AstrologicalChartData
): Promise<{ result: FocusedQuestionResult; sources: VerifiedReference[]; model: string }> {
  const queries = buildQueryScopedRetrievalQueries(chartData, question, route);
  const hitArrays = await Promise.all(
    queries.map((q) => retrieveContext(q.query, { topK: 5, bhava: q.bhava }))
  );
  const selected = selectDiverseChunks(hitArrays.flat(), 10);

  const verifiedRefs: VerifiedReference[] = selected.map((h, i) => ({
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
    .map(
      (ref) =>
        `[${ref.refId}] (Book: "${ref.bookTitle}" | Chapter: ${
          ref.chapter || "General"
        } | Page: ${ref.page}${ref.slokaRef ? ` | ${ref.slokaRef}` : ""})\n${ref.content}`
    )
    .join("\n\n---\n\n");

  const chartPayload = buildVerifiedChartPayload(chartData);

  const systemPrompt = `You are a classical Vedic Jyotiṣa scholar answering ONE specific seeker question using ONLY verified sidereal chart data and retrieved classical scripture passages.

CRITICAL QUERY-SCOPING RULES:
1. STRICT TOPIC FOCUS: Answer ONLY what the user asked. Do NOT generate unrelated sections (e.g., if the question is about marriage, do NOT include career, wealth, personality, or general horoscope overviews; if the question is about career, do NOT include marriage/spouse).
2. DYNAMIC SECTION STRUCTURE: Choose 2 to 4 focused sections tailored strictly to the question:
   - Include a planetary/bhāva analysis of the exact house, house lord, relevant karakas (e.g. for marriage: 7th house, 7th lord, Venus, Jupiter, Dārakāraka from charaKarakas, Upapada Lagna, and D9 Navāṁśa placements; for career: 10th house, 10th lord, 6th/11th, Saturn, Sun, Mercury, Amātyakāraka).
   - Include timing using Mahādaśā, Antardaśā, Pratyantardaśā, dashaTimeline, and transits ONLY where supported by the provided JSON.
   - Include domain-specific characteristics and potential challenges directly relevant to the question.
   - Include Doṣas (e.g., Kuja Doṣa, Upapada affliction, Pitṛ Doṣa) and traditional remedies ONLY when directly relevant to the question AND supported by the chart diagnostics/placements.
3. VERIFIED CHART DATA ONLY: Never assume, guess, or invent any planetary placement, aspect, or degree. Cite only placements present in the JSON.
4. SCRIPTURE GROUNDING: Optionally include one relevant Sanskrit śloka (Devanāgarī + IAST) ONLY if present in the retrieved passages, with its exact Book Title/Chapter as "source". Never invent verses.
5. NO MACHINE TAGS: Never include [REF-1], [BPHS], or internal rule IDs in your text.

Return ONLY valid JSON matching this schema:
{
  "topicTitle": "Short focused title for the question",
  "sections": [
    { "heading": "Focused subheading", "content": "Detailed chart-grounded analysis..." }
  ],
  "shloka": "Optional Devanagari + IAST verse from retrieved passages",
  "source": "Optional Book Title, Chapter"
}`;

  const bhavaDef = BHAVA_ROUTING_DEFINITIONS.find(
    (b) => b.house === route.primaryBhava
  );
  const bhavaName = bhavaDef?.name ?? `House ${route.primaryBhava}`;

  const userPrompt = `SEEKER QUESTION:
"${question}"

ROUTED BHAVA CONTEXT:
Primary Bhāva: ${route.primaryBhava} (${bhavaName})
Supporting Bhāvas: ${route.supportingBhavas.join(", ")}
Key Kārakas: ${route.keyGrahaKarakas.join(", ")}

VERIFIED BIRTH CHART JSON:
${JSON.stringify(chartPayload, null, 2)}

RETRIEVED CLASSICAL BOOK PASSAGES:
${refContextText || "No specific passages retrieved; rely strictly on the verified birth chart JSON without citing a verse."}`;

  let parsed: z.infer<typeof FocusedOutputSchema> | null = null;
  let usedModel = "fallback-synthesizer";

  const googleKey = getGoogleKey();
  if (googleKey) {
    const google = createGoogleGenerativeAI({ apiKey: googleKey });
    const models = Array.from(
      new Set([
        "gemini-2.5-flash",
        env.GOOGLE_CHAT_MODEL || "gemini-2.5-flash-lite",
        "gemini-2.5-flash-lite",
      ])
    );

    for (const modelName of models) {
      try {
        const { text } = await generateText({
          model: google(modelName),
          system: systemPrompt,
          prompt: userPrompt,
          temperature: 0.2,
          maxRetries: 1,
        });
        const candidate = parseJsonResponse(text);
        if (candidate) {
          parsed = candidate;
          usedModel = modelName;
          break;
        }
      } catch (err) {
        console.warn(`[QueryPrediction] Gemini '${modelName}' failed:`, err);
      }
    }
  }

  if (
    !parsed &&
    env.OPENAI_API_KEY &&
    env.OPENAI_API_KEY !== "your-openai-api-key"
  ) {
    try {
      const modelName = env.OPENAI_CHAT_MODEL || "gpt-4o-mini";
      const { text } = await generateText({
        model: openai(modelName),
        system: systemPrompt,
        prompt: userPrompt,
        temperature: 0.2,
        maxRetries: 1,
      });
      const candidate = parseJsonResponse(text);
      if (candidate) {
        parsed = candidate;
        usedModel = modelName;
      }
    } catch (err) {
      console.warn("[QueryPrediction] OpenAI fallback failed:", err);
    }
  }

  if (!parsed) {
    const primary = getHouseSignAndLord(
      chartData.astronomy.lagna.rasi,
      route.primaryBhava
    );
    const lordPos = chartData.astronomy.planets[primary.lord];
    const dk = chartData.charaKarakas?.find((c) => c.shortCode === "DK");
    const dasha = chartData.runningDasha;
    parsed = {
      topicTitle: `${bhavaName} — Focused Analysis`,
      sections: [
        {
          heading: `${route.primaryBhava}th House & Key Placements`,
          content: `Your ${route.primaryBhava}th house falls in ${primary.rasi}, ruled by ${primary.lord} placed in the ${lordPos.house}th house (${lordPos.rasi}, ${lordPos.dignity}).${
            route.primaryBhava === 7 && dk
              ? ` Your Dārakāraka is ${dk.graha} in ${dk.rasi} (house ${dk.house}), and Upapada Lagna is in ${chartData.astronomy.upapadaLagna.rasi}.`
              : ""
          }`,
        },
        {
          heading: "Timing via Daśā & Transits",
          content: `You are currently running ${dasha.mahadasha} Mahādaśā, ${dasha.antardasha} Antardaśā, and ${dasha.pratyantardasha} Pratyantardaśā (ending ${dasha.endDate}).`,
        },
      ],
    };
  }

  return {
    result: {
      question,
      topicTitle: parsed.topicTitle,
      sections: parsed.sections,
      shloka: parsed.shloka?.trim() || undefined,
      source: parsed.source?.trim() || undefined,
    },
    sources: verifiedRefs,
    model: usedModel,
  };
}

/**
 * Generates strictly query-scoped RAG predictions for 1 or 2 user questions
 * without falling back to a fixed full-horoscope template.
 */
export async function generateFocusedQueryPrediction(
  chartData: AstrologicalChartData,
  firstQuery: string,
  secondQuery?: string
): Promise<FocusedPredictionResponse> {
  const q1 = firstQuery.trim();
  const q2 = secondQuery?.trim() || "";

  const route1 = routeSeekerQuery(q1);
  const res1Promise = generateSingleFocusedAnswer(q1, route1, chartData);

  const res2Promise = q2
    ? generateSingleFocusedAnswer(q2, routeSeekerQuery(q2), chartData)
    : Promise.resolve(null);

  const [res1, res2] = await Promise.all([res1Promise, res2Promise]);

  const byChunk = new Map<number, VerifiedReference>();
  for (const s of [...res1.sources, ...(res2?.sources ?? [])]) {
    const prev = byChunk.get(s.chunkId);
    if (!prev || s.score > prev.score) {
      byChunk.set(s.chunkId, s);
    }
  }

  return {
    answer1: res1.result,
    answer2: res2?.result,
    sources: Array.from(byChunk.values()).sort((a, b) => b.score - a.score),
    model: res1.model,
  };
}
