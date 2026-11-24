import type { Metadata } from "next";
import { GocaraToolPage } from "@/features/gocara/components/gocara-tool-page";

export const metadata: Metadata = {
  title: "Rāhu–Ketu Gocara (Rāhu–Ketu Transit) | KarmaRahasya",
  description: "The nodes’ transit through the signs",
};

export default function RahuKetuGocaraPage() {
  return (
    <GocaraToolPage
      title="Rāhu–Ketu Gocara (Rāhu–Ketu Transit)"
      description="The nodes’ transit through the signs"
    />
  );
}
