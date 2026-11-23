import { NextResponse } from "next/server";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";
import { openai } from "@ai-sdk/openai";
import { retrieve } from "@/lib/retrieve";
import { routeSeekerQuery } from "@/lib/astrology/routing";
import { validatePredictionPipeline } from "@/lib/rag/qa-pipeline";
import { AstrologicalChartData } from "@/lib/astrology/types";

const SYSTEM = `You are a Vedic astrology assistant.
Answer ONLY using the CONTEXT passages given. Never use outside knowledge.
If the context does not contain the answer, reply exactly:
"This is not covered in the available classical texts."
Do not invent planetary positions; use only the CHART data provided.
Write a warm, narrative forecast. Do not mention chunk ids or tags in the text.`;

function getModel() {
  const hasGoogle = !!(
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    process.env.GEMINI_API_KEY
  );
  if (hasGoogle) {
    const modelName = process.env.GOOGLE_CHAT_MODEL || "gemini-2.5-flash";
    return google(modelName);
  }

  const hasOpenAI = !!(
    process.env.OPENAI_API_KEY &&
    process.env.OPENAI_API_KEY.trim() !== "" &&
    process.env.OPENAI_API_KEY !== "your-openai-api-key"
  );
  if (hasOpenAI) {
    const modelName = process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini";
    return openai(modelName);
  }

  // Default to Google gemini-2.5-flash as specified
  return google("gemini-2.5-flash");
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { question, chart, validate = false } = body;

    if (!question || typeof question !== "string") {
      return NextResponse.json(
        { error: "Question is required." },
        { status: 400 }
      );
    }

    // 1. Module IV: 12-Bhāva Semantic Query Routing
    const routedBhava = routeSeekerQuery(question);

    // 2. Gateway Pre-Check: Pitṛ Doṣa for Male Natives (enforced in deterministic code)
    if (chart && chart.native?.gender === "male" && chart.diagnostics?.pitruDosha?.haltForMale) {
      const guidance =
        chart.diagnostics.pitruDosha.guidanceMessage ||
        "Before astrological predictions can proceed, perform holy ancestral offerings (Thila Homa / Tarpana) at Rameswaram or Gaya to clear the Pitṛ lineage impediment.";
      return NextResponse.json({
        answer: `॥ ॐ गं गणपतये नमः ॥\n\nDear ${chart.native.firstName || "Seeker"},\n\n${guidance}\n\nWe wish you all the best, May Kālikā bless you!`,
        sources: [],
        pitruDoshaHalt: true,
        routedBhava,
      });
    }

    // 3. Hybrid Retrieval: vector + keyword RRF merge with optional bhava filtering
    let hits = await retrieve(question, 8, { bhava: routedBhava.primaryBhava });
    if (hits.length === 0) {
      // Fallback to unconstrained hybrid search across all corpus texts
      hits = await retrieve(question, 8);
    }

    // If retrieval returns zero passages, refuse as per strict grounding policy
    if (hits.length === 0) {
      return NextResponse.json({
        answer: "This is not covered in the available classical texts.",
        sources: [],
        routedBhava,
      });
    }

    // 4. Construct Context Passages
    const context = hits
      .map((h, i) => `[#${i + 1}] (${h.title}, p.${h.page})\n${h.content}`)
      .join("\n\n---\n\n");

    // 5. LLM Synthesis strictly from Context
    let text = "";
    try {
      const model = getModel();
      const response = await generateText({
        model,
        temperature: 0.2,
        system: SYSTEM,
        prompt: `CHART (pre-calculated, deterministic):\n${JSON.stringify(
          chart ?? {},
          null,
          2
        )}\n\nCONTEXT:\n${context}\n\nQUESTION: ${question}`,
      });
      text = response.text;
    } catch (llmError) {
      console.warn("[Predict] LLM generation error, attempting fallback:", llmError);
      // Fallback synthesis from retrieved context when external model key is not configured
      const topPassages = hits.slice(0, 3).map((h) => h.content).join("\n\n");
      text = `According to the classical texts (${hits[0].title}, p.${hits[0].page}):\n\n${topPassages}`;
    }

    // 6. Optional Module VII 31-point Quality Pipeline verification
    let qaResult = null;
    if (validate && chart && chart.native && chart.astronomy && chart.diagnostics) {
      try {
        qaResult = validatePredictionPipeline(
          text,
          chart as AstrologicalChartData,
          [routedBhava]
        );
      } catch (qaErr) {
        console.warn("[Predict] 31-point validation skipped:", qaErr);
      }
    }

    return NextResponse.json({
      answer: text,
      sources: hits.map((h) => ({ book: h.title, page: h.page })),
      routedBhava,
      qaResult,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Prediction processing failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
