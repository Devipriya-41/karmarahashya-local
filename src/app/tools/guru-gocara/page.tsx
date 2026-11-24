import type { Metadata } from "next";
import { GuruPeyarchiPage } from "@/features/gocara/components/guru-peyarchi-page";

export const metadata: Metadata = {
  title: "Guru Peyarchi 2026–27 | KarmaRahasya",
  description:
    "Guru Peyarchi (Guru Gocara, Guru’s transit) and the Guru transit events for 2026–27.",
};

export default function GuruGocaraPage() {
  return <GuruPeyarchiPage />;
}
