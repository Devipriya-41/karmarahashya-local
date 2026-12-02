"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { LotusDivider } from "@/shared/components/lotus-divider";

// Olaichuvadi: a bright golden dried palm leaf. Fibers stay fine and
// irregular (never wood-like grooves), and all text stays selectable HTML.
const SERIF_FONT =
  "Georgia, 'Times New Roman', 'Noto Serif Devanagari', 'Nirmala UI', serif";

const SANSKRIT_FONT =
  "'Noto Serif Devanagari', Georgia, 'Times New Roman', 'Nirmala UI', serif";

const BRIGHT_GOLDEN_PARCHMENT = "#F6D58A";
const WARM_GOLDEN_HIGHLIGHT = "#FFE6A3";
const RICH_ANTIQUE_GOLD = "#E8B957";
const SOFT_AMBER = "#F3C66B";
const DEEP_GOLDEN_EDGE = "#D99A32";
const TERRACOTTA = "#B94A22";
const COPPER_ORANGE = "#C65B24";
const DARK_REDDISH_BROWN = "#783719";
const DARK_BROWN_TEXT = "#4B2415";

const PALM_LEAF_STRIP_CLASS =
  "relative isolate rounded-[10px_18px_12px_16px] px-7 py-5 sm:px-10 sm:py-6";

const PALM_LEAF_STRIP_STYLE = {
  backgroundColor: BRIGHT_GOLDEN_PARCHMENT,
  backgroundImage: [
    // Fine, low-contrast fibers with uneven spacing
    `repeating-linear-gradient(to bottom, ${TERRACOTTA}00 0px, ${TERRACOTTA}00 3px, ${TERRACOTTA}17 4px, ${TERRACOTTA}00 5px, ${TERRACOTTA}00 9px)`,
    `repeating-linear-gradient(to bottom, ${WARM_GOLDEN_HIGHLIGHT}00 0px, ${WARM_GOLDEN_HIGHLIGHT}00 5px, ${WARM_GOLDEN_HIGHLIGHT}2E 6px, ${WARM_GOLDEN_HIGHLIGHT}00 7px, ${WARM_GOLDEN_HIGHLIGHT}00 14px)`,
    // Soft bright highlight through the center
    `radial-gradient(ellipse 58% 76% at 50% 38%, ${WARM_GOLDEN_HIGHLIGHT}D9 0%, ${WARM_GOLDEN_HIGHLIGHT}59 52%, ${WARM_GOLDEN_HIGHLIGHT}00 82%)`,
    // Rich golden middle and deeper antique-gold edges
    `radial-gradient(ellipse 58% 92% at 50% 40%, ${BRIGHT_GOLDEN_PARCHMENT}F2 0%, ${SOFT_AMBER}D9 46%, ${RICH_ANTIQUE_GOLD}C4 74%, ${DEEP_GOLDEN_EDGE}D9 100%)`,
    // Subtle aged tonal variation
    `radial-gradient(ellipse at 78% 74%, ${COPPER_ORANGE}14 0%, ${COPPER_ORANGE}00 52%)`,
    `linear-gradient(to bottom, ${WARM_GOLDEN_HIGHLIGHT}2E 0%, ${WARM_GOLDEN_HIGHLIGHT}00 24%, ${COPPER_ORANGE}0A 72%, ${COPPER_ORANGE}14 100%)`,
    // Gently worn edges
    `linear-gradient(to right, ${DEEP_GOLDEN_EDGE}1F 0%, ${DEEP_GOLDEN_EDGE}00 7%, ${DEEP_GOLDEN_EDGE}00 93%, ${DEEP_GOLDEN_EDGE}1F 100%)`,
  ].join(", "),
  boxShadow: `0 1px 3px ${DARK_REDDISH_BROWN}29`,
} as const;

const INSCRIBED_TEXT_STYLE = {
  textShadow: `0 1px 0 ${WARM_GOLDEN_HIGHLIGHT}8C, 0 -1px 0 ${DARK_REDDISH_BROWN}1F`,
} as const;

const PALM_ROPE_STYLE = {
  backgroundImage: [
    `repeating-linear-gradient(105deg, ${DARK_REDDISH_BROWN}29 0px, ${DARK_REDDISH_BROWN}29 1px, transparent 1px, transparent 4px)`,
    `linear-gradient(to bottom, ${RICH_ANTIQUE_GOLD} 0%, ${COPPER_ORANGE} 42%, ${TERRACOTTA} 68%, ${RICH_ANTIQUE_GOLD} 100%)`,
  ].join(", "),
  boxShadow: `0 1px 1px ${DARK_REDDISH_BROWN}47`,
} as const;

export interface OlaichuvadiShlokaData {
  sanskrit: ReadonlyArray<string>;
  transliteration?: ReadonlyArray<string>;
  translation?: string;
}

interface OlaichuvadiShlokaProps extends OlaichuvadiShlokaData {
  heading?: string;
  translationLabel?: string;
  sanskritOnly?: boolean;
  animateEntrance?: boolean;
}

