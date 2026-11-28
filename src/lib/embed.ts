import { embed, embedMany } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { openai } from "@ai-sdk/openai";
import { env } from "@/lib/config/env";

const googleKey =
  process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
  process.env.GEMINI_API_KEY ||
  env.GEMINI_API_KEY ||
  "";

const google = createGoogleGenerativeAI({
  apiKey: googleKey,
});

const googleEmbeddingModelId =
  env.GOOGLE_EMBEDDING_MODEL || "gemini-embedding-001";
const googleModel = google.textEmbeddingModel(googleEmbeddingModelId);
const googleOpts = { google: { outputDimensionality: 1536 } };

/**
 * Generates deterministic 1536-dimensional mock embedding vectors when no API key is configured.
 */
function generateDeterministicEmbedding(
  text: string,
  dimensions = 1536
): number[] {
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
  return !!googleKey && googleKey.trim() !== "";
}

function hasOpenAIKey(): boolean {
  const key = process.env.OPENAI_API_KEY || env.OPENAI_API_KEY;
  return !!key && key.trim() !== "" && key !== "your-openai-api-key";
}

async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  retries = 5,
  delayMs = 4000
): Promise<T> {
  try {
    return await fn();
  } catch (err: any) {
    const errMsg = String(err?.message || "");
    const isDailyQuota =
      errMsg.includes("per day") ||
      errMsg.includes("PerDay") ||
      errMsg.includes("limit: 1000") ||
      errMsg.includes("retry in 2") ||
      errMsg.includes("retryDelay");

    if (isDailyQuota) {
      console.warn(
        `[Embed] Google daily quota limit reached. Fast-failing over immediately.`
      );
      throw err;
    }

    const isRateLimit =
      err?.status === 429 ||
      err?.statusCode === 429 ||
      errMsg.includes("429") ||
      errMsg.includes("quota") ||
      errMsg.includes("RESOURCE_EXHAUSTED");

    if (isRateLimit && retries > 0) {
      console.warn(
        `[Embed] Rate limit (429/ResourceExhausted) hit. Waiting ${Math.round(delayMs)}ms for quota reset (${retries} retries left)...`
      );
      await new Promise((r) => setTimeout(r, delayMs));
      return retryWithBackoff(fn, retries - 1, Math.min(30000, delayMs * 1.8));
    }
    throw err;
  }
}

export async function embedDocs(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) return [];

  // 1. Primary: Google Generative AI (gemini-embedding-001, outputDimensionality: 1536)
  if (hasGoogleKey()) {
    try {
      return await retryWithBackoff(async () => {
        const { embeddings } = await embedMany({
          model: googleModel,
          values: texts,
          providerOptions: googleOpts,
        });
        return embeddings;
      }, 4, 3000);
    } catch (err) {
      console.warn(
        `[Embed] Google embedding with '${googleEmbeddingModelId}' failed after retries, checking fallbacks:`,
        err
      );
    }
  }

  // 2. Secondary fallback: OpenAI text-embedding-3-small (dimensions: 1536)
  if (hasOpenAIKey()) {
    try {
      return await retryWithBackoff(async () => {
        const { embeddings } = await embedMany({
          model: openai.textEmbeddingModel("text-embedding-3-small"),
          values: texts,
        });
        return embeddings;
      }, 3, 2000);
    } catch (err) {
      console.warn("[Embed] OpenAI text-embedding-3-small failed:", err);
    }
  }

  // 3. Offline development / test fallback
  return texts.map((t) => generateDeterministicEmbedding(t));
}

export interface EmbedQueryResult {
  embedding: number[];
  isFallback: boolean;
}

export async function embedQueryWithMeta(text: string): Promise<EmbedQueryResult> {
  // 1. Primary: Google Generative AI
  if (hasGoogleKey()) {
    try {
      const embedding = await retryWithBackoff(async () => {
        const { embedding: emb } = await embed({
          model: googleModel,
          value: text,
          providerOptions: googleOpts,
        });
        return emb;
      }, 2, 2000);
      return { embedding, isFallback: false };
    } catch (err) {
      console.warn(
        `[Embed] Google query embedding with '${googleEmbeddingModelId}' unavailable, checking fallbacks`
      );
    }
  }

  // 2. Secondary fallback: OpenAI
  if (hasOpenAIKey()) {
    try {
      const embedding = await retryWithBackoff(async () => {
        const { embedding: emb } = await embed({
          model: openai.textEmbeddingModel("text-embedding-3-small"),
          value: text,
        });
        return emb;
      }, 2, 2000);
      return { embedding, isFallback: false };
    } catch (err) {
      console.warn("[Embed] OpenAI query embedding failed:", err);
    }
  }

  // 3. Offline development / test fallback
  return {
    embedding: generateDeterministicEmbedding(text),
    isFallback: true,
  };
}

export async function embedQuery(text: string): Promise<number[]> {
  const res = await embedQueryWithMeta(text);
  return res.embedding;
}
