import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { env } from "@/lib/config/env";
import { AstrologicalChartData } from "@/lib/astrology/types";
import { retrieveContext, RetrievedChunk } from "./retrieve";
import type { RagCitation, RagSectionOutput } from "./full-chart-report";

export interface DoshaRagReport {
  overview: RagSectionOutput;
  kujaDosha: RagSectionOutput;
  pitruDosha: RagSectionOutput;
  kulaDevataSapa: RagSectionOutput;
  upapadaViyoga: RagSectionOutput;
  remedies: RagSectionOutput;
  model: string;
}

const SectionSchema = z.object({
  summary: z.string(),
  shloka: z.string().optional(),
});

const DoshaReportJsonSchema = z.object({
  overview: SectionSchema,
  kujaDosha: SectionSchema,
  pitruDosha: SectionSchema,
  kulaDevataSapa: SectionSchema,
  upapadaViyoga: SectionSchema,
  remedies: SectionSchema,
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

function buildFallbackSection(intro: string, citations: RagCitation[]): RagSectionOutput {
  if (citations.length === 0) return { summary: intro, citations: [] };
  const refsText = citations
    .slice(0, 2)
    .map(
      (c) =>
        `From ${c.bookTitle}${c.chapter ? ` (${c.chapter})` : ""}, p. ${c.page}: "${c.excerpt.slice(0, 200)}..."`
    )
    .join(" ");
  return { summary: `${intro}\n\n${refsText}`, citations };
}

export async function generateDoshaRagReport(
  chartData: AstrologicalChartData
): Promise<DoshaRagReport> {
  const { lagna, planets, mandi, upapadaLagna } = chartData.astronomy;
  const { kujaDosha, pitruDosha, kulaDevataSapa, upapadaViyoga } = chartData.diagnostics;

  const [kujaHits, pitruHits, kulaHits, upapadaHits, remedyHits] = await Promise.all([
    retrieveContext(
      `Kuja Dosha Manglik Mars in ${planets.Mars.house}th house ${planets.Mars.rasi} exemptions cancellation`,
      { topK: 5, bhava: [1, 4, 7, 8, 12], pdfOnly: true }
    ),
    retrieveContext(
      `Pitru Dosha 9th house Sun Saturn Rahu Mandi in ${mandi.house}th house ${mandi.rasi} ancestral affliction`,
      { topK: 5, bhava: [9], pdfOnly: true }
    ),
    retrieveContext(
      `5th house Purva Punya Devata Upasana Rahu Mandi 5th lord affliction`,
      { topK: 5, bhava: [5, 8, 12], pdfOnly: true }
    ),
    retrieveContext(
      `Upapada Lagna ${upapadaLagna.rasi} marriage sustenance kalatra 7th house Saturn Mars Rahu`,
      { topK: 5, bhava: [7, 2], pdfOnly: true }
    ),
    retrieveContext(
      `Dosha parihara remedies tarpana shanti mantra dana classical Jyotisha`,
      { topK: 5, pdfOnly: true }
    ),
  ]);

  const cKuja = toCitations(kujaHits, 4);
  const cPitru = toCitations(pitruHits, 4);
  const cKula = toCitations(kulaHits, 4);
  const cUpapada = toCitations(upapadaHits, 4);
  const cRemedies = toCitations(remedyHits, 4);
  const cOverview = toCitations([...kujaHits, ...pitruHits, ...upapadaHits], 4);

  const contextData = {
    native: chartData.native,
    lagna,
    mars: planets.Mars,
    sun: planets.Sun,
    saturn: planets.Saturn,
    rahu: planets.Rahu,
    mandi,
    upapadaLagna,
    diagnostics: {
      kujaDosha,
      pitruDosha,
      kulaDevataSapa,
      upapadaViyoga,
    },
  };

  const passagesBlock = [
    formatChunks("KUJA_DOSHA", cKuja),
    formatChunks("PITRU_DOSHA_AND_MANDI", cPitru),
    formatChunks("KULA_DEVATA_SAPA", cKula),
    formatChunks("UPAPADA_VIYOGA", cUpapada),
    formatChunks("REMEDIES_PARIHARA", cRemedies),
  ].join("\n\n");

  const systemPrompt = `You are a classical Vedic Jyotiṣa scholar performing a Doṣa Analysis.
Synthesize each section strictly from:
1. The deterministically calculated chart & diagnostics JSON.
2. The retrieved passages from imported classical Sanskrit/English PDF books.

RULES:
- Ground every claim in the retrieved PDF passages and exact chart placements.
- Cite the classical book titles (e.g., Bṛhat Parāśara Horā Śāstra, Bṛhat Jātaka, Jātaka Bharaṇam, Jātaka Chandrikā, Importance of Maandi, Daivajña Kāmadhenu) naturally in the prose.
- Include an optional "shloka" field ONLY if an actual Sanskrit verse or verbatim rule appears in the retrieved passages; never invent a verse.
- Return ONLY valid JSON matching:
{
  "overview": { "summary": "2-3 sentences", "shloka": "optional" },
  "kujaDosha": { "summary": "2-4 sentences", "shloka": "optional" },
  "pitruDosha": { "summary": "2-4 sentences", "shloka": "optional" },
  "kulaDevataSapa": { "summary": "2-4 sentences", "shloka": "optional" },
  "upapadaViyoga": { "summary": "2-4 sentences", "shloka": "optional" },
  "remedies": { "summary": "2-4 sentences", "shloka": "optional" }
}`;

  const prompt = `CHART & DOSHA DIAGNOSTICS:\n${JSON.stringify(contextData, null, 2)}\n\nRETRIEVED PDF BOOK PASSAGES:\n${passagesBlock}`;

  let parsed: z.infer<typeof DoshaReportJsonSchema> | null = null;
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
          const candidate = DoshaReportJsonSchema.safeParse(JSON.parse(jsonMatch[0]));
          if (candidate.success) {
            parsed = candidate.data;
            usedModel = modelName;
            break;
          }
        }
      } catch (err) {
        console.warn(`[DoshaReport] Gemini '${modelName}' failed:`, err);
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
        const candidate = DoshaReportJsonSchema.safeParse(JSON.parse(jsonMatch[0]));
        if (candidate.success) {
          parsed = candidate.data;
          usedModel = modelName;
        }
      }
    } catch (err) {
      console.warn("[DoshaReport] OpenAI fallback failed:", err);
    }
  }

  if (parsed) {
    return {
      overview: { ...parsed.overview, citations: cOverview },
      kujaDosha: { ...parsed.kujaDosha, citations: cKuja },
      pitruDosha: { ...parsed.pitruDosha, citations: cPitru },
      kulaDevataSapa: { ...parsed.kulaDevataSapa, citations: cKula },
      upapadaViyoga: { ...parsed.upapadaViyoga, citations: cUpapada },
      remedies: { ...parsed.remedies, citations: cRemedies },
      model: usedModel,
    };
  }

  return {
    overview: buildFallbackSection(
      `Doṣa audit for ${chartData.native.name} (${lagna.rasi} Lagna): Kuja Doṣa is ${
        kujaDosha.present ? "present" : "absent"
      }, Pitṛ Doṣa is ${pitruDosha.present ? "present" : "absent"}.`,
      cOverview
    ),
    kujaDosha: buildFallbackSection(
      `Mars is placed in the ${planets.Mars.house}th house (${planets.Mars.rasi}). Kuja Doṣa: ${
        kujaDosha.present ? "Present" : "Absent"
      }. ${kujaDosha.exemptions.join(" ")}`,
      cKuja
    ),
    pitruDosha: buildFallbackSection(
      `Pitṛ Doṣa is ${pitruDosha.present ? "present" : "absent"}. Māndi is in the ${mandi.house}th house (${mandi.rasi}). ${pitruDosha.reasons.join(" ")}`,
      cPitru
    ),
    kulaDevataSapa: buildFallbackSection(
      `Kula Devatā Śāpa is ${kulaDevataSapa.present ? "indicated" : "absent"}. ${kulaDevataSapa.reasons.join(" ")}`,
      cKula
    ),
    upapadaViyoga: buildFallbackSection(
      `Upapada Lagna is in ${upapadaLagna.rasi} (2nd from UL: ${upapadaViyoga.secondFromULRasi}). Marital sustenance is ${
        upapadaViyoga.present ? "afflicted" : "supported"
      }.`,
      cUpapada
    ),
    remedies: buildFallbackSection(
      `Classical parihāra and remedial guidance retrieved from imported Jyotiṣa texts.`,
      cRemedies
    ),
    model: usedModel,
  };
}
