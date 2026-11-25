"use client";

import * as React from "react";
import { useNavigationLoadingContext } from "@/shared/providers/navigation-loading-context";

const OM_FONT_STACK =
  "'Nirmala UI', 'Noto Serif Devanagari', 'Mangal', Georgia, serif";

export function NavigationLoadingScreen({
  takeover = false,
}: {
  takeover?: boolean;
}) {
  const { setSuspenseLoading } = useNavigationLoadingContext();

  React.useEffect(() => {
    if (!takeover) return;
    setSuspenseLoading(true);
    return () => setSuspenseLoading(false);
  }, [setSuspenseLoading, takeover]);

  return (
    <div
      role="status"
      aria-label="Loading"
      data-testid="navigation-loading-screen"
      className="fixed inset-0 z-[9999] flex h-dvh w-screen items-center justify-center bg-[#FFFFFF]"
    >
      <span
        aria-hidden="true"
        className="select-none text-[clamp(5.5rem,14vw,10rem)] leading-none text-[#D9A94F]"
        style={{ fontFamily: OM_FONT_STACK }}
      >
        ॐ
      </span>
    </div>
  );
}
