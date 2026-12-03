import { NextRequest, NextResponse } from "next/server";
import { retrieveRelevantChunks } from "@/lib/rag/retriever";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { query, topK, threshold } = body;

    if (!query || typeof query !== "string" || !query.trim()) {
      return NextResponse.json(
        { error: "Search query is required." },
        { status: 400 }
      );
    }

    const sources = await retrieveRelevantChunks(query, {
      topK: typeof topK === "number" ? topK : undefined,
      threshold: typeof threshold === "number" ? threshold : undefined,
    });

    return NextResponse.json({
      success: true,
      query,
      count: sources.length,
      results: sources,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Search failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
