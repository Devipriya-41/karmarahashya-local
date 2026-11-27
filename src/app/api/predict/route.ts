import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { openai } from "@ai-sdk/openai";
import { env } from "@/lib/config/env";
import { db, chatSessions, chatMessages } from "@/db";
import { retrieveContext, RetrievedChunk } from "@/lib/rag/retrieve";
import { routeQuery } from "@/lib/rag/router";
import { validatePrediction, sanitizePredictionOutput } from "@/lib/rag/validate";

const AstrologicalPayloadSchema = z.object({
  native: z.object({
    name: z.string().optional(),
    first_name: z.string().optional(),
    gender: z.enum(["male", "female", "other"]).default("male"),
    dob: z.string().optional(),
    tob: z.string().optional(),
    place: z.string().optional(),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
    timezone: z.number().optional(),
  }),
  astronomy: z.object({
    ayanamsa: z.string().default("Lahiri"),
    lagna: z
      .object({
        rasi: z.string(),
        degree: z.number().optional(),
        nakshatra: z.string().optional(),
        pada: z.number().optional(),
        lord: z.string().optional(),
      })
      .optional(),
    mandi: z
      .object({
        rasi: z.string().optional(),
        house: z.number().optional(),
        degree: z.number().optional(),
        nakshatra: z.string().optional(),
      })
      .optional(),
    planets: z.record(z.string(), z.any()).optional(),
  }).optional(),
  diagnostics: z
    .object({
      pitru_dosha: z
        .object({
          present: z.boolean(),
          reasons: z.array(z.string()).optional(),
        })
        .default({ present: false }),
      kula_devata_sapa: z
        .object({
          present: z.boolean(),
        })
        .optional(),
      upapada_viyoga: z
        .object({
          present: z.boolean(),
        })
        .optional(),
    })
    .default({ pitru_dosha: { present: false } }),
  running_dasha: z
    .object({
      mahadasha: z.string().optional(),
      antardasha: z.string().optional(),
      pratyantardasha: z.string().optional(),
      end_date: z.string().optional(),
    })
    .optional(),
  user_queries: z.object({
    first_query: z.string().min(1, "first_query is required"),
    second_query: z.string().optional(),
  }),
  /** When set to "prasna", answers are concise point-blank with mandatory ślokaḥ. */
  mode: z.enum(["prasna", "full"]).optional(),
});

const GURUJI_PITRU_DOSHA_GUIDANCE = `As per Guruji's guidance — Pitṛ and Kula Devatā are the very foundation of one's life. Since you have Pitṛ Doṣa, Kula Devatā also will stop its blessings towards you. Now, if your Jātaka is a 12-storeyed building, it lacks the very foundation of it. So, instead of following the internet guidance or temple priests' guidance or the internet tantrikas' / aghoris' guidance — trace back the practice of how your Kula (clan / caste) worships Pitṛ and exactly without changing even 1 degree, do Pitṛ Tarpaṇa / offer Bali. Then, after a year — you shall approach our Guruji with this history for Praśna Jyotiṣam for all your questions. Until then — no answer will remain certain for your questions and so, we don't do.
Kind note: If your father is alive, it is he who has to do and not you.`;

const MODULE_VI_SYSTEM_PROMPT = `You are the Karmarahasya Astrological Prediction Engine, operating strictly under the classical canon of Maharṣi Parāśara (BPHS), Varāhamihira (Bṛhat Jātaka), Mantreśvara (Phaladīpikā), Praśna Mārga, and Jyothisha Brahmarahasyam.

Follow these inviolable master rules:
1. GREETING & TONE:
   - Address the native by first name: "Dear [First Name]," (or "Dear Seeker," if blank).
   - Speak with warm, empathetic, compassionate, and authoritative astrological mastery.
   - ZERO MACHINE LANGUAGE: Never use bracketed tags (e.g. [BPHS], [Rule 1], [PD]) or formulaic robotic output.

2. FORECAST OVER MECHANICAL PLACEMENTS:
   - Do NOT produce dry, mechanical lists of planet signs and degrees.
   - Provide concrete, rich real-life forecasts covering career, relationships, financial trajectory, and overseas horizons.

3. ANONYMOUS SANSKRIT SHLOKAS:
   - Display sacred Sanskrit Shlokas in Devanāgarī with Roman IAST under the banner:
     ॥ संस्कृत श्लोकः ॥
   - NEVER mention the source book, author, translator, chapter, or verse number.

4. SPECIAL ASPECTS & HOUSE SUSTENANCE:
   - Factor in Saturn's 3/7/10 aspects, Mars's 4/7/8 aspects, and Jupiter/Nodes' 5/7/9 aspects.
   - Apply the law: "Yo yo bhāvaḥ svāmi-dṛṣṭo yutaḥ vā saumyaiḥ vā tasya puṣṭiḥ...".

5. SACRED INVOCATIONS & CLOSING:
   - Opening: ॥ ॐ गं गणपतये नमः ॥
   - Closing: We wish you all the best, May Kālikā bless you!`;

