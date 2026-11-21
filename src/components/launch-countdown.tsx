"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Calendar,
  Clock,
  Sparkles,
  Rocket,
  CheckCircle2,
  Bell,
  SlidersHorizontal,
  RotateCcw,
  ShieldCheck,
  Zap,
  Globe2,
  ArrowRight,
  Flame,
} from "lucide-react";
import { BrandLogo } from "./brand-logo";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
  totalMs: number;
}

const STORAGE_KEY = "karmarahasya_launch_datetime";
const CREATED_TIMESTAMP_KEY = "karmarahasya_countdown_start";

export function LaunchCountdown() {
  // Default launch date: 14 days from now at 12:00 PM local time
  const getDefaultLaunchDate = React.useCallback(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    d.setHours(12, 0, 0, 0);
    return d;
  }, []);

  const [targetDate, setTargetDate] = React.useState<Date | null>(null);
  const [initialStartMs, setInitialStartMs] = React.useState<number>(0);
  const [mounted, setMounted] = React.useState(false);
  const [showConfig, setShowConfig] = React.useState(false);

  // Form input state (formatted for datetime-local: YYYY-MM-DDTHH:mm)
  const [datetimeInputValue, setDatetimeInputValue] = React.useState("");

  // Waitlist email form state
  const [email, setEmail] = React.useState("");
  const [subscribed, setSubscribed] = React.useState(false);

  // Initialize from localStorage or default on client
  React.useEffect(() => {
    setMounted(true);
    let initialDate = getDefaultLaunchDate();
    let startMs = Date.now();

    try {
      const savedDate = localStorage.getItem(STORAGE_KEY);
      if (savedDate) {
        const parsed = new Date(savedDate);
        if (!isNaN(parsed.getTime())) {
          initialDate = parsed;
        }
      }

      const savedStart = localStorage.getItem(CREATED_TIMESTAMP_KEY);
      if (savedStart) {
        const parsedStart = Number(savedStart);
        if (!isNaN(parsedStart) && parsedStart > 0) {
          startMs = parsedStart;
        }
      } else {
        localStorage.setItem(CREATED_TIMESTAMP_KEY, String(Date.now()));
      }
    } catch {
      // Fallback if localStorage unavailable
    }

    setTargetDate(initialDate);
    setInitialStartMs(startMs);

    // Format for datetime-local input
    const localIso = new Date(
      initialDate.getTime() - initialDate.getTimezoneOffset() * 60000
    )
      .toISOString()
      .slice(0, 16);
    setDatetimeInputValue(localIso);
  }, [getDefaultLaunchDate]);

  // Live countdown state
  const [timeLeft, setTimeLeft] = React.useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPast: false,
    totalMs: 0,
  });

  // Real-time ticking interval
  React.useEffect(() => {
    if (!targetDate) return;

    const calculateTime = () => {
      const now = Date.now();
      const target = targetDate.getTime();
      const diff = target - now;

      if (diff <= 0) {
        setTimeLeft({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isPast: true,
          totalMs: 0,
        });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      setTimeLeft({
        days,
        hours,
        minutes,
        seconds,
        isPast: false,
        totalMs: diff,
      });
    };

    calculateTime();
    const timer = setInterval(calculateTime, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  // Handle manual date/time change from input
  const handleDateChange = (val: string) => {
    setDatetimeInputValue(val);
    const parsed = new Date(val);
    if (!isNaN(parsed.getTime())) {
      setTargetDate(parsed);
      setInitialStartMs(Date.now());
      try {
        localStorage.setItem(STORAGE_KEY, parsed.toISOString());
        localStorage.setItem(CREATED_TIMESTAMP_KEY, String(Date.now()));
      } catch {}
    }
  };

  // Quick Presets
  const applyPreset = (daysFromNow: number, hours = 12) => {
    const d = new Date();
    d.setDate(d.getDate() + daysFromNow);
    d.setHours(hours, 0, 0, 0);

    setTargetDate(d);
    setInitialStartMs(Date.now());
    const localIso = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
    setDatetimeInputValue(localIso);

    try {
      localStorage.setItem(STORAGE_KEY, d.toISOString());
      localStorage.setItem(CREATED_TIMESTAMP_KEY, String(Date.now()));
    } catch {}
  };

  const resetToDefault = () => {
    const d = getDefaultLaunchDate();
    setTargetDate(d);
    setInitialStartMs(Date.now());
    const localIso = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
    setDatetimeInputValue(localIso);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(CREATED_TIMESTAMP_KEY, String(Date.now()));
    } catch {}
  };

  // Calculate percentage of elapsed time
  const progressPercent = React.useMemo(() => {
    if (!targetDate || initialStartMs === 0) return 0;
    const totalDuration = targetDate.getTime() - initialStartMs;
    if (totalDuration <= 0) return 100;
    const remaining = timeLeft.totalMs;
    const elapsed = totalDuration - remaining;
    const pct = Math.min(100, Math.max(0, (elapsed / totalDuration) * 100));
    return Number(pct.toFixed(1));
  }, [targetDate, initialStartMs, timeLeft.totalMs]);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;
    setSubscribed(true);
  };

  if (!mounted) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
          <Clock className="size-4 animate-spin text-primary" />
          Loading launch timeline...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Hero Launch Section with Brand Identity */}
      <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-b from-card via-card/80 to-muted/30 p-6 sm:p-10 shadow-xl shadow-indigo-500/5">
        {/* Ambient background glow matching Karma Rahasya gold & ruby theme */}
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 size-96 rounded-full bg-gradient-to-tr from-[#C22565]/20 via-[#F2E7C9]/15 to-indigo-500/20 blur-3xl" />

        <div className="relative flex flex-col items-center text-center space-y-6 max-w-4xl mx-auto">
          {/* Brand Emblem */}
          <div className="relative group cursor-pointer">
            <div className="absolute -inset-1.5 rounded-full bg-gradient-to-r from-[#C22565] via-amber-300 to-indigo-500 opacity-40 blur-md group-hover:opacity-75 transition duration-500 animate-pulse" />
            <div className="relative flex size-20 sm:size-24 items-center justify-center rounded-full bg-background/90 p-2 border border-border/80 shadow-inner">
              <BrandLogo variant="emblem" width={72} height={72} priority />
            </div>
          </div>

          {/* Brand Name & Headline */}
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#C22565]/30 bg-[#C22565]/10 text-xs font-semibold text-[#C22565] dark:text-rose-400">
              <Flame className="size-3.5 animate-bounce" />
              <span>Official Application Launch Countdown</span>
            </div>

            <div className="flex justify-center pt-1">
              <BrandLogo variant="horizontal" width={320} height={70} priority />
            </div>

            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed pt-1">
              We are preparing to unveil the Next-Generation intelligent platform powered by
              grounded RAG, PostgreSQL pgvector semantic retrieval, and real-time streaming intelligence.
            </p>
          </div>

          {/* Action to Toggle Launch Date Selector */}
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowConfig(!showConfig)}
              className="text-xs h-8 gap-1.5 rounded-full border-border/80 hover:bg-muted"
            >
              <SlidersHorizontal className="size-3.5 text-indigo-500" />
              {showConfig ? "Hide Date Selector" : "Configure Launch Date & Time"}
            </Button>

            {targetDate && (
              <Badge variant="secondary" className="text-[11px] h-7 px-2.5 font-mono">
                Launch: {targetDate.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })} at{" "}
                {targetDate.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
              </Badge>
            )}
          </div>

          {/* Launch Date & Time Selector Drawer */}
          {showConfig && (
            <Card className="w-full max-w-xl text-left bg-background/95 backdrop-blur-md border-border/80 shadow-lg animate-in fade-in slide-in-from-top-4 duration-300">
              <CardHeader className="p-4 pb-2 border-b border-border/40">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Calendar className="size-4 text-indigo-500" />
                    Set Application Launch Date & Time
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={resetToDefault}
                    className="h-7 text-xs text-muted-foreground hover:text-foreground gap-1"
                  >
                    <RotateCcw className="size-3" />
                    Reset
                  </Button>
                </div>
                <CardDescription className="text-xs">
                  Pick any target launch date and time. The countdown updates in real time and persists across page reloads.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-4 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1.5">
                    Select Target Date & Time
                  </label>
                  <Input
                    type="datetime-local"
                    value={datetimeInputValue}
                    onChange={(e) => handleDateChange(e.target.value)}
                    className="text-xs font-mono h-10 cursor-pointer"
                  />
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Configured for your local timezone ({Intl.DateTimeFormat().resolvedOptions().timeZone}).
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Quick Launch Presets
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => applyPreset(3)}
                      className="text-xs h-8"
                    >
                      In 3 Days
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => applyPreset(7)}
                      className="text-xs h-8"
                    >
                      In 7 Days
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => applyPreset(14)}
                      className="text-xs h-8 border-indigo-500/40 text-indigo-600 dark:text-indigo-400"
                    >
                      In 14 Days
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => applyPreset(30)}
                      className="text-xs h-8"
                    >
                      In 30 Days
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Countdown Clock Displays */}
          {timeLeft.isPast ? (
            <div className="p-8 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 space-y-3 animate-in zoom-in-95 duration-500">
              <div className="flex justify-center">
                <div className="size-14 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <Rocket className="size-7 text-emerald-500" />
                </div>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                🎉 The Application Is Officially Live!
              </h2>
              <p className="text-sm max-w-md mx-auto text-emerald-700 dark:text-emerald-300">
                The launch milestone has arrived. Explore the full RAG knowledge base and intelligent chat below.
              </p>
            </div>
          ) : (
            <div className="w-full space-y-5 pt-2">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-3xl mx-auto">
                {/* Days */}
                <div className="relative group rounded-2xl border border-border/80 bg-card p-4 sm:p-6 shadow-md transition-transform duration-300 hover:scale-[1.02]">
                  <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl bg-gradient-to-r from-[#C22565] to-pink-500" />
                  <div className="text-4xl sm:text-6xl font-black font-mono tracking-tight text-foreground tabular-nums">
                    {String(timeLeft.days).padStart(2, "0")}
                  </div>
                  <div className="text-[11px] sm:text-xs font-bold tracking-widest text-muted-foreground uppercase mt-1">
                    Days
                  </div>
                </div>

                {/* Hours */}
                <div className="relative group rounded-2xl border border-border/80 bg-card p-4 sm:p-6 shadow-md transition-transform duration-300 hover:scale-[1.02]">
                  <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl bg-gradient-to-r from-purple-500 to-indigo-500" />
                  <div className="text-4xl sm:text-6xl font-black font-mono tracking-tight text-foreground tabular-nums">
                    {String(timeLeft.hours).padStart(2, "0")}
                  </div>
                  <div className="text-[11px] sm:text-xs font-bold tracking-widest text-muted-foreground uppercase mt-1">
                    Hours
                  </div>
                </div>

                {/* Minutes */}
                <div className="relative group rounded-2xl border border-border/80 bg-card p-4 sm:p-6 shadow-md transition-transform duration-300 hover:scale-[1.02]">
                  <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl bg-gradient-to-r from-indigo-500 to-blue-500" />
                  <div className="text-4xl sm:text-6xl font-black font-mono tracking-tight text-foreground tabular-nums">
                    {String(timeLeft.minutes).padStart(2, "0")}
                  </div>
                  <div className="text-[11px] sm:text-xs font-bold tracking-widest text-muted-foreground uppercase mt-1">
                    Minutes
                  </div>
                </div>

                {/* Seconds */}
                <div className="relative group rounded-2xl border border-border/80 bg-card p-4 sm:p-6 shadow-md transition-transform duration-300 hover:scale-[1.02]">
                  <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl bg-gradient-to-r from-[#F2E7C9] via-amber-400 to-[#C22565]" />
                  <div className="text-4xl sm:text-6xl font-black font-mono tracking-tight text-foreground tabular-nums text-indigo-600 dark:text-indigo-400">
                    {String(timeLeft.seconds).padStart(2, "0")}
                  </div>
                  <div className="text-[11px] sm:text-xs font-bold tracking-widest text-muted-foreground uppercase mt-1">
                    Seconds
                  </div>
                </div>
              </div>

              {/* Launch Readiness Progress Bar */}
              <div className="max-w-xl mx-auto space-y-2 pt-2">
                <div className="flex justify-between items-center text-xs text-muted-foreground font-medium">
                  <span className="flex items-center gap-1.5">
                    <Rocket className="size-3.5 text-indigo-500" />
                    Launch Trajectory
                  </span>
                  <span className="font-mono text-foreground font-semibold">
                    {timeLeft.days}d {timeLeft.hours}h remaining
                  </span>
                </div>
                <Progress value={progressPercent} className="h-2 bg-muted/60" />
              </div>
            </div>
          )}

          {/* Email VIP Waitlist Form */}
          <div className="w-full max-w-md mx-auto pt-4">
            {subscribed ? (
              <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-medium flex items-center justify-center gap-2">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>You're on the priority list! We'll notify you the moment we launch.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="flex gap-2">
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your work email for early access..."
                    required
                    className="text-xs h-10 bg-background/90"
                  />
                  <Button
                    type="submit"
                    className="h-10 text-xs px-4 bg-gradient-to-r from-[#C22565] via-purple-600 to-indigo-600 hover:opacity-90 text-white font-medium shrink-0 shadow-md"
                  >
                    <Bell className="size-3.5 mr-1.5" />
                    Notify Me
                  </Button>
                </div>
                <p className="text-[11px] text-muted-foreground text-center">
                  Join 2,480+ engineers and early adopters. No spam, ever.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Launch Highlights & Feature Capabilities */}
      <div className="space-y-5">
        <div className="text-center space-y-1">
          <h3 className="text-lg font-bold text-foreground">
            What's Coming in the KarmaRahasya Release
          </h3>
          <p className="text-xs text-muted-foreground">
            Key architectural features ready at launch
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-border/60 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="p-5 pb-3">
              <div className="size-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-1">
                <Sparkles className="size-5" />
              </div>
              <CardTitle className="text-sm font-semibold">
                RAG Knowledge Engine
              </CardTitle>
              <CardDescription className="text-xs">
                Retrieval-Augmented Generation grounded in custom documents with transparent citations.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5 pt-0 text-xs text-muted-foreground">
              Segment text with recursive chunking, compute dense vectors, and synthesize verified answers without hallucinations.
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="p-5 pb-3">
              <div className="size-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-1">
                <Zap className="size-5" />
              </div>
              <CardTitle className="text-sm font-semibold">
                PostgreSQL pgvector & HNSW
              </CardTitle>
              <CardDescription className="text-xs">
                Ultra-fast 1536-dimensional similarity searches powered by Drizzle ORM.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5 pt-0 text-xs text-muted-foreground">
              Native pgvector indexing with cosine distance queries (<code className="text-[11px] bg-muted px-1 rounded">&lt;=&gt;</code>) provides sub-millisecond retrieval.
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="p-5 pb-3">
              <div className="size-9 rounded-xl bg-pink-500/10 text-pink-600 dark:text-pink-400 flex items-center justify-center mb-1">
                <ShieldCheck className="size-5" />
              </div>
              <CardTitle className="text-sm font-semibold">
                Next.js 16 & Shadcn UI
              </CardTitle>
              <CardDescription className="text-xs">
                Production-ready App Router, Turbopack, and Tailwind CSS v4 design system.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5 pt-0 text-xs text-muted-foreground">
              Accessible Base UI primitives, responsive dark/light theming, and optimized server component streaming.
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
