import OpenAI from "openai";
import { RetrievedChunk, RAGQueryResult } from "./types";

const DEFAULT_CHAT_MODEL = process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini";

let openaiClient: OpenAI | null = null;

function getOpenAI(): OpenAI | null {
  if (openaiClient) return openaiClient;
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey.trim() === "" || apiKey === "your-openai-api-key") {
    return null;
  }
  openaiClient = new OpenAI({ apiKey });
  return openaiClient;
}

/**
 * Builds the augmented prompt combining context passages and user query.
 */
export function formatContextPrompt(
  query: string,
  sources: RetrievedChunk[]
): { systemPrompt: string; userPrompt: string } {
  const contextBlocks = sources.map((source, idx) => {
    return `[Source ${idx + 1} | "${source.documentTitle}" (Chunk #${source.chunkIndex}, Relevance: ${(
      source.score * 100
    ).toFixed(1)}%)]\n${source.content}`;
  });

  const systemPrompt = `You are an expert AI assistant with Retrieval-Augmented Generation (RAG) capabilities.
Answer the user's question accurately and concisely using ONLY the provided context sources below.
Rules:
1. Always cite your sources using bracketed references like [Source 1], [Source 2] whenever referencing information from them.
2. If the context does not contain enough information to answer the question, state clearly that the provided documents do not contain the answer. Do not hallucinate.
3. Be professional, clear, and well-structured with markdown headings, bullets, and code blocks where helpful.`;

  const userPrompt =
    contextBlocks.length > 0
      ? `Retrieved Context:\n\n${contextBlocks.join(
          "\n\n---\n\n"
        )}\n\nUser Question:\n${query}`
      : `No matching context was found in the knowledge base.\n\nUser Question:\n${query}`;

  return { systemPrompt, userPrompt };
}

/**
 * Generates an answer using either OpenAI or a smart local synthesis engine.
 */
export async function generateRAGAnswer(
  query: string,
  sources: RetrievedChunk[]
): Promise<RAGQueryResult> {
  const openai = getOpenAI();
  const { systemPrompt, userPrompt } = formatContextPrompt(query, sources);

  if (openai) {
    try {
      const response = await openai.chat.completions.create({
        model: DEFAULT_CHAT_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.2,
      });

      const answer =
        response.choices[0]?.message?.content ||
        "No response generated from the model.";

      return {
        answer,
        sources,
        query,
        model: DEFAULT_CHAT_MODEL,
        isMock: false,
      };
    } catch (err) {
      console.warn(
        "[RAG Generator] OpenAI request failed, falling back to local synthesis:",
        err
      );
    }
  }

  // Smart local synthesis when OpenAI API key is not configured
  if (sources.length === 0) {
    return {
      answer: `I could not find any relevant information in the knowledge base to answer: **"${query}"**.\n\n*Tip: Try ingesting documents first using the Knowledge Base tab, or rephrase your search terms.*`,
      sources: [],
      query,
      model: "local-mock-synthesizer",
      isMock: true,
    };
  }

  const primarySource = sources[0];
  const excerpts = sources
    .slice(0, 3)
    .map(
      (s, i) =>
        `> **[Source ${i + 1}] (${s.documentTitle}, relevance ${(
          s.score * 100
        ).toFixed(1)}%)**:\n> "${s.content.replace(/\n+/g, " ").slice(0, 240)}..."`
    )
    .join("\n\n");

  const mockAnswer = `### Analysis & Synthesis for: *"${query}"*\n\nBased on the retrieved context from **${
    primarySource.documentTitle
  }** [Source 1], here is the synthesized answer:\n\n${excerpts}\n\n*Key takeaway*: According to [Source 1], the matching information directly addresses your query regarding "${query}".\n\n*(Note: Running in **Local Development Mode**. Set \`OPENAI_API_KEY\` in \`.env.local\` to activate real LLM synthesis with ${DEFAULT_CHAT_MODEL}.)*`;

  return {
    answer: mockAnswer,
    sources,
    query,
    model: "local-mock-synthesizer",
    isMock: true,
  };
}
