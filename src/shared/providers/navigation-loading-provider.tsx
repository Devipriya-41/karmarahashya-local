"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { NavigationLoadingScreen } from "@/shared/components/navigation-loading-screen";
import {
  NavigationLoadingContext,
  useNavigationLoadingContext,
} from "@/shared/providers/navigation-loading-context";

const MIN_VISIBLE_MS = 280;
const INITIAL_OM_VISIBLE_MS = 3000;
const SAFETY_TIMEOUT_MS = 8000;
const REVEAL_MS = 900;

function getInitialVisibleAt() {
  if (typeof performance === "undefined") return 0;
  const paintEntries = performance.getEntriesByType?.("paint") ?? [];
  const firstContentfulPaint = paintEntries.find(
    (entry) => entry.name === "first-contentful-paint"
  );
  return firstContentfulPaint?.startTime || performance.now();
}

export function NavigationLoadingProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isNavigating, setIsNavigating] = React.useState(false);
  const [suspenseLoading, setSuspenseLoading] = React.useState(false);
  const [initialLoading, setInitialLoading] = React.useState(true);
  const [revealing, setRevealing] = React.useState(false);
  const lastPathname = React.useRef(pathname);
  const startedAt = React.useRef(0);
  const safetyTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const revealTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialRevealStarted = React.useRef(false);
  const initialVisibleAt = React.useRef(0);

  const clearTimers = React.useCallback(() => {
    if (safetyTimer.current) clearTimeout(safetyTimer.current);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    safetyTimer.current = null;
    hideTimer.current = null;
  }, []);

  const finishInitialLoad = React.useCallback(() => {
    if (initialRevealStarted.current) return;
    initialRevealStarted.current = true;

    setInitialLoading(false);
    setRevealing(true);

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    revealTimer.current = setTimeout(
      () => setRevealing(false),
      reducedMotion ? 0 : REVEAL_MS
    );
  }, []);

  React.useEffect(() => {
    let firstFrame = 0;
    let secondFrame = 0;
    let minVisibleTimer: ReturnType<typeof setTimeout> | null = null;
    let ready = false;
    let minVisibleElapsed = false;

    const startReveal = () => {
      if (initialRevealStarted.current || !ready || !minVisibleElapsed) return;
      firstFrame = window.requestAnimationFrame(() => {
        secondFrame = window.requestAnimationFrame(finishInitialLoad);
      });
    };

    const handleReady = () => {
      ready = true;
      startReveal();
    };

    if (!initialVisibleAt.current) {
      initialVisibleAt.current = getInitialVisibleAt();
    }
    const remaining = Math.max(
      0,
      INITIAL_OM_VISIBLE_MS - (performance.now() - initialVisibleAt.current)
    );
    minVisibleTimer = setTimeout(() => {
      minVisibleElapsed = true;
      startReveal();
    }, remaining);

    if (document.readyState === "complete") {
      handleReady();
    } else {
      window.addEventListener("load", handleReady, { once: true });
    }

    return () => {
      window.removeEventListener("load", handleReady);
      if (minVisibleTimer) clearTimeout(minVisibleTimer);
      if (firstFrame) window.cancelAnimationFrame(firstFrame);
      if (secondFrame) window.cancelAnimationFrame(secondFrame);
      if (revealTimer.current) clearTimeout(revealTimer.current);
    };
  }, [finishInitialLoad]);

  const show = React.useCallback(() => {
    clearTimers();
    startedAt.current = Date.now();
    setSuspenseLoading(false);
    setIsNavigating(true);
    safetyTimer.current = setTimeout(
      () => setIsNavigating(false),
      SAFETY_TIMEOUT_MS
    );
  }, [clearTimers]);

  const hide = React.useCallback(() => {
    clearTimers();
    const remaining = Math.max(
      0,
      MIN_VISIBLE_MS - (Date.now() - startedAt.current)
    );
    hideTimer.current = setTimeout(() => setIsNavigating(false), remaining);
  }, [clearTimers]);

  React.useEffect(() => {
    if (pathname === lastPathname.current) return;
    lastPathname.current = pathname;
    hide();
  }, [pathname, hide]);

  React.useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a");
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;

      show();
    };

    const handlePopState = () => show();

    document.addEventListener("click", handleClick, true);
    window.addEventListener("popstate", handlePopState);

    return () => {
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener("popstate", handlePopState);
      clearTimers();
    };
  }, [clearTimers, show]);

  const visible =
    initialLoading || revealing || (isNavigating && !suspenseLoading);

  const contextValue = React.useMemo(
    () => ({ setSuspenseLoading, visible, revealing }),
    [setSuspenseLoading, visible, revealing]
  );

  return (
    <NavigationLoadingContext.Provider value={contextValue}>
      {children}
    </NavigationLoadingContext.Provider>
  );
}

export function NavigationLoadingOverlay() {
  const { visible, revealing } = useNavigationLoadingContext();
  if (!visible) return null;
  return <NavigationLoadingScreen revealing={revealing} />;
}
