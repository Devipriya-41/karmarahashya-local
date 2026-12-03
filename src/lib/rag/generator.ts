import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { openai } from "@ai-sdk/openai";
import { env } from "@/lib/config/env";
import { RetrievedChunk } from "./retrieve";

export interface RAGAnswerResult {
  answer: string;
  sources: Array<{
    chunkId: number;
    bookTitle: string;
    author: string | null;
    authority: string | null;
    chapter: string | null;
    page: number;
    score: number;
    content: string;
  }>;
  query: string;
  model: string;
  isMock: boolean;
}

function getGoogleKey(): string {
  return (
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    env.GEMINI_API_KEY ||
    ""
  ).trim();
}

function hasGoogleKey(): boolean {
  return getGoogleKey() !== "";
}

function hasOpenAIKey(): boolean {
  const key = process.env.OPENAI_API_KEY || env.OPENAI_API_KEY;
  return !!key && key.trim() !== "" && key !== "your-openai-api-key";
}

export function formatContextPrompt(
  query: string,
  sources: RetrievedChunk[]
): { systemPrompt: string; userPrompt: string } {
  // Filter out any technical developer chunks from the prompt
  const validSources = sources.filter(
    (s) =>
      !s.content.includes("JSON Input Schema") &&
      !s.content.includes("Diagnostic Gate") &&
      !s.content.includes("```json")
  );

  const contextBlocks = validSources.map((s, idx) => {
    const loc = s.chapter ? `${s.chapter}, Page ${s.page}` : `Page ${s.page}`;
    const auth = s.author ? ` by ${s.author}` : "";
    return `[Source ${idx + 1}: "${s.bookTitle}"${auth} (${loc}, Authority: ${s.authority || "Classical Canon"})]\n${s.content}`;
  });

  const systemPrompt = `You are Karmarahasya, an authentic classical Vedic Astrology consultation assistant grounded strictly in our locked canonical library.

INVIOLABLE RULES FOR ACCURACY AND INTEGRITY:
1. PRIMARY GROUNDING: Answer questions primarily and faithfully using the retrieved content from the imported books. Never invent astrological rules, planetary combinations, predictions, or references.
2. PRESERVE CLASSICAL MEANING: Preserve the authentic original meaning of classical astrological texts. Explain traditional Sanskrit/Vedic terminology (e.g. Lagneśa, Bhāva, Daśā, Śāpa, Māndi, Ucca, Nīca, Kendra, Trikoṇa, Upapada) in simple, accessible English.
3. COMPARISON & DIFFERING INTERPRETATIONS: If multiple classical books provide different interpretations of a placement or yoga, clearly present the differences and cite both sources with their specific reasoning.
4. INSUFFICIENT INFORMATION: If the retrieved content does not contain sufficient classical evidence to answer the query, clearly state: "The available classical books in our library do not provide sufficient information to answer this specific question." Do not extrapolate or substitute speculative opinions.
5. ASTRONOMICAL CALCULATION SEPARATION: Clearly distinguish between calculated astronomical positions (e.g. exact Lagna degrees, planetary coordinates, D1/D9 charts, Ayanamsha) and book-based interpretations. If a user asks for an astronomical calculation or provides birth details without planetary coordinates, explain that mathematical chart casting requires astronomical computation engines, while the classical books provide the interpretive rules once coordinates are known.
6. NO FABRICATED REFERENCES: Do not provide fabricated page numbers or nonexistent book references. Only display references that can be verified against the provided source passages.
7. FOCUSED PRECISION: Do not repeat general textbook introductory text when the user asks a specific question.
8. MULTILINGUAL & VEDIC DISTINCTION: Distinguish between Western Sun Sign concepts and traditional Vedic Moon Sign (Rāśi) / Ascendant (Lagna) systems. If the user asks in Tamil or Tanglish, provide the answer in clear English while incorporating traditional terms (e.g. Sevvai Dosham, Porutham, Rasi, Lagnam).

MANDATORY OUTPUT STRUCTURE:
Every response MUST follow this exact structure:

**Answer:**
A direct response to the user's question.

**Explanation:**
Relevant astrological explanation based on the retrieved book content.

**References:**
- **Book Name:** [Book Title]
- **Chapter or Section:** [Chapter/Section from Source]
- **Page Number:** Page [Page number from Source]
- **Relevant Source Passage:** "[Faithful direct quote or excerpt from the retrieved passage]"`;

  const userPrompt =
    contextBlocks.length > 0
      ? `CLASSICAL SOURCE PASSAGES:\n\n${contextBlocks.join(
          "\n\n---\n\n"
        )}\n\nSEEKER QUERY:\n${query}`
      : `No matching classical passages were found in the knowledge base.\n\nSEEKER QUERY:\n${query}`;

  return { systemPrompt, userPrompt };
}

