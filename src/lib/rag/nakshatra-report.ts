import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { env } from "@/lib/config/env";
import { AstrologicalChartData } from "@/lib/astrology/types";
import { RASI_LORDS } from "@/lib/astrology/astronomy";
import { retrieveContext, RetrievedChunk } from "./retrieve";
import type { RagCitation, RagSectionOutput } from "./full-chart-report";

export interface NakshatraAttributes {
  nakshatra: string;
  pada: number;
  starLord: string;
  rasi: string;
  rasiLord: string;
  gana: string;
  yoni: string;
  nadi: string;
  deity: string;
  symbol: string;
  dayAloneDecides?: boolean;
  startOfDayNakshatra?: string;
  endOfDayNakshatra?: string;
}

export interface NakshatraRagReport {
  attributes: NakshatraAttributes;
  janmaPhala: RagSectionOutput;
  temperament: RagSectionOutput;
  careerCompatibility: RagSectionOutput;
  dashaWorship: RagSectionOutput;
  model: string;
}

const NAKSHATRA_TABLE: Record<
  string,
  { gana: string; yoni: string; nadi: string; deity: string; symbol: string }
> = {
  Ashwini: { gana: "Deva", yoni: "Horse (Ashwa)", nadi: "Ādi (Vāta)", deity: "Aśvinī Kumāras", symbol: "Horse's head" },
  Bharani: { gana: "Manuṣya", yoni: "Elephant (Gaja)", nadi: "Madhya (Pitta)", deity: "Yama", symbol: "Yoni / Triangle" },
  Krittika: { gana: "Rākṣasa", yoni: "Sheep (Meṣa)", nadi: "Antya (Kapha)", deity: "Agni", symbol: "Razor / Flame" },
  Rohini: { gana: "Manuṣya", yoni: "Serpent (Sarpa)", nadi: "Antya (Kapha)", deity: "Brahmā / Prajāpati", symbol: "Ox-cart / Chariot" },
  Mrigashira: { gana: "Deva", yoni: "Serpent (Sarpa)", nadi: "Madhya (Pitta)", deity: "Soma (Candra)", symbol: "Deer's head" },
  Ardra: { gana: "Manuṣya", yoni: "Dog (Śvāna)", nadi: "Ādi (Vāta)", deity: "Rudra", symbol: "Teardrop / Diamond" },
  Punarvasu: { gana: "Deva", yoni: "Cat (Mārjāra)", nadi: "Ādi (Vāta)", deity: "Aditi", symbol: "Bow and quiver" },
  Pushya: { gana: "Deva", yoni: "Sheep (Meṣa)", nadi: "Madhya (Pitta)", deity: "Bṛhaspati", symbol: "Cow's udder / Lotus" },
  Ashlesha: { gana: "Rākṣasa", yoni: "Cat (Mārjāra)", nadi: "Antya (Kapha)", deity: "Nāgas (Sarpas)", symbol: "Coiled serpent" },
  Magha: { gana: "Rākṣasa", yoni: "Rat (Mūṣaka)", nadi: "Antya (Kapha)", deity: "Pitṛs (Ancestors)", symbol: "Royal throne" },
  "Purva Phalguni": { gana: "Manuṣya", yoni: "Rat (Mūṣaka)", nadi: "Madhya (Pitta)", deity: "Bhaga", symbol: "Front legs of bed / Hammock" },
  "Uttara Phalguni": { gana: "Manuṣya", yoni: "Cow (Go)", nadi: "Ādi (Vāta)", deity: "Aryaman", symbol: "Back legs of bed" },
  Hasta: { gana: "Deva", yoni: "Buffalo (Mahiṣa)", nadi: "Ādi (Vāta)", deity: "Savitṛ (Sūrya)", symbol: "Open hand / Palm" },
  Chitra: { gana: "Rākṣasa", yoni: "Tiger (Vyāghra)", nadi: "Madhya (Pitta)", deity: "Tvaṣṭṛ / Viśvakarmā", symbol: "Bright jewel / Pearl" },
  Swati: { gana: "Deva", yoni: "Buffalo (Mahiṣa)", nadi: "Antya (Kapha)", deity: "Vāyu", symbol: "Coral / Young shoot" },
  Vishakha: { gana: "Rākṣasa", yoni: "Tiger (Vyāghra)", nadi: "Antya (Kapha)", deity: "Indra & Agni", symbol: "Triumphal arch" },
  Anuradha: { gana: "Deva", yoni: "Deer (Mṛga)", nadi: "Madhya (Pitta)", deity: "Mitra", symbol: "Lotus" },
  Jyeshtha: { gana: "Rākṣasa", yoni: "Deer (Mṛga)", nadi: "Ādi (Vāta)", deity: "Indra", symbol: "Umbrella / Earring" },
  Mula: { gana: "Rākṣasa", yoni: "Dog (Śvāna)", nadi: "Ādi (Vāta)", deity: "Nirṛti", symbol: "Bunch of roots" },
  "Purva Ashadha": { gana: "Manuṣya", yoni: "Monkey (Vānara)", nadi: "Madhya (Pitta)", deity: "Āpas (Water)", symbol: "Winnowing fan" },
  "Uttara Ashadha": { gana: "Manuṣya", yoni: "Mongoose (Nakula)", nadi: "Antya (Kapha)", deity: "Viśvedevas", symbol: "Elephant tusk" },
  Shravana: { gana: "Deva", yoni: "Monkey (Vānara)", nadi: "Antya (Kapha)", deity: "Viṣṇu", symbol: "Ear / Three footprints" },
  Dhanishta: { gana: "Rākṣasa", yoni: "Lion (Siṁha)", nadi: "Madhya (Pitta)", deity: "Aṣṭa Vasus", symbol: "Drum (Mṛdaṅga)" },
  Shatabhisha: { gana: "Rākṣasa", yoni: "Horse (Ashwa)", nadi: "Ādi (Vāta)", deity: "Varuṇa", symbol: "Empty circle / 100 stars" },
  "Purva Bhadrapada": { gana: "Manuṣya", yoni: "Lion (Siṁha)", nadi: "Ādi (Vāta)", deity: "Aja Ekapāda", symbol: "Sword / Two-faced man" },
  "Uttara Bhadrapada": { gana: "Manuṣya", yoni: "Cow (Go)", nadi: "Madhya (Pitta)", deity: "Ahir Budhnya", symbol: "Twins / Back legs of cot" },
  Revati: { gana: "Deva", yoni: "Elephant (Gaja)", nadi: "Antya (Kapha)", deity: "Pūṣan", symbol: "Pair of fish / Drum" },
};

