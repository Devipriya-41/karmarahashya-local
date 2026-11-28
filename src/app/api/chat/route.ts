import { NextRequest, NextResponse } from "next/server";
import { queryRAG } from "@/lib/rag";
import { chatMessages, chatSessions, db } from "@/db";
import { parseBirthPrompt } from "@/lib/astrology/birth-parser";
import { calculateAstronomicalData } from "@/lib/astrology/astronomy";
import { runDeepDiagnostics } from "@/lib/astrology/diagnostics";
import { generateChartGroundedPrediction } from "@/lib/rag/chart-prediction";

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

    // Check if the prompt provides birth details (DOB, TOB, Place)
    const parsedBirth = parseBirthPrompt(message);
    if (parsedBirth.hasBirthDetails && parsedBirth.native) {
      const astro = calculateAstronomicalData(parsedBirth.native);
      const diagnostics = runDeepDiagnostics(
        parsedBirth.native.gender,
        astro.lagna,
        astro.mandi,
        astro.planets,
        astro.upapadaLagna
      );

      const chartData = {
        native: parsedBirth.native,
        astronomy: {
          ayanamsa: astro.ayanamsa,
          lagna: astro.lagna,
          mandi: astro.mandi,
          planets: astro.planets,
          upapadaLagna: astro.upapadaLagna,
          transits: astro.transits,
          futureTransits: astro.futureTransits,
          neechaBhanga: astro.neechaBhanga,
        },
        diagnostics,
        runningDasha: astro.runningDasha,
        userQueries: {
          firstQuery: parsedBirth.firstQuery,
          secondQuery: parsedBirth.secondQuery,
        },
      };

      const prediction = await generateChartGroundedPrediction(chartData, message, {
        topKPerQuery: typeof topK === "number" ? Math.max(3, Math.min(8, topK)) : 5,
        maxSources: 14,
      });

      const mappedSources = prediction.sources.map((s) => ({
        chunkId: s.chunkId,
        bookTitle: s.bookTitle,
        filename: s.filename,
        author: s.author,
        authority: s.authority,
        chapter: s.chapter,
        slokaRef: s.slokaRef,
        page: s.page,
        score: s.score,
        content: s.content,
      }));

      // Combine both answers for chat session persistence
      const combinedAnswer = [prediction.answer1, prediction.answer2]
        .filter(Boolean)
        .join("\n\n");

      try {
        if (activeSessionId) {
          await db.insert(chatMessages).values({
            sessionId: activeSessionId,
            role: "assistant",
            content: combinedAnswer,
            sources: mappedSources,
          });
        }
      } catch (err) {
        console.warn("[API Chat] Chart response DB persistence skipped:", err);
      }

      return NextResponse.json({
        success: true,
        sessionId: activeSessionId || null,
        isChartReading: true,
        answer: combinedAnswer,
        sources: mappedSources,
        chartData: prediction.chartData,
        model: prediction.model,
        isMock: false,
      });
    }

    // Standard RAG Query (no birth details provided)
    const ragResult = await queryRAG(message, {
      topK: typeof topK === "number" ? topK : undefined,
      threshold: typeof threshold === "number" ? threshold : undefined,
    });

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
      isChartReading: false,
      ...ragResult,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Chat processing failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