export function OlaichuvadiShloka({
  heading,
  sanskrit,
  transliteration,
  translation,
  translationLabel = "Translation:",
  sanskritOnly = false,
  animateEntrance = false,
}: OlaichuvadiShlokaProps) {
  const manuscriptRef = useRef<HTMLDivElement>(null);
  const [animationReady, setAnimationReady] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [textRevealed, setTextRevealed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useLayoutEffect(() => {
    if (!animateEntrance) return;

    const manuscript = manuscriptRef.current;
    if (!manuscript) return;

    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    let observer: IntersectionObserver | null = null;

    const revealImmediately = () => {
      observer?.disconnect();
      setReducedMotion(true);
      setAnimationReady(true);
      setHasEntered(true);
      setTextRevealed(true);
    };

    const handleMotionPreferenceChange = (event: MediaQueryListEvent) => {
      if (event.matches) revealImmediately();
    };

    motionPreference.addEventListener("change", handleMotionPreferenceChange);

    if (motionPreference.matches || !("IntersectionObserver" in window)) {
      revealImmediately();
    } else {
      setAnimationReady(true);
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setHasEntered(true);
            observer?.disconnect();
          }
        },
        { threshold: 0.15 }
      );
      observer.observe(manuscript);
    }

    return () => {
      observer?.disconnect();
      motionPreference.removeEventListener(
        "change",
        handleMotionPreferenceChange
      );
    };
  }, [animateEntrance]);

  const getRevealStyle = (index: number) => {
    if (!animateEntrance) return {};

    return {
      opacity: animationReady && !textRevealed && !reducedMotion ? 0 : 1,
      transitionProperty: "opacity",
      transitionDuration: reducedMotion ? "0ms" : "800ms",
      transitionTimingFunction: "ease",
      transitionDelay:
        textRevealed && !reducedMotion ? `${index * 140}ms` : "0ms",
    };
  };

  const headingOffset = heading ? 1 : 0;
  const transliterationOffset = headingOffset + sanskrit.length;
  const translationOffset =
    transliterationOffset + (transliteration?.length ?? 0);

  const manuscript = (
    <div
      className={PALM_LEAF_STRIP_CLASS}
      style={{
        ...PALM_LEAF_STRIP_STYLE,
        fontFamily: SERIF_FONT,
        ...(animateEntrance
          ? {
              transform:
                animationReady && !hasEntered && !reducedMotion
                  ? "translateX(calc(-100vw - 100%))"
                  : "translateX(0)",
              transition:
                reducedMotion || (animationReady && !hasEntered)
                  ? "none"
                  : "transform 1400ms cubic-bezier(0.22, 1, 0.36, 1)",
              willChange:
                animationReady && !hasEntered && !reducedMotion
                  ? "transform"
                  : "auto",
            }
          : {}),
      }}
      onTransitionEnd={(event) => {
        if (
          animateEntrance &&
          hasEntered &&
          event.propertyName === "transform"
        ) {
          setTextRevealed(true);
        }
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 top-3 z-0"
      >
        <span
          className="absolute inset-x-0 top-[5px] h-[3px] rounded-full"
          style={PALM_ROPE_STYLE}
        />
        <span className="absolute left-0 top-0 size-3 rounded-full bg-[#B94A22]/35">
          <span className="absolute inset-[2px] rounded-full bg-[#C65B24] shadow-[inset_0_1px_2px_rgba(120,55,25,0.4)]" />
          <span className="absolute left-[1px] right-[1px] top-[5px] h-[2px] rounded-full bg-[#C65B24]" />
          <span className="absolute left-[3px] top-[3px] size-[3px] rounded-full bg-[#FFE6A3]/65" />
        </span>
        <span className="absolute right-0 top-0 size-3 rounded-full bg-[#B94A22]/35">
          <span className="absolute inset-[2px] rounded-full bg-[#C65B24] shadow-[inset_0_1px_2px_rgba(120,55,25,0.4)]" />
          <span className="absolute left-[1px] right-[1px] top-[5px] h-[2px] rounded-full bg-[#C65B24]" />
          <span className="absolute left-[3px] top-[3px] size-[3px] rounded-full bg-[#FFE6A3]/65" />
        </span>
      </div>
      <div className="relative z-10">
        {heading ? (
          <h4
            className="mb-2 text-center text-[13px] font-semibold tracking-[0.08em]"
            style={{
              ...INSCRIBED_TEXT_STYLE,
              color: DARK_BROWN_TEXT,
              ...getRevealStyle(0),
            }}
          >
            {heading}
          </h4>
        ) : null}
        {sanskrit.map((line, index) => (
          <p
            key={line}
            style={{
              ...INSCRIBED_TEXT_STYLE,
              color: DARK_BROWN_TEXT,
              fontFamily: SANSKRIT_FONT,
              ...getRevealStyle(headingOffset + index),
            }}
            className="text-center text-[15px] font-bold leading-7 tracking-[0.005em]"
          >
            {line}
          </p>
        ))}
        {!sanskritOnly && transliteration?.length ? (
          <div
            className="mt-3 text-center text-[14px] leading-6"
            style={{ color: DARK_BROWN_TEXT, fontFamily: SERIF_FONT }}
          >
            {transliteration.map((line, index) => (
              <p
                key={line}
                style={getRevealStyle(transliterationOffset + index)}
              >
                {line}
              </p>
            ))}
          </div>
        ) : null}
        {!sanskritOnly && translation ? (
          <>
            <LotusDivider variant="manuscript" />
            <div className="border-l border-[#B94A22]/50 pl-4">
              <p
                className="text-[13px] leading-7"
                style={{
                  color: DARK_BROWN_TEXT,
                  ...getRevealStyle(translationOffset),
                }}
              >
                <span className="font-semibold">{translationLabel}</span>{" "}
                {translation}
              </p>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );

  if (!animateEntrance) return manuscript;

  return (
    <div ref={manuscriptRef} style={{ overflowX: "clip" }}>
      {manuscript}
    </div>
  );
}
