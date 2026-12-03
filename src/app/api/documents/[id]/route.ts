import { NextRequest, NextResponse } from "next/server";
import { db, documents } from "@/db";
import { eq } from "drizzle-orm";
import { inMemoryChunkStore } from "@/lib/rag/retriever";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Document ID is required." },
        { status: 400 }
      );
    }

    // Try deleting from database (cascades to chunks)
    try {
      await db.delete(documents).where(eq(documents.id, id));
    } catch (err) {
      console.warn("[API Documents DELETE] Postgres delete error:", err);
    }

    // Also remove from in-memory fallback store
    const initialLen = inMemoryChunkStore.length;
    for (let i = inMemoryChunkStore.length - 1; i >= 0; i--) {
      if (inMemoryChunkStore[i].documentId === id) {
        inMemoryChunkStore.splice(i, 1);
      }
    }

    return NextResponse.json({
      success: true,
      deletedId: id,
      removedInMemoryChunks: initialLen - inMemoryChunkStore.length,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Deletion failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
