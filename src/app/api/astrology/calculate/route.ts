import { NextRequest, NextResponse } from "next/server";
import { NativeProfile, Gender } from "@/lib/astrology/types";
import { calculateAstronomicalData } from "@/lib/astrology/astronomy";
import { runDeepDiagnostics } from "@/lib/astrology/diagnostics";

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

    // 1. Calculate Deterministic Vedic Astronomy
    const astro = calculateAstronomicalData(native);

    // 2. Run Deep Diagnostic & Relational Protocols
    const diagnostics = runDeepDiagnostics(
      native.gender,
      astro.lagna,
      astro.mandi,
      astro.planets,
      astro.upapadaLagna
    );

    const fullChartData = {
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

    return NextResponse.json({
      success: true,
      data: fullChartData,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Astronomical calculation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
