import { NextRequest, NextResponse } from "next/server";
import { Gender, NativeProfile } from "@/lib/astrology/types";
import {
  calculateAstronomicalData,
  resolveBirthPlace,
} from "@/lib/astrology/astronomy";
import { runDeepDiagnostics } from "@/lib/astrology/diagnostics";
import { generateNakshatraRagReport } from "@/lib/rag/nakshatra-report";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name = "Devipriya V",
      gender = "female",
      dob = "1997-01-24",
      tob = "",
      place = "Tiruvannamalai, Tamil Nadu, India",
      latitude,
      longitude,
      timezone,
    } = body;

    const firstName = name.trim().split(" ")[0] || "Seeker";
    const resolved = resolveBirthPlace(place);
    const hasTime = typeof tob === "string" && tob.trim().length > 0;
    const effectiveTob = hasTime
      ? tob.trim().length === 5
        ? `${tob.trim()}:00`
        : tob.trim()
      : "12:00:00";

    const baseNative: NativeProfile = {
      name,
      firstName,
      gender: gender as Gender,
      dob,
      tob: effectiveTob,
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

    const astro = calculateAstronomicalData(baseNative);

    let daySpan:
      | {
          dayAloneDecides: boolean;
          startOfDayNakshatra: string;
          endOfDayNakshatra: string;
        }
      | undefined;

    if (!hasTime) {
      const startAstro = calculateAstronomicalData({ ...baseNative, tob: "00:00:00" });
      const endAstro = calculateAstronomicalData({ ...baseNative, tob: "23:59:00" });
      const sNak = startAstro.planets.Moon.nakshatra;
      const eNak = endAstro.planets.Moon.nakshatra;
      daySpan = {
        dayAloneDecides: sNak === eNak,
        startOfDayNakshatra: sNak,
        endOfDayNakshatra: eNak,
      };
    }

    const diagnostics = runDeepDiagnostics(
      baseNative.gender,
      astro.lagna,
      astro.mandi,
      astro.planets,
      astro.upapadaLagna
    );

    const chartData = {
      native: baseNative,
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
        firstQuery: "Janma Nakṣatra Analysis",
      },
    };

    const report = await generateNakshatraRagReport(chartData, daySpan);

    return NextResponse.json({
      success: true,
      hasTime,
      astrologyData: chartData,
      report,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Nakṣatra RAG report generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
