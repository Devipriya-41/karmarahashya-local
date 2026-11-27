"use client";

import { LegalPageNav } from "@/features/legal/components/legal-page-nav";
import { PRIVACY_SECTIONS } from "@/features/privacy/privacy-sections";

export function PrivacyPolicyNav() {
  return <LegalPageNav sections={PRIVACY_SECTIONS} />;
}
