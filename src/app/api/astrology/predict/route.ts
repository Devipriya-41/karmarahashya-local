import { NextRequest, NextResponse } from "next/server";
import { Gender, NativeProfile } from "@/lib/astrology/types";
import { calculateAstronomicalData } from "@/lib/astrology/astronomy";
import { runDeepDiagnostics } from "@/lib/astrology/diagnostics";
import { routeSeekerQuery } from "@/lib/astrology/routing";
import { generateCanonicalPrediction } from "@/lib/rag/astrology-generator";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name = "CHIDAKASHA BHAIRAVA",
      gender = "male",
      dob = "1987-02-18",
      tob = "09:47:00",
      place = "Chennai, Tamil Nadu, India",
      latitude = 13.0827,
      longitude = 80.2707,
      timezone = 5.5,
      firstQuery = "What does my career look like in the coming years?",
      secondQuery = "Will I travel overseas for business?",
    } = body;

    const firstName = name.trim().split(" ")[0] || "Seeker";

    const native: NativeProfile = {
      name,
      firstName,
      gender: gender as Gender,
      dob,
      tob,
      place,
      latitude: Number(latitude),
      longitude: Number(longitude),
      timezone: Number(timezone),
    };

    // 1. Deterministic Astronomical Calculation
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

    // 4. End-to-End Prediction Generation & 31-Point QA Pipeline
    const predictionPayload = await generateCanonicalPrediction(
      chartData,
      routedBhavas
    );

    return NextResponse.json({
      success: true,
      ...predictionPayload,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Astrological prediction generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
