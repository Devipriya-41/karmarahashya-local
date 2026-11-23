import { embed, embedMany } from "ai";
import { google } from "@ai-sdk/google";
import { openai } from "@ai-sdk/openai";

// Multilingual model — books-la Sanskrit/Tamil terms irundha important
const googleEmbeddingModelId =
  process.env.GOOGLE_EMBEDDING_MODEL || "gemini-embedding-001";
const googleModel = google.textEmbeddingModel(googleEmbeddingModelId);
const googleOpts = { google: { outputDimensionality: 1536 } };

/**
 * Generates deterministic 1536-dimensional mock embedding vectors when no API key is configured.
 * This guarantees local development, unit tests, and CI/CD pipelines can run without external API costs.
 */
function generateDeterministicEmbedding(text: string, dimensions = 1536): number[] {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }
  const vec: number[] = new Array(dimensions);
  let norm = 0;
  for (let i = 0; i < dimensions; i++) {
    const val = Math.sin(hash + (i + 1) * 37.13);
    vec[i] = val;
    norm += val * val;
  }
  norm = Math.sqrt(norm);
  return vec.map((v) => (norm > 0 ? v / norm : 0));
}

function hasGoogleKey(): boolean {
  const key =
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    process.env.GEMINI_API_KEY;
  return !!key && key.trim() !== "";
}

function hasOpenAIKey(): boolean {
  const key = process.env.OPENAI_API_KEY;
  return !!key && key.trim() !== "" && key !== "your-openai-api-key";
}

export async function embedDocs(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) return [];

  // 1. Primary: Google Generative AI (gemini-embedding-001, outputDimensionality: 1536)
  if (hasGoogleKey()) {
    try {
      const { embeddings } = await embedMany({
        model: googleModel,
        values: texts,
        providerOptions: googleOpts,
      });
      return embeddings;
    } catch (err) {
      console.warn(
        `[Embed] Google embedding with '${googleEmbeddingModelId}' failed, checking fallbacks:`,
        err
      );
    }
  }

  // 2. Secondary fallback: OpenAI text-embedding-3-small (dimensions: 1536)
  if (hasOpenAIKey()) {
    try {
      const { embeddings } = await embedMany({
        model: openai.textEmbeddingModel("text-embedding-3-small"),
        values: texts,
      });
      return embeddings;
    } catch (err) {
      console.warn("[Embed] OpenAI text-embedding-3-small failed:", err);
    }
  }

  // 3. Offline development / test fallback
  return texts.map((t) => generateDeterministicEmbedding(t));
}

export async function embedQuery(text: string): Promise<number[]> {
  // 1. Primary: Google Generative AI
  if (hasGoogleKey()) {
    try {
      const { embedding } = await embed({
        model: googleModel,
        value: text,
        providerOptions: googleOpts,
      });
      return embedding;
    } catch (err) {
      console.warn(
        `[Embed] Google query embedding with '${googleEmbeddingModelId}' failed, checking fallbacks:`,
        err
      );
    }
  }

  // 2. Secondary fallback: OpenAI
  if (hasOpenAIKey()) {
    try {
      const { embedding } = await embed({
        model: openai.textEmbeddingModel("text-embedding-3-small"),
        value: text,
      });
      return embedding;
    } catch (err) {
      console.warn("[Embed] OpenAI query embedding failed:", err);
    }
  }

  // 3. Offline development / test fallback
  return generateDeterministicEmbedding(text);
}
