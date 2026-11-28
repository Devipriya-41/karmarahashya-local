import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { env } from "@/lib/config/env";
import { AstrologicalChartData } from "@/lib/astrology/types";
import { RASI_LORDS, RASI_NAMES } from "@/lib/astrology/astronomy";
import { retrieveContext, RetrievedChunk } from "./retrieve";

export interface RagCitation {
  chunkId: number;
  bookTitle: string;
  author: string | null;
  authority: string | null;
  chapter: string | null;
  slokaRef: string | null;
  page: number;
  excerpt: string;
}

export interface RagSectionOutput {
  summary: string;
  shloka?: string;
  citations: RagCitation[];
}

export interface FullChartRagReport {
  panchanga: RagSectionOutput;
  dashaBhukti: RagSectionOutput;
  grahaStatus: RagSectionOutput;
  vedicPredictions: {
    overview: RagSectionOutput;
    lagnaPersonality: RagSectionOutput;
    careerKarma: RagSectionOutput;
    marriageRelationships: RagSectionOutput;
    wealthFortune: RagSectionOutput;
  };
  doshas: RagSectionOutput;
  charaKarakas: RagSectionOutput;
  model: string;
}

const SectionKeySchema = z.object({
  summary: z.string(),
  shloka: z.string().optional(),
});

const FullReportJsonSchema = z.object({
  panchanga: SectionKeySchema,
  dashaBhukti: SectionKeySchema,
  grahaStatus: SectionKeySchema,
  vedicPredictions: z.object({
    overview: SectionKeySchema,
    lagnaPersonality: SectionKeySchema,
    careerKarma: SectionKeySchema,
    marriageRelationships: SectionKeySchema,
    wealthFortune: SectionKeySchema,
  }),
  doshas: SectionKeySchema,
  charaKarakas: SectionKeySchema,
});

function getGoogleKey(): string {
  return (
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    env.GEMINI_API_KEY ||
    ""
  ).trim();
}

function toCitations(chunks: RetrievedChunk[], limit = 4): RagCitation[] {
  const seen = new Set<number>();
  const out: RagCitation[] = [];
  const perBook = new Map<string, number>();

  for (const c of chunks) {
    if (seen.has(c.chunkId)) continue;
    const count = perBook.get(c.bookTitle) ?? 0;
    if (count >= 2 && out.length < limit) continue;
    seen.add(c.chunkId);
    perBook.set(c.bookTitle, count + 1);
    out.push({
      chunkId: c.chunkId,
      bookTitle: c.bookTitle,
      author: c.author,
      authority: c.authority,
      chapter: c.chapter,
      slokaRef: c.slokaRef ?? null,
      page: c.page,
      excerpt: c.content.replace(/\s+/g, " ").trim().slice(0, 320),
    });
    if (out.length >= limit) break;
  }

  return out;
}

function formatChunksForPrompt(label: string, citations: RagCitation[]): string {
  if (citations.length === 0) {
    return `### ${label}\nNo PDF book passages retrieved.`;
  }
  return (
    `### ${label}\n` +
    citations
      .map(
        (c, i) =>
          `[${i + 1}] Book: "${c.bookTitle}" | Chapter: ${c.chapter || "General"} | Page: ${c.page}${
            c.slokaRef ? ` | ${c.slokaRef}` : ""
          }\n${c.excerpt}`
      )
      .join("\n\n")
  );
}

function buildFallbackSection(
  intro: string,
  citations: RagCitation[]
): RagSectionOutput {
  if (citations.length === 0) {
    return { summary: intro, citations: [] };
  }
  const refsText = citations
    .slice(0, 2)
    .map(
      (c) =>
        `From ${c.bookTitle}${c.chapter ? ` (${c.chapter})` : ""}, p. ${c.page}: "${c.excerpt.slice(0, 200)}..."`
    )
    .join(" ");
  return {
    summary: `${intro}\n\n${refsText}`,
    citations,
  };
}

