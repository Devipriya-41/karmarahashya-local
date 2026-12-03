import { NextRequest, NextResponse } from "next/server";
import { Gender, NativeProfile } from "@/lib/astrology/types";
import {
  calculateAstronomicalData,
  resolveBirthPlace,
} from "@/lib/astrology/astronomy";
import { runDeepDiagnostics } from "@/lib/astrology/diagnostics";
import { generateFullChartRagReport } from "@/lib/rag/full-chart-report";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name = "Devipriya",
      gender = "female",
      dob = "1997-01-24",
      tob = "13:55:00",
      place = "Tiruvannamalai, Tamil Nadu, India",
      latitude,
      longitude,
      timezone,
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

    const astro = calculateAstronomicalData(native);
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
        firstQuery: "Full birth chart reading",
      },
    };

    const report = await generateFullChartRagReport(chartData);

    return NextResponse.json({
      success: true,
      astrologyData: chartData,
      report,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : "Full birth chart RAG report generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
