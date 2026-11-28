import type { Metadata } from "next";
import { GrahaPositionsPage } from "@/features/birth-chart/components/graha-positions-page";

export const metadata: Metadata = {
  title: "Graha Positions (Rāśi Cakra) | KarmaRahasya",
  description:
    "View an illustrative sample of graha positions in South and North Indian rāśi chart styles.",
};

export default function GrahaPositionsRoute() {
  return <GrahaPositionsPage />;
}
