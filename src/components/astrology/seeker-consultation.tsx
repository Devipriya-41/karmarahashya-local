"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Textarea } from "@/shared/ui/textarea";
import { Badge } from "@/shared/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs";
import { KundaliChart } from "./kundali-chart";
import { PitruDoshaModal } from "./pitru-dosha-modal";
import { QAPipelineCard } from "./qa-pipeline-card";
import {
  AstrologicalChartData,
  CanonicalPredictionPayload,
  Gender,
} from "@/lib/astrology/types";
import {
  Compass,
  Sparkles,
  User,
  Calendar,
  Clock,
  MapPin,
  HelpCircle,
  ShieldCheck,
  RotateCcw,
  BookOpen,
  Layers,
  ArrowRight,
  Flame,
} from "lucide-react";

export function SeekerConsultation() {
  // Seeker Form State
  const [name, setName] = React.useState("CHIDAKASHA BHAIRAVA");
  const [gender, setGender] = React.useState<Gender>("male");
  const [dob, setDob] = React.useState("1987-02-18");
  const [tob, setTob] = React.useState("09:47:00");
  const [place, setPlace] = React.useState("Chennai, Tamil Nadu, India");
  const [latitude, setLatitude] = React.useState("13.0827");
  const [longitude, setLongitude] = React.useState("80.2707");
  const [timezone, setTimezone] = React.useState("5.5");

  const [firstQuery, setFirstQuery] = React.useState(
    "What does my career look like in the coming years?"
  );
  const [secondQuery, setSecondQuery] = React.useState(
    "Will I travel overseas for business?"
  );

  // Results State
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<CanonicalPredictionPayload | null>(null);
  const [showPitruModal, setShowPitruModal] = React.useState(false);

  // Quick Preset Handlers
  const handleLoadSampleMalePitru = () => {
    setName("Chidakasha Bhairava");
    setGender("male");
    setDob("1987-02-18");
    setTob("09:47:00");
    setPlace("Chennai, Tamil Nadu, India");
    setLatitude("13.0827");
    setLongitude("80.2707");
    setTimezone("5.5");
    setFirstQuery("What does my career look like in the coming years?");
    setSecondQuery("Will I travel overseas for business?");
  };

  const handleLoadFemaleExempt = () => {
    setName("Ananya Sundaram");
    setGender("female");
    setDob("1991-08-24");
    setTob("14:30:00");
    setPlace("Bengaluru, Karnataka, India");
    setLatitude("12.9716");
    setLongitude("77.5946");
    setTimezone("5.5");
    setFirstQuery("When will marriage happen and will it be enduring?");
    setSecondQuery("How will my financial growth manifest?");
  };

  const handleGenerate = async () => {
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/astrology/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          gender,
          dob,
          tob,
          place,
          latitude: parseFloat(latitude) || 13.0827,
          longitude: parseFloat(longitude) || 80.2707,
          timezone: parseFloat(timezone) || 5.5,
          firstQuery,
          secondQuery,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setResult(data);
        if (data.pitruDoshaHalt) {
          setShowPitruModal(true);
        }
      } else {
        alert(data.error || "Failed to generate prediction");
      }
    } catch (err) {
      console.error(err);
      alert("Error connecting to Astrology Prediction Engine");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Pitru Dosha Gender Gateway Modal */}
      <PitruDoshaModal
        isOpen={showPitruModal}
        onClose={() => setShowPitruModal(false)}
        seekerName={name}
      />

      {/* Seeker Input Profile Card */}
      <Card className="border-border/60 bg-card/60 backdrop-blur-md shadow-lg">
        <CardHeader className="border-b border-border/40 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Compass className="size-5 text-amber-500" />
                <CardTitle className="text-base font-serif">
                  Karmarahasya Astrological Consultation
                </CardTitle>
              </div>
              <CardDescription className="text-xs">
                Deterministic Vedic Astronomy • 9 Locked Authorities • 31-Point Quality Pipeline
              </CardDescription>
            </div>

            {/* Quick Test Presets */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleLoadSampleMalePitru}
                className="text-xs h-8 border-amber-500/30 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10"
              >
                Preset 1: Male Seeker
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLoadFemaleExempt}
                className="text-xs h-8 border-indigo-500/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/10"
              >
                Preset 2: Female Seeker
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-6 space-y-6">
          {/* Coordinates & Native Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-muted-foreground flex items-center gap-1 font-medium">
                <User className="size-3.5" /> Full Name
              </label>
              <Input
                value={name}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                placeholder="e.g. Chidakasha Bhairava"
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-muted-foreground flex items-center gap-1 font-medium">
                Gender (Mandatory Gateway)
              </label>
              <select
                value={gender}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setGender(e.target.value as Gender)}
                className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-xs focus:ring-1 focus:ring-ring"
              >
                <option value="male">Male (Pitṛ Tarpaṇa Obligation Enforced)</option>
                <option value="female">Female (Exempt from Lineage Ritual Obligation)</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-muted-foreground flex items-center gap-1 font-medium">
                <Calendar className="size-3.5" /> Date of Birth
              </label>
              <Input
                type="date"
                value={dob}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDob(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-muted-foreground flex items-center gap-1 font-medium">
                <Clock className="size-3.5" /> Time of Birth
              </label>
              <Input
                type="time"
                step="1"
                value={tob}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTob(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-muted-foreground flex items-center gap-1 font-medium">
                <MapPin className="size-3.5" /> Place of Birth
              </label>
              <Input
                value={place}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPlace(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-muted-foreground font-medium">
                Latitude & Longitude
              </label>
              <div className="flex gap-2">
                <Input
                  value={latitude}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLatitude(e.target.value)}
                  placeholder="Lat"
                  className="h-9 text-xs"
                />
                <Input
                  value={longitude}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLongitude(e.target.value)}
                  placeholder="Lon"
                  className="h-9 text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-muted-foreground font-medium">
                Timezone (Hours from UTC)
              </label>
              <Input
                value={timezone}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTimezone(e.target.value)}
                placeholder="+5.5 for IST"
                className="h-9 text-xs"
              />
            </div>
          </div>

          {/* Queries */}
          <div className="space-y-3 pt-2 border-t border-border/30">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <HelpCircle className="size-4 text-amber-500" />
              <span>Seeker Life Questions (Module IV 12-Bhāva Semantic Routing)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[11px] text-muted-foreground font-mono">
                  First Query (Primary Bhāva Routing)
                </label>
                <Input
                  value={firstQuery}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFirstQuery(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] text-muted-foreground font-mono">
                  Second Query (Secondary Bhāva Routing)
                </label>
                <Input
                  value={secondQuery}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSecondQuery(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Submit Action */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <div className="text-[11px] text-muted-foreground flex items-center gap-1.5 font-mono">
              <ShieldCheck className="size-3.5 text-emerald-500" />
              <span>Gender Gateway + Deterministic Astronomy Checked Pre-Generation</span>
            </div>

            <Button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full sm:w-auto bg-[#C22565] hover:bg-[#a01c51] text-white px-6 font-medium gap-2 shadow-md cursor-pointer"
            >
              {loading ? (
                <>
                  <Sparkles className="size-4 animate-spin" />
                  <span>Synthesizing Vedic Prediction...</span>
                </>
              ) : (
                <>
                  <Sparkles className="size-4" />
                  <span>Generate Guruji&apos;s Canonical Prediction</span>
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results View */}
      {result && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Pitṛ Doṣa Halt Banner for Male Native */}
          {result.pitruDoshaHalt && (
            <div className="p-4 rounded-xl border border-amber-500/50 bg-amber-500/10 text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
              <div className="flex items-center gap-3">
                <Flame className="size-6 text-amber-400 shrink-0" />
                <div className="space-y-0.5">
                  <h4 className="font-serif font-semibold text-sm text-amber-300">
                    Pitṛ Doṣa Gateway Enforced: Prediction Halted
                  </h4>
                  <p className="text-xs text-amber-200/80">
                    Male native carries lineage ritual obligation. Full horoscope predictions suspended until Pitṛ Tarpaṇa is performed.
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPitruModal(true)}
                className="border-amber-400 text-amber-300 hover:bg-amber-400/20 text-xs shrink-0"
              >
                View Guruji&apos;s Ritual Guidance
              </Button>
            </div>
          )}

          {/* Section 1: Deterministic Kundali Chart */}
          <KundaliChart chartData={result.astrologyData} />

          {/* Section 2: Canonical Prediction Card */}
          {!result.pitruDoshaHalt && (
            <Card className="border-border/60 bg-card/60 backdrop-blur-md shadow-xl overflow-hidden">
              <CardHeader className="bg-muted/40 border-b border-border/40 pb-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <CardTitle className="font-serif text-lg tracking-wide text-foreground">
                      ॥ कार्मरहस्य प्रामाणिक फलम् ॥
                    </CardTitle>
                    <CardDescription className="text-xs font-mono">
                      Strictly grounded in 9 Classical Authorities • Zero Machine Jargon
                    </CardDescription>
                  </div>
                  <Badge className="bg-emerald-600 text-white font-mono text-[11px]">
                    QA Passed: {result.qaResult.score}%
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="p-6 sm:p-8 space-y-6">
                <div className="prose dark:prose-invert max-w-none text-sm leading-relaxed whitespace-pre-line font-serif">
                  {result.rawPrediction}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Section 3: Module VII 31-Point Quality Pipeline Inspector */}
          <QAPipelineCard qaResult={result.qaResult} />
        </div>
      )}
    </div>
  );
}
