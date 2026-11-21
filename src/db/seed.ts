import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import { ingestDocument } from "../lib/rag";

export const SAMPLE_DOCUMENTS = [
  {
    title: "Next.js App Router Architecture & Best Practices",
    content: `Next.js introduces the App Router built on React Server Components (RSC) and React 19.
Key concepts:
1. Server Components vs Client Components: Components inside the app directory are Server Components by default. They reduce bundle size, execute directly on the server, and have direct access to backend resources and databases. Use the 'use client' directive at the top of a file only when you need interactive event handlers, useState, useEffect, or browser APIs.
2. Data Fetching & Caching: In the App Router, data can be fetched directly inside async Server Components. Next.js supports granular revalidation with tags and path-based revalidation.
3. Turbopack: The high-speed Rust-based bundler provides sub-second hot module reloading (HMR) and accelerated production builds.
4. Routing and Route Handlers: Route handlers are declared in route.ts files using Web Request/Response standards. Dynamic segments use params with async promises in modern Next.js.`,
    metadata: {
      category: "framework",
      author: "Next.js Team",
      version: "16",
    },
  },
  {
    title: "Drizzle ORM with PostgreSQL & pgvector Guide",
    content: `Drizzle ORM is a lightweight, type-safe TypeScript ORM that runs close to SQL.
Key features for Vector Search and AI:
1. Native pgvector Support: Drizzle supports vector columns via the vector helper in drizzle-orm/pg-core. Embeddings can be stored as fixed-dimension vectors like vector('embedding', { dimensions: 1536 }).
2. Vector Indexing: You can create HNSW (Hierarchical Navigable Small World) or IVFFlat indexes in Drizzle schemas using table.embedding.op('vector_cosine_ops'). HNSW indexes offer sub-millisecond approximate nearest neighbor searches even across millions of vectors.
3. Vector Distance Functions: Drizzle provides cosineDistance, l2Distance, and innerProduct operators. Cosine similarity is calculated as 1 - cosineDistance(chunks.embedding, queryEmbedding).
4. Migrations & Introspection: Use drizzle-kit generate to produce SQL migration files and drizzle-kit push to synchronize schemas with your development database.`,
    metadata: {
      category: "database",
      author: "Drizzle Team",
      version: "0.45",
    },
  },
  {
    title: "Production Retrieval-Augmented Generation (RAG) Architecture",
    content: `Retrieval-Augmented Generation (RAG) enhances Large Language Models by grounding them in external domain knowledge.
Core phases:
1. Document Ingestion & Chunking: Raw documents are partitioned into semantically coherent chunks using recursive character splitting. A typical chunk size is 400 to 800 characters with 10% to 20% overlap to avoid context truncation at chunk boundaries.
2. Vector Embeddings: Text chunks are converted into dense mathematical vectors using models like OpenAI text-embedding-3-small (1536 dimensions). High-dimensional embeddings capture semantic meaning where conceptually similar phrases map to nearby points in vector space.
3. Retrieval & Filtering: When a user submits a query, it is embedded using the identical embedding model. A vector database conducts a cosine similarity search to retrieve top-K nearest neighbors above a similarity threshold.
4. Synthesis & Grounding: The retrieved chunks are formatted into a system context prompt. The LLM generates the answer citing specific source indices [Source 1], avoiding hallucinations and providing verifiable answers.`,
    metadata: {
      category: "ai",
      author: "AI Research",
      version: "1.0",
    },
  },
];

export async function runSeed() {
  console.log("🌱 Starting RAG Knowledge Base Seeding...");
  for (const doc of SAMPLE_DOCUMENTS) {
    try {
      console.log(`Ingesting: "${doc.title}"...`);
      const result = await ingestDocument({
        title: doc.title,
        content: doc.content,
        metadata: doc.metadata,
        options: { chunkSize: 500, chunkOverlap: 80 },
      });
      console.log(`✓ Ingested "${doc.title}" (${result.chunkCount} chunks)`);
    } catch (err) {
      console.error(`✗ Error ingesting "${doc.title}":`, err);
    }
  }
  console.log("✅ Seeding completed successfully!");
}

// Execute if run directly via tsx
if (require.main === module || process.argv[1]?.endsWith("seed.ts")) {
  runSeed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
