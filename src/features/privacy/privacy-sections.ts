import {
  LEGAL_CONTACT_EMAIL,
  LEGAL_WEBSITE_LABEL,
  LEGAL_WEBSITE_URL,
} from "@/features/legal/legal-constants";

export interface PrivacySection {
  id: string;
  number: string;
  title: string;
  heading: string;
}

export const PRIVACY_SECTIONS: ReadonlyArray<PrivacySection> = [
  {
    id: "information-we-collect",
    number: "1",
    title: "Information We Collect",
    heading: "INFORMATION WE COLLECT",
  },
  {
    id: "how-we-use-your-information",
    number: "2",
    title: "How We Use Your Information",
    heading: "HOW WE USE YOUR INFORMATION",
  },
  {
    id: "payment-financial-security-razorpay",
    number: "3",
    title: "Payment & Financial Security (Razorpay)",
    heading: "PAYMENT & FINANCIAL SECURITY (RAZORPAY)",
  },
  {
    id: "analytics-cookies-google",
    number: "4",
    title: "Analytics & Cookies (Google)",
    heading: "ANALYTICS & COOKIES (GOOGLE)",
  },
  {
    id: "data-protection-security",
    number: "5",
    title: "Data Protection & Security",
    heading: "DATA PROTECTION & SECURITY",
  },
  {
    id: "grievance-redressal-contact",
    number: "6",
    title: "Grievance Redressal & Contact",
    heading: "GRIEVANCE REDRESSAL & CONTACT",
  },
];

export const PRIVACY_CONTACT_EMAIL = LEGAL_CONTACT_EMAIL;
export const PRIVACY_WEBSITE_LABEL = LEGAL_WEBSITE_LABEL;
export const PRIVACY_WEBSITE_URL = LEGAL_WEBSITE_URL;
