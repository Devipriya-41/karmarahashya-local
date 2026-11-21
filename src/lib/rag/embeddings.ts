import OpenAI from "openai";

const EMBEDDING_DIMENSION = 1536;
const DEFAULT_MODEL =
  process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small";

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
 * Deterministic semantic hashing to generate a normalized 1536-dim vector for mock/offline mode.
 * Simulates cosine-comparable embeddings using character and token n-grams.
 */
export function generateMockEmbedding(
  text: string,
  dimensions = EMBEDDING_DIMENSION
): number[] {
  const vector = new Array(dimensions).fill(0);
  const normalized = text.toLowerCase().trim();

  // Tokenize
  const tokens = normalized.split(/\W+/).filter(Boolean);

  for (const token of tokens) {
    let hash = 0;
    for (let i = 0; i < token.length; i++) {
      hash = (hash << 5) - hash + token.charCodeAt(i);
      hash |= 0;
    }
    const idx = Math.abs(hash) % dimensions;
    vector[idx] += 1.0;

    // Secondary hash for bigrams / context spread
    for (let j = 0; j < token.length - 2; j++) {
      const sub = token.slice(j, j + 3);
      let subHash = 5381;
      for (let k = 0; k < sub.length; k++) {
        subHash = (subHash * 33) ^ sub.charCodeAt(k);
      }
      const subIdx = Math.abs(subHash) % dimensions;
      vector[subIdx] += 0.4;
    }
  }

  // Calculate L2 norm
  let norm = 0;
  for (let i = 0; i < dimensions; i++) {
    norm += vector[i] * vector[i];
  }
  norm = Math.sqrt(norm);

  // Normalize to unit vector
  if (norm > 0) {
    for (let i = 0; i < dimensions; i++) {
      vector[i] = parseFloat((vector[i] / norm).toFixed(6));
    }
  } else {
    // Fallback pseudo-random unit vector
    vector[0] = 1.0;
  }

  return vector;
}

/**
 * Generates an embedding for a single text chunk.
 */
export async function getEmbedding(text: string): Promise<number[]> {
  const openai = getOpenAI();

  if (!openai) {
    return generateMockEmbedding(text);
  }

  try {
    const response = await openai.embeddings.create({
      model: DEFAULT_MODEL,
      input: text,
      dimensions: EMBEDDING_DIMENSION,
    });
    return response.data[0].embedding;
  } catch (error) {
    console.warn(
      "[RAG Embeddings] OpenAI call failed, falling back to local embedding:",
      error
    );
    return generateMockEmbedding(text);
  }
}

/**
 * Generates embeddings in batch for multiple text chunks.
 */
export async function getEmbeddings(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) return [];

  const openai = getOpenAI();

  if (!openai) {
    return texts.map((t) => generateMockEmbedding(t));
  }

  try {
    const response = await openai.embeddings.create({
      model: DEFAULT_MODEL,
      input: texts,
      dimensions: EMBEDDING_DIMENSION,
    });
    return response.data.map((item) => item.embedding);
  } catch (error) {
    console.warn(
      "[RAG Embeddings] Batch OpenAI call failed, falling back to local embeddings:",
      error
    );
    return texts.map((t) => generateMockEmbedding(t));
  }
}
