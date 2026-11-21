import { NextResponse } from "next/server";
import { parseAstrologyKnowledgeBase } from "@/lib/rag/corpus-splitter";

export async function GET() {
  try {
    const chunks = parseAstrologyKnowledgeBase();
    return NextResponse.json({
      success: true,
      totalChunks: chunks.length,
      chunks,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load astrology corpus";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
