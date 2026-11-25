import { NextRequest, NextResponse } from "next/server";
import { Gender, NativeProfile } from "@/lib/astrology/types";
import {
  calculateAstronomicalData,
  resolveBirthPlace,
} from "@/lib/astrology/astronomy";
import { runDeepDiagnostics } from "@/lib/astrology/diagnostics";
import { routeSeekerQuery } from "@/lib/astrology/routing";
import { generateCanonicalPrediction } from "@/lib/rag/astrology-generator";
import { generateChartGroundedPrediction } from "@/lib/rag/chart-prediction";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name = "Devipriya",
      gender = "other",
      dob = "1997-01-24",
      tob = "13:55:00",
      place = "Tiruvannamalai, Tamil Nadu, India",
      latitude,
      longitude,
      timezone,
      firstQuery = "Generate a detailed analysis of my career prospects.",
      secondQuery = "Generate a detailed analysis of my marriage and relationship prospects.",
      mode = "referenced",
    } = body;

    const firstName = name.trim().split(" ")[0] || "Seeker";
    const resolved = resolveBirthPlace(place);

    const native: NativeProfile = {
      name,
      firstName,
      gender: gender as Gender,
      dob,
      tob,
      place: resolved.place,
      latitude:
        typeof latitude === "number" && Number.isFinite(latitude)
          ? latitude
          : resolved.latitude,
      longitude:
        typeof longitude === "number" && Number.isFinite(longitude)
          ? longitude
          : resolved.longitude,
      timezone:
        typeof timezone === "number" && Number.isFinite(timezone)
          ? timezone
          : resolved.timezone,
    };

    // 1. Deterministic Astronomical Calculation (astronomy-engine + Lahiri)
    const astro = calculateAstronomicalData(native);

    // 2. Deep Diagnostic & Relational Protocols
    const diagnostics = runDeepDiagnostics(
      native.gender,
      astro.lagna,
      astro.mandi,
      astro.planets,
      astro.upapadaLagna
    );

    const chartData = {
      native,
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
        firstQuery,
        secondQuery,
      },
    };

    // 3. Module IV: 12-Bhāva Semantic Routing
    const routedBhavas = [routeSeekerQuery(firstQuery)];
    if (secondQuery && secondQuery.trim()) {
      routedBhavas.push(routeSeekerQuery(secondQuery));
    }

    if (mode === "canonical") {
      const predictionPayload = await generateCanonicalPrediction(
        chartData,
        routedBhavas
      );

      return NextResponse.json({
        success: true,
        ...predictionPayload,
      });
    }

    // 4. Default Reference-Grounded Chart RAG Prediction across all DB books
    const combinedQuestion = [firstQuery, secondQuery].filter(Boolean).join("\n");
    const grounded = await generateChartGroundedPrediction(
      chartData,
      combinedQuestion,
      { topKPerQuery: 5, maxSources: 14 }
    );

    return NextResponse.json({
      success: true,
      astrologyData: chartData,
      routedBhavas,
      answer: grounded.answer,
      sources: grounded.sources,
      model: grounded.model,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Astrological prediction generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
