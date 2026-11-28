export interface ChunkOptions {
  chunkSize?: number;
  chunkOverlap?: number;
  separators?: string[];
}

export interface Chunk {
  index: number;
  content: string;
  charStart: number;
  charEnd: number;
}

export interface RetrievedChunk {
  chunkId: string;
  documentId: string;
  documentTitle: string;
  chunkIndex: number;
  content: string;
  score: number;
  metadata?: Record<string, unknown>;
}

export interface IngestDocumentInput {
  title: string;
  content: string;
  metadata?: Record<string, unknown>;
  options?: ChunkOptions;
}

export interface IngestDocumentResult {
  documentId: string;
  title: string;
  chunkCount: number;
  chunks: Array<{ index: number; preview: string }>;
}

export interface RAGQueryResult {
  answer: string;
  sources: RetrievedChunk[];
  query: string;
  model: string;
  isMock: boolean;
}
