"use client";

import * as React from "react";
import Image from "next/image";

interface BrandLogoProps {
  variant?: "horizontal" | "stacked" | "emblem";
  className?: string;
  width?: number;
  height?: number;
  priority?: boolean;
}

export function BrandLogo({
  variant = "horizontal",
  className = "",
  width,
  height,
  priority = false,
}: BrandLogoProps) {
  const getDims = () => {
    switch (variant) {
      case "emblem":
        return {
          w: width || 48,
          h: height || 48,
          dark: "/logo/emblem-dark.svg",
          light: "/logo/emblem-light.svg",
        };
      case "stacked":
        return {
          w: width || 180,
          h: height || 120,
          dark: "/logo/logo-stacked-dark.svg",
          light: "/logo/logo-stacked-light.svg",
        };
      case "horizontal":
      default:
        return {
          w: width || 220,
          h: height || 54,
          dark: "/logo/logo-horizontal-dark.svg",
          light: "/logo/logo-horizontal-light.svg",
        };
    }
  };

  const { w, h, dark, light } = getDims();

  return (
    <div className={`relative inline-flex items-center shrink-0 ${className}`}>
      {/* Dark Theme Logo */}
      <img
        src={dark}
        alt="Karma Rahasya Logo"
        width={w}
        height={h}
        className="hidden dark:block object-contain"
        style={{ width: width ? `${width}px` : "auto", height: height ? `${height}px` : "auto" }}
      />
      {/* Light Theme Logo */}
      <img
        src={light}
        alt="Karma Rahasya Logo"
        width={w}
        height={h}
        className="block dark:hidden object-contain"
        style={{ width: width ? `${width}px` : "auto", height: height ? `${height}px` : "auto" }}
      />
    </div>
  );
}
