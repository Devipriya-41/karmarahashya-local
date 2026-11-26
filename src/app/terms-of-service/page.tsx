import type { Metadata } from "next";
import { TermsOfServicePage } from "@/features/terms/components/terms-of-service-page";

export const metadata: Metadata = {
  title: "Terms of Service | KarmaRahasya",
  description:
    "Terms governing the use of KarmaRahasya astrological tools, content, and consultation services.",
};

export default function Page() {
  return <TermsOfServicePage />;
}
