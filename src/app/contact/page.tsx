import type { Metadata } from "next";
import { ContactPage } from "@/features/contact/components/contact-page";

export const metadata: Metadata = {
  title: "Contact Us | KarmaRahasya",
  description:
    "Contact Kanchana Pitham for astrological consultations, administrative support, and technical assistance.",
};

export default function Page() {
  return <ContactPage />;
}
