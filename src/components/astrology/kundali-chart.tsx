"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AstrologicalChartData, GrahaName, RasiSign } from "@/lib/astrology/types";
import { Sparkles, Compass, Shield } from "lucide-react";

interface KundaliChartProps {
  chartData: AstrologicalChartData;
}

export function KundaliChart({ chartData }: KundaliChartProps) {
  const [chartType, setChartType] = React.useState<"d1" | "d9">("d1");
  const { lagna, mandi, planets } = chartData.astronomy;

  // Group planets by house for D1 and D9
  const planetsByHouseD1: Record<number, string[]> = {};
  for (let i = 1; i <= 12; i++) planetsByHouseD1[i] = [];

  // Add Lagna and Mandi to D1
  planetsByHouseD1[1].push("As (Lagna)");
  planetsByHouseD1[mandi.house].push("Māndi");

  for (const [name, p] of Object.entries(planets)) {
    const label = `${name.slice(0, 2)} (${p.degree.toFixed(0)}°)`;
    planetsByHouseD1[p.house].push(label);
  }

  // D9 Grouping by Navamsa Sign
  const RASI_ORDER: RasiSign[] = [
    "Aries", "Taurus", "Gemini", "Cancer",
    "Leo", "Virgo", "Libra", "Scorpio",
    "Sagittarius", "Capricorn", "Aquarius", "Pisces"
  ];

  return (
    <Card className="border-border/60 bg-card/60 backdrop-blur-md">
      <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-border/40">
        <div className="space-y-0.5">
          <CardTitle className="text-base font-serif flex items-center gap-2">
            <Compass className="size-4 text-amber-500" />
            <span>Vedic Horoscopic Kundali</span>
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Lagna: {lagna.rasi} ({lagna.degree}°) • Ayanāṃśa: {chartData.astronomy.ayanamsa}
          </p>
        </div>
        <Tabs
          value={chartType}
          onValueChange={(v) => setChartType(v as "d1" | "d9")}
          className="w-auto"
        >
          <TabsList className="h-8 p-0.5 bg-muted/60">
            <TabsTrigger value="d1" className="text-xs px-2.5 py-1">
              D1 (Rāśi Seed)
            </TabsTrigger>
            <TabsTrigger value="d9" className="text-xs px-2.5 py-1">
              D9 (Navāṃśa Fruit)
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>

      <CardContent className="pt-4 space-y-4">
        {/* 12-House Vedic Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 text-xs">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((houseNum) => {
            const isKendra = [1, 4, 7, 10].includes(houseNum);
            const isTrikona = [1, 5, 9].includes(houseNum);
            const occupants = planetsByHouseD1[houseNum] || [];

            return (
              <div
                key={houseNum}
                className={`p-2.5 rounded-lg border transition-colors flex flex-col justify-between min-h-[90px] ${
                  houseNum === 1
                    ? "bg-amber-500/10 border-amber-500/40 text-amber-600 dark:text-amber-300"
                    : isKendra
                    ? "bg-indigo-500/5 border-indigo-500/30"
                    : isTrikona
                    ? "bg-purple-500/5 border-purple-500/30"
                    : "bg-muted/30 border-border/40"
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    Bhāva {houseNum}
                  </span>
                  {houseNum === 1 ? (
                    <Badge variant="outline" className="text-[9px] px-1 py-0 h-4 border-amber-500 text-amber-500">
                      Lagna
                    </Badge>
                  ) : isKendra ? (
                    <span className="text-indigo-400">Viṣṇu</span>
                  ) : isTrikona ? (
                    <span className="text-purple-400">Lakṣmī</span>
                  ) : null}
                </div>

                <div className="space-y-1 my-1">
                  {occupants.map((occ, idx) => (
                    <div
                      key={idx}
                      className={`text-[11px] font-medium leading-tight ${
                        occ.includes("Lagna")
                          ? "font-bold text-amber-500"
                          : occ.includes("Māndi")
                          ? "text-rose-500 font-semibold"
                          : "text-foreground"
                      }`}
                    >
                      {occ}
                    </div>
                  ))}
                  {occupants.length === 0 && (
                    <span className="text-[10px] text-muted-foreground/60 italic">
                      Vacant
                    </span>
                  )}
                </div>

                <div className="text-[9px] text-muted-foreground/70 font-mono">
                  {chartData.diagnostics.houseSustenance.find((h) => h.house === houseNum)?.status.split(" ")[0]}
                </div>
              </div>
            );
          })}
        </div>

        {/* Planetary Dignity & Maitrī Breakdown */}
        <div className="border border-border/40 rounded-xl overflow-x-auto bg-muted/20">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/60 text-muted-foreground font-mono text-[11px] border-b border-border/40">
              <tr>
                <th className="p-2.5">Graha</th>
                <th className="p-2.5">Sign (Rāśi)</th>
                <th className="p-2.5">Bhāva</th>
                <th className="p-2.5">Dignity (Avasthā)</th>
                <th className="p-2.5">Star Lord</th>
                <th className="p-2.5">D9 Navāṃśa</th>
                <th className="p-2.5">Maitrī with Lagneśa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/20 font-sans">
              {Object.entries(planets).map(([name, p]) => (
                <tr key={name} className="hover:bg-muted/40 transition-colors">
                  <td className="p-2.5 font-semibold text-foreground flex items-center gap-1.5">
                    <span>{name}</span>
                  </td>
                  <td className="p-2.5">{p.rasi} ({p.degree}°)</td>
                  <td className="p-2.5 font-mono">H{p.house}</td>
                  <td className="p-2.5">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                        p.dignity.includes("Exalted")
                          ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/30"
                          : p.dignity.includes("Debilitated")
                          ? "bg-rose-500/10 text-rose-500 border border-rose-500/30"
                          : p.dignity.includes("Own")
                          ? "bg-blue-500/10 text-blue-500 border border-blue-500/30"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {p.dignity}
                    </span>
                  </td>
                  <td className="p-2.5 text-muted-foreground">{p.starLord}</td>
                  <td className="p-2.5 font-serif text-indigo-400">{p.navamsaRasi}</td>
                  <td className="p-2.5 text-muted-foreground">{p.maitriWithLagnesha}</td>
                </tr>
              ))}
              {/* Mandi Row */}
              <tr className="hover:bg-muted/40 transition-colors bg-amber-500/5">
                <td className="p-2.5 font-semibold text-rose-500">Māndi (Gulika)</td>
                <td className="p-2.5">{mandi.rasi} ({mandi.degree}°)</td>
                <td className="p-2.5 font-mono">H{mandi.house}</td>
                <td className="p-2.5 text-muted-foreground">30-Ghaṭikā Table</td>
                <td className="p-2.5 text-muted-foreground">{mandi.nakshatra}</td>
                <td className="p-2.5 text-muted-foreground">—</td>
                <td className="p-2.5 text-rose-400">Diagnostic Afflictor</td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
