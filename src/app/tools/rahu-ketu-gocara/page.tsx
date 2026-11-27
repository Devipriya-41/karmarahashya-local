import type { Metadata } from "next";
import { RahuKetuGocaraPage } from "@/features/gocara/components/rahu-ketu-gocara-page";

export const metadata: Metadata = {
  title: "Rāhu–Ketu Gocara | KarmaRahasya",
  description:
    "Rāhu–Ketu Gocara information by Janma Rāśi, with verified transit data when available.",
};

export default function RahuKetuGocaraRoute() {
  return <RahuKetuGocaraPage />;
}