const SectionSchema = z.object({
  summary: z.string(),
  shloka: z.string().optional(),
});

const NakshatraReportJsonSchema = z.object({
  janmaPhala: SectionSchema,
  temperament: SectionSchema,
  careerCompatibility: SectionSchema,
  dashaWorship: SectionSchema,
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

function formatChunks(label: string, citations: RagCitation[]): string {
  if (citations.length === 0) return `### ${label}\nNo PDF book passages retrieved.`;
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

function buildFallback(intro: string, citations: RagCitation[]): RagSectionOutput {
  if (citations.length === 0) return { summary: intro, citations: [] };
  const refs = citations
    .slice(0, 2)
    .map(
      (c) =>
        `From ${c.bookTitle}${c.chapter ? ` (${c.chapter})` : ""}, p. ${c.page}: "${c.excerpt.slice(0, 200)}..."`
    )
    .join(" ");
  return { summary: `${intro}\n\n${refs}`, citations };
}

export async function generateNakshatraRagReport(
  chartData: AstrologicalChartData,
  daySpan?: {
    dayAloneDecides: boolean;
    startOfDayNakshatra: string;
    endOfDayNakshatra: string;
  }
): Promise<NakshatraRagReport> {
  const moon = chartData.astronomy.planets.Moon;
  const meta = NAKSHATRA_TABLE[moon.nakshatra] || {
    gana: "—",
    yoni: "—",
    nadi: "—",
    deity: "—",
    symbol: "—",
  };

  const attributes: NakshatraAttributes = {
    nakshatra: moon.nakshatra,
    pada: moon.pada,
    starLord: moon.starLord,
    rasi: moon.rasi,
    rasiLord: RASI_LORDS[moon.rasi],
    ...meta,
    ...(daySpan ? daySpan : {}),
  };

  const [phalaHits, tempHits, careerHits, dashaHits] = await Promise.all([
    retrieveContext(
      `${moon.nakshatra} nakshatra pada ${moon.pada} ${moon.rasi} Moon janma nakshatra phala Brihat Samhita BPHS`,
      { topK: 5, pdfOnly: true }
    ),
    retrieveContext(
      `${moon.nakshatra} temperament nature personality ${meta.deity} ${meta.gana} gana`,
      { topK: 5, pdfOnly: true }
    ),
    retrieveContext(
      `${moon.nakshatra} ${moon.rasi} career livelihood compatibility gana yoni nadi`,
      { topK: 5, pdfOnly: true }
    ),
    retrieveContext(
      `${moon.starLord} Vimshottari Dasha nakshatra deity ${meta.deity} worship remedies`,
      { topK: 5, pdfOnly: true }
    ),
  ]);

  const cPhala = toCitations(phalaHits, 4);
  const cTemp = toCitations(tempHits, 4);
  const cCareer = toCitations(careerHits, 4);
  const cDasha = toCitations(dashaHits, 4);

  const passagesBlock = [
    formatChunks("JANMA_NAKSHATRA_PHALA", cPhala),
    formatChunks("TEMPERAMENT_NATURE", cTemp),
    formatChunks("CAREER_COMPATIBILITY", cCareer),
    formatChunks("DASHA_WORSHIP", cDasha),
  ].join("\n\n");

  const systemPrompt = `You are a classical Vedic Jyotiṣa scholar explaining a native's Janma Nakṣatra.
Synthesize each section strictly from:
1. The deterministically calculated Moon Nakṣatra, Pada, Rāśi, and classical attributes.
2. The retrieved passages from imported classical Sanskrit/English PDF books.

RULES:
- Ground every interpretive claim in the retrieved PDF passages and the native's exact Nakṣatra/Pada/Rāśi.
- Cite the classical book titles naturally in the prose.
- Include an optional "shloka" field ONLY if an actual Sanskrit verse or verbatim rule appears in the retrieved passages; never invent a verse.
- Return ONLY valid JSON matching:
{
  "janmaPhala": { "summary": "2-4 sentences", "shloka": "optional" },
  "temperament": { "summary": "2-4 sentences", "shloka": "optional" },
  "careerCompatibility": { "summary": "2-4 sentences", "shloka": "optional" },
  "dashaWorship": { "summary": "2-4 sentences", "shloka": "optional" }
}`;

  const prompt = `NATIVE & NAKSHATRA DATA:\n${JSON.stringify(
    { native: chartData.native, attributes, lagna: chartData.astronomy.lagna },
    null,
    2
  )}\n\nRETRIEVED PDF BOOK PASSAGES:\n${passagesBlock}`;

  let parsed: z.infer<typeof NakshatraReportJsonSchema> | null = null;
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
          const candidate = NakshatraReportJsonSchema.safeParse(JSON.parse(jsonMatch[0]));
          if (candidate.success) {
            parsed = candidate.data;
            usedModel = modelName;
            break;
          }
        }
      } catch (err) {
        console.warn(`[NakshatraReport] Gemini '${modelName}' failed:`, err);
      }
    }
  }

  if (!parsed && env.OPENAI_API_KEY && env.OPENAI_API_KEY !== "your-openai-api-key") {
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
        const candidate = NakshatraReportJsonSchema.safeParse(JSON.parse(jsonMatch[0]));
        if (candidate.success) {
          parsed = candidate.data;
          usedModel = modelName;
        }
      }
    } catch (err) {
      console.warn("[NakshatraReport] OpenAI fallback failed:", err);
    }
  }

  if (parsed) {
    return {
      attributes,
      janmaPhala: { ...parsed.janmaPhala, citations: cPhala },
      temperament: { ...parsed.temperament, citations: cTemp },
      careerCompatibility: { ...parsed.careerCompatibility, citations: cCareer },
      dashaWorship: { ...parsed.dashaWorship, citations: cDasha },
      model: usedModel,
    };
  }

  return {
    attributes,
    janmaPhala: buildFallback(
      `${chartData.native.name} is born under ${moon.nakshatra} Nakṣatra (Pada ${moon.pada}) in ${moon.rasi} Rāśi, ruled by ${moon.starLord}.`,
      cPhala
    ),
    temperament: buildFallback(
      `${moon.nakshatra} belongs to ${meta.gana} Gaṇa, ${meta.yoni} Yoni, and ${meta.nadi} Nāḍī, presided over by ${meta.deity}.`,
      cTemp
    ),
    careerCompatibility: buildFallback(
      `Compatibility and vocational tendencies associated with ${moon.nakshatra} and ${moon.rasi} Moon.`,
      cCareer
    ),
    dashaWorship: buildFallback(
      `Birth Vimśottarī Daśā begins under ${moon.starLord}, with presiding deity ${meta.deity}.`,
      cDasha
    ),
    model: usedModel,
  };
}
