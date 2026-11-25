import { retrieveContext, RetrieveOptions, RetrievedChunk } from "./retrieve";
import { generateRAGAnswer, RAGAnswerResult } from "./generator";
import { db, documents, chunks } from "@/db";
import { embedDocs } from "@/lib/embed";
import { IngestDocumentInput, IngestDocumentResult } from "./types";

/**
 * High-level RAG query execution pipeline querying pgvector chunks and synthesizing with citations.
 */
export async function queryRAG(
  query: string,
  options?: RetrieveOptions
): Promise<RAGAnswerResult> {
  const sources = await retrieveContext(query, options);
  return generateRAGAnswer(query, sources);
}

/**
 * Ingests a structured document into PostgreSQL documents and chunks tables.
 */
export async function ingestDocument(
  input: IngestDocumentInput
): Promise<IngestDocumentResult> {
  const { title, content, metadata = {} } = input;
  if (!title.trim() || !content.trim()) {
    throw new Error("Document title and content are required.");
  }

  // Split into simple paragraphs
  const rawSections = content.split(/\n\s*\n/).filter((s) => s.trim().length > 30);
  const chunkTexts = rawSections.length > 0 ? rawSections : [content];

  const embeddings = await embedDocs(chunkTexts);

  const [doc] = await db
    .insert(documents)
    .values({
      title,
      content,
      metadata,
      chunkCount: chunkTexts.length,
    })
    .returning({ id: documents.id });

  await db.insert(chunks).values(
    chunkTexts.map((text, i) => ({
      documentId: doc.id,
      chunkIndex: i,
      content: text,
      embedding: embeddings[i],
      authority: (metadata.authority as string) || "General Document",
      page: 1,
      pageStart: 1,
      pageEnd: 1,
    }))
  );

  return {
    documentId: doc.id,
    title,
    chunkCount: chunkTexts.length,
    chunks: chunkTexts.map((c, i) => ({
      index: i,
      preview: c.slice(0, 100),
    })),
  };
}

export { retrieveContext, generateRAGAnswer };
export type { RetrievedChunk, RetrieveOptions, RAGAnswerResult };
export type {
  ChunkOptions,
  IngestDocumentInput,
  IngestDocumentResult,
  RAGQueryResult,
} from "./types";
