import type { Metadata } from "next";
import { PrivacyPolicyPage } from "@/features/privacy/components/privacy-policy-page";

export const metadata: Metadata = {
  title: "Privacy Policy | KarmaRahasya",
  description:
    "Learn how KarmaRahasya collects, uses, and protects your information.",
};

export default function Page() {
  return <PrivacyPolicyPage />;
}
