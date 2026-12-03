import type { Metadata } from "next";
import { PrasnaPage } from "@/features/prasna/prasna-page";

export const metadata: Metadata = {
  title: "Praśna Jyotiṣa — Two-Question Consultation | Karmarahasya",
  description:
    "Consult the classical Jyotiṣa canon on your two most pressing life questions. Answers drawn from BPHS, Bṛhat Jātaka, Phaladīpikā, Praśna Mārga, and Jyothisha Brahmarahasyam via sacred Vedha rule.",
};

export default function Page() {
  return <PrasnaPage />;
}
