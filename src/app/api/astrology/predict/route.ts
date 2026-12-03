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
import { generateFocusedQueryPrediction } from "@/lib/rag/query-prediction";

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
      panchanga: astro.panchanga,
      dashaTimeline: astro.dashaTimeline,
      charaKarakas: astro.charaKarakas,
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

    if (mode === "focused") {
      const focused = await generateFocusedQueryPrediction(
        chartData,
        firstQuery,
        secondQuery
      );

      return NextResponse.json({
        success: true,
        astrologyData: chartData,
        routedBhavas,
        focused,
        sources: focused.sources,
        model: focused.model,
      });
    }

    // 4. Default Reference-Grounded Chart RAG Prediction across all DB books
    const grounded = await generateChartGroundedPrediction(
      chartData,
      firstQuery,
      { topKPerQuery: 5, maxSources: 14, secondQuery: secondQuery || "" }
    );

    return NextResponse.json({
      success: true,
      astrologyData: chartData,
      routedBhavas,
      answer1: grounded.answer1,
      answer2: grounded.answer2 || undefined,
      sources: grounded.sources,
      model: grounded.model,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Astrological prediction generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
