import { cosineDistance, desc, eq, sql } from "drizzle-orm";
import { db, documentChunks, documents } from "@/db";
import { getEmbedding } from "./embeddings";
import { RetrievedChunk } from "./types";

// In-memory fallback cache for development before PostgreSQL is running
interface InMemoryChunk {
  chunkId: string;
  documentId: string;
  documentTitle: string;
  chunkIndex: number;
  content: string;
  embedding: number[];
  metadata?: Record<string, unknown>;
}

export const inMemoryChunkStore: InMemoryChunk[] = [];

/**
 * Calculates cosine similarity between two unit vectors.
 */
function computeCosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  if (denominator === 0) return 0;
  return dotProduct / denominator;
}

export interface RetrievalOptions {
  topK?: number;
  threshold?: number;
}

/**
 * Retrieves the most semantically relevant document chunks for a given query.
 */
export async function retrieveRelevantChunks(
  query: string,
  options?: RetrievalOptions
): Promise<RetrievedChunk[]> {
  const topK = options?.topK ?? Number(process.env.RAG_TOP_K || 4);
  const threshold =
    options?.threshold ?? Number(process.env.RAG_SIMILARITY_THRESHOLD || 0.3);

  const queryEmbedding = await getEmbedding(query);

  try {
    // 1. Try PostgreSQL with pgvector through Drizzle ORM
    const similarity = sql<number>`1 - (${cosineDistance(
      documentChunks.embedding,
      queryEmbedding
    )})`;

    const results = await db
      .select({
        chunkId: documentChunks.id,
        documentId: documentChunks.documentId,
        documentTitle: documents.title,
        chunkIndex: documentChunks.chunkIndex,
        content: documentChunks.content,
        score: similarity,
        metadata: documentChunks.metadata,
      })
      .from(documentChunks)
      .innerJoin(documents, eq(documentChunks.documentId, documents.id))
      .where(sql`${similarity} >= ${threshold}`)
      .orderBy(desc(similarity))
      .limit(topK);

    return results.map((r) => ({
      chunkId: r.chunkId,
      documentId: r.documentId,
      documentTitle: r.documentTitle,
      chunkIndex: r.chunkIndex,
      content: r.content,
      score: Number(r.score.toFixed(4)),
      metadata: r.metadata as Record<string, unknown> | undefined,
    }));
  } catch (dbError) {
    console.warn(
      "[RAG Retriever] Database query failed or unavailable, checking in-memory store:",
      dbError
    );

    // 2. Fallback to in-memory store if DB is not reachable
    if (inMemoryChunkStore.length === 0) {
      return [];
    }

    const scored = inMemoryChunkStore
      .map((item) => ({
        chunkId: item.chunkId,
        documentId: item.documentId,
        documentTitle: item.documentTitle,
        chunkIndex: item.chunkIndex,
        content: item.content,
        score: Number(
          computeCosineSimilarity(queryEmbedding, item.embedding).toFixed(4)
        ),
        metadata: item.metadata,
      }))
      .filter((item) => item.score >= threshold)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);

    return scored;
  }
}