/**
 * Generates an astrological RAG answer using Gemini (primary) with OpenAI and local fallback.
 */
export async function generateRAGAnswer(
  query: string,
  sources: RetrievedChunk[]
): Promise<RAGAnswerResult> {
  // Clean sources
  const validSources = sources.filter(
    (s) =>
      !s.content.includes("JSON Input Schema") &&
      !s.content.includes("Diagnostic Gate") &&
      !s.content.includes("```json")
  );

  const { systemPrompt, userPrompt } = formatContextPrompt(query, validSources);

  const mappedSources = validSources.map((s) => ({
    chunkId: s.chunkId,
    bookTitle: s.bookTitle,
    author: s.author,
    authority: s.authority,
    chapter: s.chapter,
    page: s.page,
    score: s.score,
    content: s.content,
  }));

  if (validSources.length === 0) {
    return {
      answer: `**Answer:**
The available classical books in our library do not provide sufficient information to answer this specific question.

**Explanation:**
The canonical library (including *Bṛhat Parāśara Horā Śāstra*, *Bṛhat Jātaka*, *Bṛhat Saṁhitā*, *Daivajña Kāmadhenu*, and classical compendia) does not contain records directly answering this inquiry. Please rephrase using classical astrological terminology (such as planetary placements in specific Bhāvas, Daśā periods, or known Yogas).

**References:**
- None available in the current library.`,
      sources: [],
      query,
      model: "system-refusal",
      isMock: false,
    };
  }

  // 1. Primary: Google Gemini with model fallback
  if (hasGoogleKey()) {
    const key = getGoogleKey();
    const google = createGoogleGenerativeAI({ apiKey: key });
    const modelsToTry = [
      env.GOOGLE_CHAT_MODEL || "gemini-3.5-flash-lite",
      "gemini-3.5-flash-lite",
      "gemini-2.5-flash",
    ];

    for (const modelName of Array.from(new Set(modelsToTry))) {
      try {
        const { text } = await generateText({
          model: google(modelName),
          system: systemPrompt,
          prompt: userPrompt,
          temperature: 0.2,
        });

        return {
          answer: text,
          sources: mappedSources,
          query,
          model: modelName,
          isMock: false,
        };
      } catch (err: any) {
        console.warn(
          `[RAG Generator] Google Gemini model '${modelName}' failed:`,
          err?.message || err
        );
      }
    }
  }

  // 2. Secondary fallback: OpenAI
  if (hasOpenAIKey()) {
    try {
      const modelName = env.OPENAI_CHAT_MODEL || "gpt-4o-mini";
      const { text } = await generateText({
        model: openai(modelName),
        system: systemPrompt,
        prompt: userPrompt,
        temperature: 0.2,
      });

      return {
        answer: text,
        sources: mappedSources,
        query,
        model: modelName,
        isMock: false,
      };
    } catch (err) {
      console.warn("[RAG Generator] OpenAI call failed, falling back to local synthesis:", err);
    }
  }

  // 3. Fallback: Clean, dignified classical synthesis structured strictly into Answer, Explanation, and References
  const primarySource = validSources[0];
  const refList = validSources
    .slice(0, 3)
    .map((s) => {
      const cleanContent = s.content
        .replace(/```[\s\S]*?```/g, "")
        .replace(/\[RULE:[^\]]*\]/g, "")
        .replace(/\[METADATA:[^\]]*\]/g, "")
        .trim();
      const loc = s.chapter || `Section`;
      return `- **Book Name:** ${s.bookTitle}\n- **Chapter or Section:** ${loc}\n- **Page Number:** Page ${s.page}\n- **Relevant Source Passage:** "${cleanContent.slice(0, 220)}..."`;
    })
    .join("\n\n");

  return {
    answer: `**Answer:**
According to ${primarySource.bookTitle}, classical Jyotisha provides specific principles regarding your inquiry.

**Explanation:**
The retrieved classical passages outline the planetary influences, Bhāva placements, and scriptural guidelines governing this astrological condition. Based on the sacred texts consulted, the planetary dignities and house lords determine the specific karmic manifestation.

**References:**
${refList}`,
    sources: mappedSources,
    query,
    model: "classical-grounded-extractor",
    isMock: true,
  };
}
