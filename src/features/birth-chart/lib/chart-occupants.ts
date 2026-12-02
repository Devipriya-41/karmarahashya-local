import type { AstrologicalChartData, GrahaName, RasiSign } from "@/lib/astrology/types";
import type { ChartOccupants } from "../components/vedic-chart-grid";
import { GRAHA_SHORT, toNakshatraIast, toRasiIast } from "./iast";

export const GRAHA_ORDER: GrahaName[] = [
  "Sun",
  "Moon",
  "Mars",
  "Mercury",
  "Jupiter",
  "Venus",
  "Saturn",
  "Rahu",
  "Ketu",
];

/** Builds Rasi (D1) chart occupants for VedicChartGrid from calculated chart data. */
export function buildD1Occupants(astro: AstrologicalChartData): ChartOccupants {
  const byRasi: Partial<Record<RasiSign, string[]>> = {};
  const add = (rasi: RasiSign, label: string) => {
    if (!byRasi[rasi]) byRasi[rasi] = [];
    byRasi[rasi]!.push(label);
  };

  for (const graha of GRAHA_ORDER) {
    const p = astro.astronomy.planets[graha];
    if (!p) continue;
    const retro = p.isRetrograde && graha !== "Rahu" && graha !== "Ketu" ? " (R)" : "";
    add(p.rasi, `${GRAHA_SHORT[graha]}${retro}`);
  }
  add(astro.astronomy.mandi.rasi, "Mā");

  const moon = astro.astronomy.planets.Moon;
  return {
    lagnaRasi: astro.astronomy.lagna.rasi,
    byRasi,
    moonNakshatraIast: toNakshatraIast(moon.nakshatra),
    moonRasiIast: toRasiIast(moon.rasi),
    nativeName: astro.native.name,
  };
}

/** Builds Navamsa (D9) chart occupants for VedicChartGrid from calculated chart data. */
export function buildD9Occupants(astro: AstrologicalChartData): ChartOccupants {
  const byRasi: Partial<Record<RasiSign, string[]>> = {};
  const add = (rasi: RasiSign, label: string) => {
    if (!byRasi[rasi]) byRasi[rasi] = [];
    byRasi[rasi]!.push(label);
  };

  for (const graha of GRAHA_ORDER) {
    const p = astro.astronomy.planets[graha];
    if (!p) continue;
    add(p.navamsaRasi, GRAHA_SHORT[graha]);
  }
  if (astro.astronomy.mandi.navamsaRasi) {
    add(astro.astronomy.mandi.navamsaRasi, "Mā");
  }

  const moon = astro.astronomy.planets.Moon;
  return {
    lagnaRasi: astro.astronomy.lagna.navamsaRasi || astro.astronomy.lagna.rasi,
    byRasi,
    moonNakshatraIast: toNakshatraIast(moon.nakshatra),
    moonRasiIast: toRasiIast(moon.rasi),
    nativeName: astro.native.name,
  };
}
