import { NextRequest, NextResponse } from "next/server";
import { queryRAG } from "@/lib/rag";
import { chatMessages, chatSessions, db } from "@/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { message, sessionId: incomingSessionId, topK, threshold } = body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 }
      );
    }

    let activeSessionId = incomingSessionId;

    // Create session in PostgreSQL if needed and db is available
    try {
      if (!activeSessionId) {
        const [newSession] = await db
          .insert(chatSessions)
          .values({
            title: message.slice(0, 50),
          })
          .returning({ id: chatSessions.id });
        if (newSession) {
          activeSessionId = newSession.id;
        }
      }

      if (activeSessionId) {
        await db.insert(chatMessages).values({
          sessionId: activeSessionId,
          role: "user",
          content: message,
        });
      }
    } catch (err) {
      console.warn("[API Chat] Session DB persistence skipped:", err);
    }

    // Execute RAG Query
    const ragResult = await queryRAG(message, {
      topK: typeof topK === "number" ? topK : undefined,
      threshold: typeof threshold === "number" ? threshold : undefined,
    });

    // Save assistant response
    try {
      if (activeSessionId) {
        await db.insert(chatMessages).values({
          sessionId: activeSessionId,
          role: "assistant",
          content: ragResult.answer,
          sources: ragResult.sources,
        });
      }
    } catch (err) {
      console.warn("[API Chat] Response DB persistence skipped:", err);
    }

    return NextResponse.json({
      success: true,
      sessionId: activeSessionId || null,
      ...ragResult,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Chat processing failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
