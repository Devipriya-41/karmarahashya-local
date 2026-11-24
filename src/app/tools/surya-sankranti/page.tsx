import type { Metadata } from "next";
import { GocaraToolPage } from "@/features/gocara/components/gocara-tool-page";

export const metadata: Metadata = {
  title: "Sūrya Saṅkrānti (Sun Transit) | KarmaRahasya",
  description: "The Sun’s entry into each sign",
};

export default function SuryaSankrantiPage() {
  return (
    <GocaraToolPage
      title="Sūrya Saṅkrānti (Sun Transit)"
      description="The Sun’s entry into each sign"
    />
  );
}
