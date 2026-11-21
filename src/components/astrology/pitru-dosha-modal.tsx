"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertCircle, Flame, ShieldAlert, BookOpen } from "lucide-react";
import { GURUJI_PITRU_DOSHA_MESSAGE } from "@/lib/astrology/diagnostics";

interface PitruDoshaModalProps {
  isOpen: boolean;
  onClose: () => void;
  seekerName: string;
}

export function PitruDoshaModal({
  isOpen,
  onClose,
  seekerName,
}: PitruDoshaModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-amber-950/95 border-amber-500/50 text-amber-50 p-6 shadow-2xl backdrop-blur-xl">
        <DialogHeader className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <ShieldAlert className="size-6 text-amber-400" />
            </div>
            <div>
              <DialogTitle className="text-xl font-serif tracking-wide text-amber-200">
                ॥ पितृ दोष मार्गदर्शनम् ॥
              </DialogTitle>
              <DialogDescription className="text-amber-300/80 text-xs mt-0.5">
                Canonical Gateway Protocol • Praśna Mārga & BPHS Rule 8
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 my-2 text-sm leading-relaxed text-amber-100/95 border-y border-amber-500/20 py-4 font-serif">
          <div className="p-3 rounded-lg bg-amber-900/40 border border-amber-500/20 text-xs font-mono text-amber-300 flex items-center gap-2">
            <Flame className="size-4 shrink-0 text-amber-400 animate-pulse" />
            <span>
              <strong>Hard Business Rule:</strong> Ancestral foundation required before horoscope prediction.
            </span>
          </div>

          <p className="whitespace-pre-line bg-black/30 p-4 rounded-xl border border-amber-500/30 shadow-inner italic">
            {GURUJI_PITRU_DOSHA_MESSAGE}
          </p>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="text-[11px] text-amber-300/70 font-mono flex items-center gap-1.5">
            <BookOpen className="size-3.5" />
            <span>Gender Gateway: Male Seekers Linage Protocol Enforced</span>
          </div>
          <Button
            onClick={onClose}
            className="w-full sm:w-auto bg-amber-600 hover:bg-amber-500 text-white font-medium border border-amber-400/40"
          >
            I Understand & Reverence Guruji&apos;s Guidance
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
