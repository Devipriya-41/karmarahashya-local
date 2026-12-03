"use client";

import * as React from "react";

const OM_FONT_STACK =
  "'Nirmala UI', 'Noto Serif Devanagari', 'Mangal', Georgia, serif";

// Critical styles travel with the preloader so the Om is styled on the very
// first paint, before the global stylesheet or hydration is available.
const PRELOADER_CSS = `
[data-testid="navigation-loading-screen"] {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100vw;
  height: 100dvh;
  overflow: hidden;
}
[data-phase="revealing"][data-testid="navigation-loading-screen"] {
  pointer-events: none;
}
.karmarahasya-preloader-panel {
  position: absolute;
  left: 0;
  right: 0;
  width: 100%;
  height: 50%;
  background: #FFFFFF;
  will-change: transform;
}
.karmarahasya-preloader-panel--top { top: 0; }
.karmarahasya-preloader-panel--bottom { bottom: 0; }
.karmarahasya-preloader-split-line {
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  z-index: 2;
  height: 3px;
  background: #D9A94F;
  box-shadow: 0 0 4px rgba(180, 130, 35, 0.45);
  opacity: 0;
  pointer-events: none;
  transform: translateY(-50%);
}
[data-phase="revealing"] .karmarahasya-preloader-split-line {
  opacity: 1;
  animation: karmarahasya-preloader-follow-top 900ms cubic-bezier(0.76, 0, 0.24, 1) forwards;
}
.karmarahasya-preloader-om {
  position: relative;
  z-index: 1;
  color: #D9A94F;
  font-family: ${OM_FONT_STACK};
  font-size: clamp(5.5rem, 14vw, 10rem);
  line-height: 1;
  user-select: none;
}
@keyframes karmarahasya-preloader-open-top {
  from { transform: translateY(0); }
  to { transform: translateY(-100%); }
}
@keyframes karmarahasya-preloader-open-bottom {
  from { transform: translateY(0); }
  to { transform: translateY(100%); }
}
@keyframes karmarahasya-preloader-follow-top {
  from { transform: translateY(-50%); }
  to { transform: translateY(calc(-50% - 50dvh)); }
}
@keyframes karmarahasya-preloader-om-depart {
  from { opacity: 1; transform: scale(1); }
  to { opacity: 0; transform: scale(0.94); }
}
[data-phase="revealing"] .karmarahasya-preloader-panel--top {
  animation: karmarahasya-preloader-open-top 900ms cubic-bezier(0.76, 0, 0.24, 1) forwards;
}
[data-phase="revealing"] .karmarahasya-preloader-panel--bottom {
  animation: karmarahasya-preloader-open-bottom 900ms cubic-bezier(0.76, 0, 0.24, 1) forwards;
}
[data-phase="revealing"] .karmarahasya-preloader-om {
  animation: karmarahasya-preloader-om-depart 320ms ease-out forwards;
}
@media (prefers-reduced-motion: reduce) {
  [data-phase="revealing"] .karmarahasya-preloader-panel { display: none; }
  [data-phase="revealing"] .karmarahasya-preloader-split-line { display: none; }
  [data-phase="revealing"] .karmarahasya-preloader-om { opacity: 0; animation: none; }
}
`;

export function NavigationLoadingScreen({
  revealing = false,
}: {
  revealing?: boolean;
}) {
  return (
    <div
      role="status"
      aria-label="Loading"
      aria-busy={!revealing}
      data-testid="navigation-loading-screen"
      data-phase={revealing ? "revealing" : "loading"}
      className={`fixed inset-0 z-[9999] flex h-dvh w-screen items-center justify-center overflow-hidden ${
        revealing ? "pointer-events-none" : ""
      }`}
    >
      <style>{PRELOADER_CSS}</style>
      <div
        aria-hidden="true"
        className="karmarahasya-preloader-panel karmarahasya-preloader-panel--top absolute inset-x-0 top-0 h-1/2 bg-[#FFFFFF]"
      />
      <div
        aria-hidden="true"
        className="karmarahasya-preloader-panel karmarahasya-preloader-panel--bottom absolute inset-x-0 bottom-0 h-1/2 bg-[#FFFFFF]"
      />
      <span
        aria-hidden="true"
        className="karmarahasya-preloader-om select-none text-[clamp(5.5rem,14vw,10rem)] leading-none text-[#D9A94F]"
        style={{ fontFamily: OM_FONT_STACK }}
      >
        ॐ
      </span>
      <div
        aria-hidden="true"
        className="karmarahasya-preloader-split-line"
      />
    </div>
  );
}