export async function generateFullChartRagReport(
  chartData: AstrologicalChartData
): Promise<FullChartRagReport> {
  const { lagna, planets, upapadaLagna, neechaBhanga } = chartData.astronomy;
  const { panchanga, charaKarakas } = chartData;
  const moon = planets.Moon;
  const lagnaIdx = RASI_NAMES.indexOf(lagna.rasi);
  const h7Rasi = RASI_NAMES[(lagnaIdx + 6) % 12];
  const h7Lord = RASI_LORDS[h7Rasi];
  const h10Rasi = RASI_NAMES[(lagnaIdx + 9) % 12];
  const h10Lord = RASI_LORDS[h10Rasi];
  const ak = charaKarakas?.[0];
  const dk = charaKarakas?.[7];

  const [
    panchangaHits,
    dashaHits,
    grahaHits,
    lagnaHits,
    careerHits,
    marriageHits,
    wealthHits,
    doshaHits,
    karakaHits,
  ] = await Promise.all([
    retrieveContext(
      `Panchanga ${panchanga?.vara.name || ""} ${panchanga?.tithi.name || ""} ${moon.nakshatra} nakshatra yoga karana birth phala`,
      { topK: 5, pdfOnly: true }
    ),
    retrieveContext(
      `Vimshottari Dasha Bhukti ${chartData.runningDasha.mahadasha} Mahadasha ${chartData.runningDasha.antardasha} Antardasha phala`,
      { topK: 5, pdfOnly: true }
    ),
    retrieveContext(
      `Graha dignity avastha exaltation debilitation ${neechaBhanga?.length ? "Neecha Bhanga" : ""} Panchadha Maitri planetary strength`,
      { topK: 5, pdfOnly: true }
    ),
    retrieveContext(
      `${lagna.rasi} Lagna ${lagna.lord} ${moon.rasi} Moon ${moon.nakshatra} temperament appearance personality`,
      { topK: 5, bhava: [1], pdfOnly: true }
    ),
    retrieveContext(
      `career profession 10th house ${h10Rasi} ${h10Lord} in ${planets[h10Lord].house}th house 11th house Karmajiva`,
      { topK: 5, bhava: [10, 11], pdfOnly: true }
    ),
    retrieveContext(
      `marriage spouse vivaha kalatra 7th house ${h7Rasi} ${h7Lord} in ${planets[h7Lord].house}th house Upapada ${upapadaLagna.rasi} Venus`,
      { topK: 5, bhava: [7, 5], pdfOnly: true }
    ),
    retrieveContext(
      `wealth dhana 2nd house 9th house dharma bhagya 11th house labha financial prosperity`,
      { topK: 5, bhava: [2, 9, 11], pdfOnly: true }
    ),
    retrieveContext(
      `Kuja Dosha Manglik Pitru Dosha Mandi Kula Devata 9th house affliction exemptions remedies`,
      { topK: 5, pdfOnly: true }
    ),
    retrieveContext(
      `Chara Karaka Atmakaraka Amatyakaraka Darakaraka Jaimini ${ak?.graha || ""} ${dk?.graha || ""} BPHS`,
      { topK: 5, pdfOnly: true }
    ),
  ]);

  const cPanchanga = toCitations(panchangaHits, 4);
  const cDasha = toCitations(dashaHits, 4);
  const cGraha = toCitations(grahaHits, 4);
  const cOverview = toCitations([...lagnaHits, ...grahaHits], 4);
  const cLagna = toCitations(lagnaHits, 4);
  const cCareer = toCitations(careerHits, 4);
  const cMarriage = toCitations(marriageHits, 4);
  const cWealth = toCitations(wealthHits, 4);
  const cDosha = toCitations(doshaHits, 4);
  const cKaraka = toCitations(karakaHits, 4);

  const chartContext = {
    native: chartData.native,
    lagna,
    panchanga,
    runningDasha: chartData.runningDasha,
    planets: Object.fromEntries(
      Object.entries(planets).map(([k, v]) => [
        k,
        {
          rasi: v.rasi,
          house: v.house,
          degree: v.degree,
          dignity: v.dignity,
          nakshatra: v.nakshatra,
          pada: v.pada,
          isRetrograde: v.isRetrograde,
          navamsaRasi: v.navamsaRasi,
        },
      ])
    ),
    mandi: chartData.astronomy.mandi,
    upapadaLagna,
    neechaBhanga,
    diagnostics: {
      kujaDosha: chartData.diagnostics.kujaDosha,
      pitruDosha: chartData.diagnostics.pitruDosha,
      kulaDevataSapa: chartData.diagnostics.kulaDevataSapa,
      upapadaViyoga: chartData.diagnostics.upapadaViyoga,
    },
    charaKarakas: charaKarakas?.map((c) => ({
      karaka: c.karaka,
      shortCode: c.shortCode,
      graha: c.graha,
      rasi: c.rasi,
      degree: c.degree,
      house: c.house,
    })),
  };

  const passagesBlock = [
    formatChunksForPrompt("PANCHANGA", cPanchanga),
    formatChunksForPrompt("DASHA_BHUKTI", cDasha),
    formatChunksForPrompt("GRAHA_STATUS", cGraha),
    formatChunksForPrompt("LAGNA_PERSONALITY", cLagna),
    formatChunksForPrompt("CAREER_KARMA", cCareer),
    formatChunksForPrompt("MARRIAGE_RELATIONSHIPS", cMarriage),
    formatChunksForPrompt("WEALTH_FORTUNE", cWealth),
    formatChunksForPrompt("DOSHAS", cDosha),
    formatChunksForPrompt("CHARA_KARAKAS", cKaraka),
  ].join("\n\n");

  const systemPrompt = `You are a classical Vedic Jyotiṣa scholar. Synthesize a complete Birth Chart report strictly from:
1. The deterministically calculated sidereal chart JSON.
2. The retrieved passages from imported classical Sanskrit/English PDF books.

RULES:
- Every interpretive claim MUST be grounded in the retrieved PDF book passages and the exact chart placements.
- Cite the classical book titles (e.g., Bṛhat Parāśara Horā Śāstra, Bṛhat Jātaka, Jātaka Bharaṇam, Jātaka Chandrikā, Bṛhat Saṁhitā, Daivajña Kāmadhenu, Importance of Maandi) naturally in the prose.
- Include an optional "shloka" field ONLY if an actual Sanskrit verse or verbatim classical rule appears in the retrieved passages for that section; never invent a verse.
- Return ONLY valid JSON matching the exact schema:
{
  "panchanga": { "summary": "2-4 sentences", "shloka": "optional" },
  "dashaBhukti": { "summary": "2-4 sentences", "shloka": "optional" },
  "grahaStatus": { "summary": "3-5 sentences", "shloka": "optional" },
  "vedicPredictions": {
    "overview": { "summary": "2-3 sentences", "shloka": "optional" },
    "lagnaPersonality": { "summary": "2-4 sentences", "shloka": "optional" },
    "careerKarma": { "summary": "2-4 sentences", "shloka": "optional" },
    "marriageRelationships": { "summary": "2-4 sentences", "shloka": "optional" },
    "wealthFortune": { "summary": "2-4 sentences", "shloka": "optional" }
  },
  "doshas": { "summary": "2-4 sentences", "shloka": "optional" },
  "charaKarakas": { "summary": "2-4 sentences", "shloka": "optional" }
}`;

  const prompt = `CHART DATA:\n${JSON.stringify(chartContext, null, 2)}\n\nRETRIEVED PDF BOOK PASSAGES:\n${passagesBlock}`;

  let parsed: z.infer<typeof FullReportJsonSchema> | null = null;
  let usedModel = "pdf-rag-extractive";

  const googleKey = getGoogleKey();
  if (googleKey) {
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
          prompt,
          temperature: 0.2,
          maxRetries: 1,
        });
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const candidate = FullReportJsonSchema.safeParse(JSON.parse(jsonMatch[0]));
          if (candidate.success) {
            parsed = candidate.data;
            usedModel = modelName;
            break;
          }
        }
      } catch (err) {
        console.warn(`[FullChartReport] Gemini '${modelName}' failed:`, err);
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
        prompt,
        temperature: 0.2,
        maxRetries: 1,
      });
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const candidate = FullReportJsonSchema.safeParse(JSON.parse(jsonMatch[0]));
        if (candidate.success) {
          parsed = candidate.data;
          usedModel = modelName;
        }
      }
    } catch (err) {
      console.warn("[FullChartReport] OpenAI fallback failed:", err);
    }
  }

  if (parsed) {
    return {
      panchanga: { ...parsed.panchanga, citations: cPanchanga },
      dashaBhukti: { ...parsed.dashaBhukti, citations: cDasha },
      grahaStatus: { ...parsed.grahaStatus, citations: cGraha },
      vedicPredictions: {
        overview: { ...parsed.vedicPredictions.overview, citations: cOverview },
        lagnaPersonality: { ...parsed.vedicPredictions.lagnaPersonality, citations: cLagna },
        careerKarma: { ...parsed.vedicPredictions.careerKarma, citations: cCareer },
        marriageRelationships: {
          ...parsed.vedicPredictions.marriageRelationships,
          citations: cMarriage,
        },
        wealthFortune: { ...parsed.vedicPredictions.wealthFortune, citations: cWealth },
      },
      doshas: { ...parsed.doshas, citations: cDosha },
      charaKarakas: { ...parsed.charaKarakas, citations: cKaraka },
      model: usedModel,
    };
  }

  // Deterministic extractive fallback using actual retrieved PDF chunks
  return {
    panchanga: buildFallbackSection(
      `Birth occurred on ${panchanga?.vara.sanskrit || ""} (${panchanga?.vara.name || ""}) under ${panchanga?.tithi.name || ""} Tithi, ${moon.nakshatra} Nakṣatra (Pada ${moon.pada}), ${panchanga?.yoga.name || ""} Yoga, and ${panchanga?.karana.name || ""} Karaṇa.`,
      cPanchanga
    ),
    dashaBhukti: buildFallbackSection(
      `Active Vimśottarī period is ${chartData.runningDasha.mahadasha} Mahādaśā – ${chartData.runningDasha.antardasha} Antardaśā – ${chartData.runningDasha.pratyantardasha} Pratyantardaśā (${chartData.runningDasha.startDate} to ${chartData.runningDasha.endDate}).`,
      cDasha
    ),
    grahaStatus: buildFallbackSection(
      `Lagna is ${lagna.rasi} (${lagna.degree}°) ruled by ${lagna.lord}, with Moon in ${moon.rasi} (${moon.nakshatra}).`,
      cGraha
    ),
    vedicPredictions: {
      overview: buildFallbackSection(
        `Overall chart synthesis for ${lagna.rasi} Lagna and ${moon.rasi} Rāśi.`,
        cOverview
      ),
      lagnaPersonality: buildFallbackSection(
        `${lagna.rasi} Ascendant with Lagna lord ${lagna.lord} placed in the ${planets[lagna.lord].house}th house (${planets[lagna.lord].rasi}).`,
        cLagna
      ),
      careerKarma: buildFallbackSection(
        `10th house is ${h10Rasi} ruled by ${h10Lord} in the ${planets[h10Lord].house}th house (${planets[h10Lord].rasi}).`,
        cCareer
      ),
      marriageRelationships: buildFallbackSection(
        `7th house is ${h7Rasi} ruled by ${h7Lord} in the ${planets[h7Lord].house}th house, with Upapada Lagna in ${upapadaLagna.rasi}.`,
        cMarriage
      ),
      wealthFortune: buildFallbackSection(
        `Dhana, Bhāgya, and Lābha analysis grounded in 2nd, 9th, and 11th house placements.`,
        cWealth
      ),
    },
    doshas: buildFallbackSection(
      `Doṣa evaluation: Kuja Doṣa is ${chartData.diagnostics.kujaDosha.present ? "present" : "absent"}; Pitṛ Doṣa is ${chartData.diagnostics.pitruDosha.present ? "present" : "absent"}.`,
      cDosha
    ),
    charaKarakas: buildFallbackSection(
      `Ātmakāraka is ${ak?.graha || "N/A"} (${ak?.rasi || ""}) and Dārakāraka is ${dk?.graha || "N/A"} (${dk?.rasi || ""}).`,
      cKaraka
    ),
    model: usedModel,
  };
}