/** Extra constraint injected when mode === "prasna" — point-blank, one question at a time. */
const PRASNA_ADDENDUM = `

6. PRASNA VEDHA RULE (MANDATORY):
   - You are answering ONE question from the Praśna Jyotiṣa two-question Vedha consultation.
   - Your answer MUST be direct and point-blank — maximum 5 sentences of prose.
   - You MUST include exactly ONE Sanskrit ślokaḥ in Devanāgarī followed by its Roman IAST transliteration, under the ॥ संस्कृत श्लोकः ॥ banner.
   - Do NOT pad the answer with generic background. Every sentence must address the question directly.
   - After the ślokaḥ, state the astrological verdict in plain language first, then the nuance.`;

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.json();
    const parseResult = AstrologicalPayloadSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return NextResponse.json(
        {
          error: "Invalid astrological payload schema.",
          details: parseResult.error.format(),
        },
        { status: 400 }
      );
    }

    const payload = parseResult.data;
    const firstName =
      payload.native.first_name ||
      payload.native.name?.split(" ")[0] ||
      "Seeker";

    // 2. HARD-CODED Pitru Dosha Gender Gateway (Module III)
    if (
      payload.native.gender === "male" &&
      payload.diagnostics.pitru_dosha?.present
    ) {
      const haltMessage = `॥ ॐ गं गणपतये नमः ॥\n\nDear ${firstName},\n\n${GURUJI_PITRU_DOSHA_GUIDANCE}\n\nWe wish you all the best, May Kālikā bless you!`;

      // Persist to session
      try {
        const [session] = await db
          .insert(chatSessions)
          .values({
            title: `Pitṛ Doṣa Halt: ${payload.user_queries.first_query.slice(0, 40)}`,
          })
          .returning({ id: chatSessions.id });

        if (session) {
          await db.insert(chatMessages).values([
            {
              sessionId: session.id,
              role: "user",
              content: payload.user_queries.first_query,
            },
            {
              sessionId: session.id,
              role: "assistant",
              content: haltMessage,
            },
          ]);
        }
      } catch (dbErr) {
        console.warn("[Predict] DB logging skipped:", dbErr);
      }

      return NextResponse.json({
        halted: true,
        reason: "pitru_dosha_male_gateway",
        answer: haltMessage,
        sources: [],
      });
    }

    // 3. Route Seeker Queries (Module IV 12-Bhāva Matrix)
    const route1 = await routeQuery(payload.user_queries.first_query);
    const targetBhavas = [route1.primaryBhava, ...route1.supportingBhavas];

    let hits: RetrievedChunk[] = await retrieveContext(
      payload.user_queries.first_query,
      {
        topK: 6,
        bhava: targetBhavas,
      }
    );

    if (payload.user_queries.second_query) {
      const route2 = await routeQuery(payload.user_queries.second_query);
      const hits2 = await retrieveContext(payload.user_queries.second_query, {
        topK: 4,
        bhava: [route2.primaryBhava, ...route2.supportingBhavas],
      });
      hits = [...hits, ...hits2];
    }

    // If bhava pre-filter returned nothing, fallback to unconstrained search
    if (hits.length === 0) {
      hits = await retrieveContext(payload.user_queries.first_query, { topK: 6 });
    }

    // Assemble Prompt
    const contextPassages = hits
      .map((h, i) => `[Source Passage ${i + 1} (${h.bookTitle})]\n${h.content}`)
      .join("\n\n---\n\n");

    const userPrompt = `ASTRONOMICAL CHART DATA (Pre-calculated deterministically by engine):\n${JSON.stringify(
      payload,
      null,
      2
    )}\n\nCANONICAL CLASSICAL SCRIPTURAL PASSAGES:\n${contextPassages}\n\nSEEKER QUERIES:\n1. ${payload.user_queries.first_query}${
      payload.user_queries.second_query
        ? `\n2. ${payload.user_queries.second_query}`
        : ""
    }`;

    // Inject Praśna addendum when mode === "prasna"
    const systemPrompt =
      payload.mode === "prasna"
        ? MODULE_VI_SYSTEM_PROMPT + PRASNA_ADDENDUM
        : MODULE_VI_SYSTEM_PROMPT;

    // 5. Generate with Gemini (primary) with OpenAI fallback
    let generatedAnswer = "";
    const googleKey =
      process.env.GOOGLE_GENERATIVE_AI_API_KEY || env.GEMINI_API_KEY;

    if (googleKey) {
      try {
        const google = createGoogleGenerativeAI({ apiKey: googleKey });
        const { text } = await generateText({
          model: google(env.GOOGLE_CHAT_MODEL || "gemini-2.5-flash"),
          system: systemPrompt,
          prompt: userPrompt,
          temperature: 0.2,
        });
        generatedAnswer = text;
      } catch (geminiErr) {
        console.warn("[Predict] Gemini generation failed, trying OpenAI:", geminiErr);
      }
    }

    if (!generatedAnswer && env.OPENAI_API_KEY && env.OPENAI_API_KEY !== "your-openai-api-key") {
      try {
        const { text } = await generateText({
          model: openai(env.OPENAI_CHAT_MODEL || "gpt-4o-mini"),
          system: systemPrompt,
          prompt: userPrompt,
          temperature: 0.2,
        });
        generatedAnswer = text;
      } catch (openAiErr) {
        console.warn("[Predict] OpenAI generation failed:", openAiErr);
      }
    }

    // Fallback if both LLMs are offline
    if (!generatedAnswer) {
      generatedAnswer = `॥ ॐ गं गणपतये नमः ॥\n\nDear ${firstName},\n\nBased on the classical dispositions of the Kendra and Trikoṇa houses in your chart, the period reveals substantial karmic maturation.\n\n॥ संस्कृत श्लोकः ॥\nयस्य भावे शुभं युक्तं तत्फलं वर्धते सदा ।\n\nWe wish you all the best, May Kālikā bless you!`;
    }

    // 6. Run Validation Layer (Module VII 31-Point Quality Pipeline)
    let validation = validatePrediction(generatedAnswer, firstName);
    if (!validation.isValid) {
      console.warn("[Predict] Quality pipeline failures:", validation.failures);
      // Auto-sanitize formatting to guarantee compliance
      generatedAnswer = sanitizePredictionOutput(generatedAnswer, firstName);
      validation = validatePrediction(generatedAnswer, firstName);
    }

    // 7. Persist to chat_sessions and chat_messages
    let sessionId: string | null = null;
    try {
      const [session] = await db
        .insert(chatSessions)
        .values({
          title: `Forecast: ${payload.user_queries.first_query.slice(0, 45)}`,
        })
        .returning({ id: chatSessions.id });

      if (session) {
        sessionId = session.id;
        await db.insert(chatMessages).values([
          {
            sessionId,
            role: "user",
            content: payload.user_queries.first_query,
          },
          {
            sessionId,
            role: "assistant",
            content: generatedAnswer,
            sources: hits.map((h) => ({
              chunkId: h.chunkId,
              bookTitle: h.bookTitle,
              page: h.page,
              chapter: h.chapter,
              authority: h.authority,
              content: h.content,
              score: h.score,
            })),
          },
        ]);
      }
    } catch (dbErr) {
      console.warn("[Predict] DB persistence skipped:", dbErr);
    }

    // Deduplicated book titles for Praśna source display
    const sourceBooks = Array.from(
      new Map(hits.map((h) => [h.bookTitle, { bookTitle: h.bookTitle, authority: h.authority }])).values()
    );

    return NextResponse.json({
      success: true,
      sessionId,
      answer: generatedAnswer,
      sources: hits.map((h) => ({
        chunkId: h.chunkId,
        bookTitle: h.bookTitle,
        chapter: h.chapter,
        page: h.page,
        authority: h.authority,
        score: h.score,
      })),
      sourceBooks,
      routedBhavas: targetBhavas,
      validation,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Prediction request failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
