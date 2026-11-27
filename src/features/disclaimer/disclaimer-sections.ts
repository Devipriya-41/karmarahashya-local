import type { LegalSection } from "@/features/legal/legal-sections";

export interface DisclaimerSection extends LegalSection {
  heading: string;
}

export const DISCLAIMER_SECTIONS: ReadonlyArray<DisclaimerSection> = [
  {
    id: "spiritual-and-traditional-guidance",
    number: "1",
    title: "Spiritual & Traditional Guidance",
    heading: "SPIRITUAL & TRADITIONAL GUIDANCE",
  },
  {
    id: "no-substitute-for-professional-advice",
    number: "2",
    title: "No Substitute for Professional Advice",
    heading: "NO SUBSTITUTE FOR PROFESSIONAL ADVICE",
  },
  {
    id: "remedies-prayaschitta",
    number: "3",
    title: "Remedies (Prayaschitta)",
    heading: "REMEDIES (PRAYASCHITTA)",
  },
  {
    id: "user-discretion",
    number: "4",
    title: "User Discretion",
    heading: "USER DISCRETION",
  },
];
