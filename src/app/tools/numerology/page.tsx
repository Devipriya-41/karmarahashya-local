import type { Metadata } from "next";
import { NumerologyCalculatorPage } from "@/features/numerology/components/numerology-calculator-page";

export const metadata: Metadata = {
  title: "Numerology Calculator — Aṅka Vidyā | KarmaRahasya",
  description:
    "A complete numerology reading from your date of birth and, optionally, your name.",
};

export default function NumerologyRoute() {
  return <NumerologyCalculatorPage />;
}
