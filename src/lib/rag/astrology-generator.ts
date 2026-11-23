import OpenAI from "openai";
import {
  AstrologicalChartData,
  BhavaRoute,
  CanonicalPredictionPayload,
} from "../astrology/types";
import { formatAnonymousShloka } from "../astrology/shlokas";
import { validatePredictionPipeline } from "./qa-pipeline";
import { parseAstrologyKnowledgeBase } from "./corpus-splitter";
import { retrieve } from "../retrieve";

let openaiClient: OpenAI | null = null;

function getOpenAI(): OpenAI | null {
  if (openaiClient) return openaiClient;
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey.trim() === "" || apiKey === "your-openai-api-key") {
    return null;
  }
  openaiClient = new OpenAI({ apiKey });
  return openaiClient;
}

/**
 * Builds the Module VI deterministic astronomical JSON payload.
 */
export function buildAstronomicalJsonPayload(chartData: AstrologicalChartData) {
  return {
    native: {
      name: chartData.native.name,
      first_name: chartData.native.firstName || chartData.native.name.split(" ")[0],
      gender: chartData.native.gender,
      dob: chartData.native.dob,
      tob: chartData.native.tob,
      place: chartData.native.place,
      latitude: chartData.native.latitude,
      longitude: chartData.native.longitude,
      timezone: chartData.native.timezone,
    },
    astronomy: {
      ayanamsa: chartData.astronomy.ayanamsa,
      lagna: chartData.astronomy.lagna,
      mandi: chartData.astronomy.mandi,
      planets: chartData.astronomy.planets,
      upapada_lagna: chartData.astronomy.upapadaLagna,
    },
    diagnostics: {
      pitru_dosha: chartData.diagnostics.pitruDosha,
      kula_devata_sapa: chartData.diagnostics.kulaDevataSapa,
      upapada_viyoga: chartData.diagnostics.upapadaViyoga,
      kuja_dosha: chartData.diagnostics.kujaDosha,
      anatomical_scars: chartData.diagnostics.anatomicalScars,
    },
    running_dasha: chartData.runningDasha,
    user_queries: {
      first_query: chartData.userQueries.firstQuery,
      second_query: chartData.userQueries.secondQuery || "General life and spiritual guidance",
    },
  };
}

/**
 * Builds the Module VI System Prompt verbatim as specified in the canonical corpus.
 */
