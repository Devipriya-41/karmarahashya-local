import { NextResponse } from "next/server";
import { checkDatabaseConnection, db, documents } from "@/db";
import { inMemoryChunkStore } from "@/lib/rag/retriever";

export async function GET() {
  const dbHealth = await checkDatabaseConnection();

  let documentCount = 0;
  if (dbHealth.connected) {
    try {
      const docs = await db.select().from(documents);
      documentCount = docs.length;
    } catch {
      documentCount = new Set(inMemoryChunkStore.map((c) => c.documentId)).size;
    }
  } else {
    documentCount = new Set(inMemoryChunkStore.map((c) => c.documentId)).size;
  }

  const hasOpenAIApiKey = Boolean(
    process.env.OPENAI_API_KEY &&
      process.env.OPENAI_API_KEY.trim() !== "" &&
      process.env.OPENAI_API_KEY !== "your-openai-api-key"
  );

  return NextResponse.json({
    status: "ok",
    database: {
      connected: dbHealth.connected,
      hasVectorExtension: dbHealth.hasVectorExtension,
      error: dbHealth.error || null,
      usingInMemoryFallback: !dbHealth.connected,
    },
    ai: {
      hasOpenAIApiKey,
      chatModel: process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini",
      embeddingModel:
        process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small",
      mode: hasOpenAIApiKey ? "live-openai" : "local-mock",
    },
    knowledgeBase: {
      documentCount,
      inMemoryChunkCount: inMemoryChunkStore.length,
    },
    timestamp: new Date().toISOString(),
  });
}
