import { NextRequest, NextResponse } from "next/server";
import { db, documents } from "@/db";
import { ingestDocument } from "@/lib/rag";
import { inMemoryChunkStore } from "@/lib/rag/retriever";
import { desc } from "drizzle-orm";

export async function GET() {
  try {
    const docList = await db
      .select()
      .from(documents)
      .orderBy(desc(documents.createdAt));

    return NextResponse.json({
      success: true,
      documents: docList,
      source: "postgres",
    });
  } catch (err) {
    console.warn("[API Documents GET] Fetching from in-memory fallback:", err);

    // Fallback in-memory documents
    const uniqueDocIds = Array.from(
      new Set(inMemoryChunkStore.map((c) => c.documentId))
    );

    const fallbackDocs = uniqueDocIds.map((id) => {
      const chunks = inMemoryChunkStore.filter((c) => c.documentId === id);
      return {
        id,
        title: chunks[0]?.documentTitle || "Untitled Document",
        content: chunks.map((c) => c.content).join("\n\n"),
        metadata: chunks[0]?.metadata || {},
        chunkCount: chunks.length,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    });

    return NextResponse.json({
      success: true,
      documents: fallbackDocs,
      source: "in-memory-fallback",
    });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, content, metadata, options } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: "Both title and content are required." },
        { status: 400 }
      );
    }

    const result = await ingestDocument({
      title,
      content,
      metadata,
      options,
    });

    return NextResponse.json({
      success: true,
      document: result,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Ingestion failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
