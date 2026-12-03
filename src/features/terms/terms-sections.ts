import type { LegalSection } from "@/features/legal/legal-sections";

export interface TermsSection extends LegalSection {
  heading: string;
}

export const TERMS_SECTIONS: ReadonlyArray<TermsSection> = [
  {
    id: "purpose-and-nature-of-astrological-services",
    number: "1",
    title: "Purpose and Nature of Astrological Services",
    heading: "PURPOSE AND NATURE OF ASTROLOGICAL SERVICES",
  },
  {
    id: "user-provided-information-and-accuracy",
    number: "2",
    title: "User Provided Information and Accuracy",
    heading: "USER PROVIDED INFORMATION AND ACCURACY",
  },
  {
    id: "data-collection-and-privacy",
    number: "3",
    title: "Data Collection and Privacy",
    heading: "DATA COLLECTION AND PRIVACY",
  },
  {
    id: "intellectual-property-and-content-usage",
    number: "4",
    title: "Intellectual Property and Content Usage",
    heading: "INTELLECTUAL PROPERTY AND CONTENT USAGE",
  },
  {
    id: "limitation-of-liability",
    number: "5",
    title: "Limitation of Liability",
    heading: "LIMITATION OF LIABILITY",
  },
  {
    id: "governing-law-and-dispute-resolution",
    number: "6",
    title: "Governing Law and Dispute Resolution",
    heading: "GOVERNING LAW AND DISPUTE RESOLUTION",
  },
  {
    id: "contact-information",
    number: "7",
    title: "Contact Information",
    heading: "CONTACT INFORMATION",
  },
];
