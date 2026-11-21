"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { QAPipelineResult } from "@/lib/astrology/types";
import { CheckCircle2, XCircle, ShieldCheck, Award, Layers } from "lucide-react";

interface QAPipelineCardProps {
  qaResult: QAPipelineResult;
}

export function QAPipelineCard({ qaResult }: QAPipelineCardProps) {
  const phase1Checks = qaResult.checks.filter((c) => c.phase === 1);
  const phase2Checks = qaResult.checks.filter((c) => c.phase === 2);

  return (
    <Card className="border-border/60 bg-card/60 backdrop-blur-md shadow-lg">
      <CardHeader className="border-b border-border/40 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-5 text-emerald-500" />
              <CardTitle className="text-base font-serif">
                Module VII: 31-Point Dual-Checkbox Quality Pipeline
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              Automated structural and predictive derivation verification gates before prediction delivery
            </CardDescription>
          </div>

          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className={`px-3 py-1 font-mono text-xs flex items-center gap-1.5 ${
                qaResult.allPassed
                  ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
                  : "bg-amber-500/10 text-amber-500 border-amber-500/30"
              }`}
            >
              <Award className="size-3.5" />
              <span>Pipeline Score: {qaResult.score}%</span>
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-5 space-y-6">
        {/* Phase 1: Structural & Diagnostic Gate */}
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-1.5 border-b border-border/30">
            <div className="flex items-center gap-2">
              <Layers className="size-4 text-indigo-400" />
              <h4 className="text-xs font-semibold tracking-wider uppercase text-foreground">
                Phase 1: Structural & Diagnostic Gate (17 Checks)
              </h4>
            </div>
            <span className="text-[11px] font-mono text-muted-foreground">
              {phase1Checks.filter((c) => c.passed).length} / {phase1Checks.length} Passed
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {phase1Checks.map((item) => (
              <div
                key={item.id}
                className="p-2.5 rounded-lg border border-border/40 bg-muted/20 flex items-start gap-2.5 text-xs hover:bg-muted/40 transition-colors"
              >
                {item.passed ? (
                  <CheckCircle2 className="size-4 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="size-4 text-rose-500 shrink-0 mt-0.5" />
                )}
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 font-medium text-foreground">
                    <span className="font-mono text-muted-foreground">☑ {item.id}</span>
                    <span>{item.title}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">{item.description}</p>
                  {item.details && (
                    <p className="text-[10px] text-muted-foreground/80 font-mono italic">
                      Proof: {item.details}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Phase 2: Predictive Derivation Gate */}
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-1.5 border-b border-border/30">
            <div className="flex items-center gap-2">
              <Layers className="size-4 text-purple-400" />
              <h4 className="text-xs font-semibold tracking-wider uppercase text-foreground">
                Phase 2: Predictive Derivation Gate (14 Checks)
              </h4>
            </div>
            <span className="text-[11px] font-mono text-muted-foreground">
              {phase2Checks.filter((c) => c.passed).length} / {phase2Checks.length} Passed
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {phase2Checks.map((item) => (
              <div
                key={item.id}
                className="p-2.5 rounded-lg border border-border/40 bg-muted/20 flex items-start gap-2.5 text-xs hover:bg-muted/40 transition-colors"
              >
                {item.passed ? (
                  <CheckCircle2 className="size-4 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="size-4 text-rose-500 shrink-0 mt-0.5" />
                )}
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 font-medium text-foreground">
                    <span className="font-mono text-muted-foreground">☑ {item.id}</span>
                    <span>{item.title}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">{item.description}</p>
                  {item.details && (
                    <p className="text-[10px] text-muted-foreground/80 font-mono italic">
                      Proof: {item.details}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
