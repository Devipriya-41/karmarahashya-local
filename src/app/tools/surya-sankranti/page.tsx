import type { Metadata } from "next";
import { SuryaSankrantiPage } from "@/features/gocara/components/surya-sankranti-page";

export const metadata: Metadata = {
  title: "Surya Sankranti | KarmaRahasya",
  description:
    "Surya Sankranti, upcoming solar ingresses, and Surya Gocara readings by Janma Rāśi.",
};

export default function SuryaSankrantiRoute() {
  return <SuryaSankrantiPage />;
}
