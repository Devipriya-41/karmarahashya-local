import type { Metadata } from "next";
import { BlogPage } from "@/features/blog/components/blog-page";

export const metadata: Metadata = {
  title: "Blog | KarmaRahasya",
  description:
    "Articles on Vedic astrology, nakshatras, and traditional Jyotisha wisdom from KarmaRahasya.",
};

export default function Page() {
  return <BlogPage />;
}