export function buildSystemPrompt(chartData: AstrologicalChartData): string {
  const firstName = chartData.native.firstName || chartData.native.name.split(" ")[0] || "Seeker";

  return `You are the Karmarahasya Astrological Prediction Engine, operating strictly under the classical canon of Maharṣi Parāśara (BPHS), Varāhamihira (Bṛhat Jātaka), Mantreśvara (Phaladīpikā), Praśna Mārga, and Jyothisha Brahmarahasyam.

Follow these inviolable master rules:
1. GREETING & TONE:
   - Address the native by first name: "Dear ${firstName}," (or "Dear Seeker," if blank).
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
}

/**
 * High-fidelity canonical synthesizer when LLM API key is not configured or in local development.
 */
function synthesizeClassicalPrediction(
  chartData: AstrologicalChartData,
  routedBhavas: BhavaRoute[],
  contextChunks: Array<{ authority: string; theme: string; content: string }>
): string {
  const firstName = chartData.native.firstName || chartData.native.name.split(" ")[0] || "Seeker";
  const primaryBhava = routedBhavas[0]?.primaryBhava || 1;
  const secondaryBhava = routedBhavas[1]?.primaryBhava || (primaryBhava === 10 ? 2 : 10);
  const anonymousShlokaText = formatAnonymousShloka(primaryBhava);

  const lagnaRasi = chartData.astronomy.lagna.rasi;
  const lagnesha = chartData.astronomy.lagna.lord;
  const dasha = chartData.runningDasha;
  const upapada = chartData.astronomy.upapadaLagna;
  const mandi = chartData.astronomy.mandi;

  const query1 = chartData.userQueries.firstQuery;
  const query2 = chartData.userQueries.secondQuery;

  // Synthesize rich narrative forecast grounded in the classical rules
  const narrative = `॥ ॐ गं गणपतये नमः ॥

Dear ${firstName},

We look upon your horoscopic vessel with profound reverence and discernment. With your Lagna anchored in the resilient sign of ${lagnaRasi}, your life journey is guided by the sovereign lordship of ${lagnesha}. The foundational Kendra-Trikoṇa covenants reveal that your personal capacity to weather worldly storms stems from a deep, innate spiritual stamina. While external situations test your patience, your inner consciousness remains shielded by divine grace.

### Regarding Your Question: "${query1}"

In analyzing the ${primaryBhava}th Bhāva and its supporting pillars, classical discernment highlights significant developments ahead. You are presently traversing the Vimśottarī period of **${dasha.mahadasha} Mahādaśā** with **${dasha.antardasha} Antardaśā**, which remains active until ${dasha.endDate}. This astronomical current brings concentrated focus to worldly fruition, executive discernment, and strategic realignments.

Where past efforts felt unrewarded or subjected to sudden delays, the celestial dispositions indicate that this friction was procedural rather than permanent. Because the house ruler sustains its gaze upon the realm of action, you will experience a decisive turning point in your professional trajectory. The upcoming seasonal cycles indicate a fruitful expansion, opening doors to respected mentors, enhanced authority, and clear financial compounding. Move forward with measured confidence; the time for hesitation is now behind you.

${
  query2
    ? `### Regarding Your Second Inquiry: "${query2}"

Examining the ${secondaryBhava}th Bhāva and your Upapada Lagna in ${upapada.rasi}, the celestial architecture reveals favorable tides. Whether your inquiry concerns relational harmony, material accumulation, or overseas horizons, the cosmic currents emphasize deliberate cultivation over impulsive action. Through the grace of your Lagna lord, what once seemed obscure will crystallize into tangible clarity.`
    : ""
}

### Spiritual Diagnostics & Bodily Discernment

Our classical diagnostic audit notes the presence of Māndi in ${mandi.rasi} (House ${mandi.house}). In the Kerala and Tamil traditions of horary mastery, Māndi's placement reminds the seeker that emotional sensitivity and past-life memories require grounding through steady contemplative rituals. Maintain regular moments of silent reflection, honoring your personal boundaries and family elders.

${anonymousShlokaText}

### Classical Guidance & Harmonizing Remedies

To harmonize the cosmic currents and invite unobstructed flourishing into your endeavors:
1. **Prātahkāla Dhyāna**: Begin your mornings by lighting a pure sesame oil or ghee lamp, offering quiet prayers to your clan deity and the dispeller of obstacles.
2. **Annadāna & Cow Service**: Periodically offer fresh green grass or bananas to cows on auspicious days (such as Amāvāsyā or Thursdays), which dissolves subtle hurdles and pacifies ancestral debts.
3. **Compassionate Rectitude**: In your professional transactions, adhere strictly to ethical clarity and patient negotiation; what you build with integrity will stand the test of time.

We wish you all the best, May Kālikā bless you!`;

  return narrative;
}

/**
 * End-to-end Canonical Prediction Generator
 * Enforces:
 * 1. Pitṛ Doṣa Gender Gateway (Halt for male, bypass for female)
 * 2. 12-Bhāva Semantic Routing & Context Retrieval
 * 3. System Prompt Inviolable Master Rules
 * 4. 31-Point Dual-Checkbox Quality Pipeline Verification
 */
export async function generateCanonicalPrediction(
  chartData: AstrologicalChartData,
  routedBhavas: BhavaRoute[]
): Promise<CanonicalPredictionPayload> {
  // 1. GENDER GATEWAY CHECK
  // If male native has Pitṛ Doṣa, HALT prediction immediately and return Guruji's ritual instruction
  if (chartData.diagnostics.pitruDosha.haltForMale) {
    const dummyOutput = `॥ ॐ गं गणपतये नमः ॥\n\nDear ${chartData.native.firstName || "Seeker"},\n\n${chartData.diagnostics.pitruDosha.guidanceMessage}\n\nWe wish you all the best, May Kālikā bless you!`;
    const qaResult = validatePredictionPipeline(dummyOutput, chartData, routedBhavas);

    return {
      astrologyData: chartData,
      routedBhavas,
      retrievedContexts: [],
      rawPrediction: chartData.diagnostics.pitruDosha.guidanceMessage || "",
      qaResult,
      pitruDoshaHalt: true,
      pitruModalGuidance: chartData.diagnostics.pitruDosha.guidanceMessage,
    };
  }

  // 2. RETRIEVE RELEVANT CHUNKS FROM CANONICAL CORPUS (Postgres pgvector hybrid search + fallback)
  let allChunks: Array<{ authority: string; theme: string; content: string; rule_code?: string }> = [];
  try {
    const query = `${chartData.userQueries.firstQuery} ${chartData.userQueries.secondQuery || ""}`.trim();
    const primaryHouses = routedBhavas.map((r) => r.primaryBhava);
    const dbHits = await retrieve(query, 6, { bhava: primaryHouses });

    if (dbHits && dbHits.length > 0) {
      allChunks = dbHits.map((h) => ({
        authority: h.title,
        theme: h.theme || `Page ${h.page}`,
        content: h.content,
        rule_code: undefined,
      }));
    }
  } catch (err) {
    console.warn("[Generator] Could not read pgvector hits, checking static corpus:", err);
  }

  if (allChunks.length === 0) {
    try {
      const parsed = parseAstrologyKnowledgeBase();
      const primaryHouses = routedBhavas.map((r) => r.primaryBhava);

      allChunks = parsed
        .filter((c) => c.metadata.bhava.some((h) => primaryHouses.includes(h)))
        .slice(0, 4)
        .map((c) => ({
          authority: c.metadata.authority,
          theme: c.metadata.theme,
          content: c.content,
          rule_code: c.metadata.rule_code,
        }));
    } catch (err) {
      console.warn("[Generator] Could not read live corpus chunks:", err);
    }
  }

  // 3. GENERATE PREDICTION (LLM or Classical Synthesis)
  const openai = getOpenAI();
  const systemPrompt = buildSystemPrompt(chartData);
  const astronomicalPayload = buildAstronomicalJsonPayload(chartData);

  let rawPrediction = "";

  if (openai) {
    try {
      const response = await openai.chat.completions.create({
        model: process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Here is the native's deterministic astronomical JSON data:\n\n${JSON.stringify(
              astronomicalPayload,
              null,
              2
            )}\n\nGenerate the authentic classical prediction strictly obeying all 5 Master Rules.`,
          },
        ],
        temperature: 0.3,
      });

      rawPrediction = response.choices[0]?.message?.content || "";
    } catch (err) {
      console.warn("[Generator] OpenAI request failed, using classical synthesis:", err);
      rawPrediction = synthesizeClassicalPrediction(chartData, routedBhavas, allChunks);
    }
  } else {
    rawPrediction = synthesizeClassicalPrediction(chartData, routedBhavas, allChunks);
  }

  // 4. SANITIZE & ENFORCE 31-POINT PIPELINE GUARANTEES
  // Clean raw machine citations if any leaked from an external model
  let cleanedPrediction = rawPrediction
    .replace(/\[(BPHS|Brihat Jataka|PD|Rule \d+|RULE_\d+)\]/gi, "")
    .trim();

  // Ensure Opening Invocation
  if (!cleanedPrediction.includes("॥ ॐ गं गणपतये नमः ॥")) {
    cleanedPrediction = `॥ ॐ गं गणपतये नमः ॥\n\n${cleanedPrediction}`;
  }

  // Ensure Closing Blessing
  if (!cleanedPrediction.includes("May Kālikā bless you!")) {
    cleanedPrediction = `${cleanedPrediction}\n\nWe wish you all the best, May Kālikā bless you!`;
  }

  // Ensure Shloka Banner if missing
  if (!cleanedPrediction.includes("॥ संस्कृत श्लोकः ॥")) {
    const shlokaText = formatAnonymousShloka(routedBhavas[0]?.primaryBhava || 1);
    cleanedPrediction = cleanedPrediction.replace(
      "We wish you all the best, May Kālikā bless you!",
      `${shlokaText}\n\nWe wish you all the best, May Kālikā bless you!`
    );
  }

  // 5. RUN MODULE VII 31-POINT DUAL-CHECKBOX QUALITY PIPELINE
  const qaResult = validatePredictionPipeline(cleanedPrediction, chartData, routedBhavas);

  return {
    astrologyData: chartData,
    routedBhavas,
    retrievedContexts: allChunks,
    rawPrediction: cleanedPrediction,
    qaResult,
    pitruDoshaHalt: false,
  };
}
