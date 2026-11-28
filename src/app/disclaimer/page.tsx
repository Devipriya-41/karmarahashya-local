import type { Metadata } from "next";
import { DisclaimerPage } from "@/features/disclaimer/components/disclaimer-page";

export const metadata: Metadata = {
  title: "Astrological Disclaimer | KarmaRahasya",
  description:
    "Traditional-guidance disclaimer for KarmaRahasya astrological tools, readings, and consultations.",
};

export default function Page() {
  return <DisclaimerPage />;
}
