import { db, documents, documentChunks } from "@/db";
import { getEmbeddings } from "./embeddings";
import { inMemoryChunkStore, retrieveRelevantChunks } from "./retriever";
import { recursiveTextSplit } from "./splitter";
import { generateRAGAnswer } from "./generator";
import {
  ChunkOptions,
  IngestDocumentInput,
  IngestDocumentResult,
  RAGQueryResult,
} from "./types";

/**
 * Ingests a new document into the RAG system:
 * 1. Chunks the document content
 * 2. Computes embeddings for all chunks
 * 3. Persists document & chunks into PostgreSQL with pgvector (and in-memory fallback)
 */
export async function ingestDocument(
  input: IngestDocumentInput
): Promise<IngestDocumentResult> {
  const { title, content, metadata = {}, options } = input;

  if (!title.trim() || !content.trim()) {
    throw new Error("Document title and content are required.");
  }

  // 1. Chunk document text
  const chunks = recursiveTextSplit(content, options);

  if (chunks.length === 0) {
    throw new Error("Could not produce any chunks from the document content.");
  }

  // 2. Generate embeddings
  const chunkTexts = chunks.map((c) => c.content);
  const embeddings = await getEmbeddings(chunkTexts);

  let docId = crypto.randomUUID();

  try {
    // 3. Store in PostgreSQL with Drizzle ORM
    const [insertedDoc] = await db
      .insert(documents)
      .values({
        title,
        content,
        metadata,
        chunkCount: chunks.length,
      })
      .returning({ id: documents.id });

    if (insertedDoc?.id) {
      docId = insertedDoc.id;
    }

    const chunkInserts = chunks.map((chunk, index) => ({
      documentId: docId,
      chunkIndex: chunk.index,
      content: chunk.content,
      embedding: embeddings[index],
      metadata: {
        charStart: chunk.charStart,
        charEnd: chunk.charEnd,
        ...metadata,
      },
    }));

    if (chunkInserts.length > 0) {
      await db.insert(documentChunks).values(chunkInserts);
    }
  } catch (err) {
    console.warn(
      "[RAG Ingest] PostgreSQL write skipped or failed, saving to in-memory fallback store:",
      err
    );
  }

  // Also maintain in-memory store for instant zero-dependency testing
  for (let i = 0; i < chunks.length; i++) {
    inMemoryChunkStore.push({
      chunkId: crypto.randomUUID(),
      documentId: docId,
      documentTitle: title,
      chunkIndex: chunks[i].index,
      content: chunks[i].content,
      embedding: embeddings[i],
      metadata: {
        charStart: chunks[i].charStart,
        charEnd: chunks[i].charEnd,
        ...metadata,
      },
    });
  }

  return {
    documentId: docId,
    title,
    chunkCount: chunks.length,
    chunks: chunks.map((c) => ({
      index: c.index,
      preview: c.content.slice(0, 100),
    })),
  };
}

/**
 * High-level RAG query execution pipeline.
 */
export async function queryRAG(
  query: string,
  options?: { topK?: number; threshold?: number }
): Promise<RAGQueryResult> {
  const sources = await retrieveRelevantChunks(query, options);
  return generateRAGAnswer(query, sources);
}

export * from "./types";
export * from "./splitter";
export * from "./embeddings";
export * from "./retriever";
export * from "./generator";
