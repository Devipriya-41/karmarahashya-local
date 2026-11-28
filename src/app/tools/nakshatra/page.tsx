import type { Metadata } from "next";
import { NakshatraFinderPage } from "@/features/birth-chart/components/nakshatra-finder-page";

export const metadata: Metadata = {
  title: "Nakṣatra Finder | KarmaRahasya",
  description:
    "Enter birth details to find a Janma Nakṣatra when the calculation service is available.",
};

export default function NakshatraFinderRoute() {
  return <NakshatraFinderPage />;
}
