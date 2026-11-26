import type { ReactNode } from "react";
import Link from "next/link";
import { LegalPageNav } from "@/features/legal/components/legal-page-nav";
import { LEGAL_CONTACT_EMAIL } from "@/features/legal/legal-constants";
import { TERMS_SECTIONS } from "@/features/terms/terms-sections";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

const BODY_TEXT_CLASS = "text-[15px] leading-7 text-[#4A3F3A] sm:text-base";

const BOLD_CLASS = "font-bold text-[#30231E]";

const CONTENT_LINK_CLASS =
  "text-[#C8321D] underline decoration-[#C8321D]/40 underline-offset-4 transition-colors hover:text-[#A82614] hover:decoration-[#A82614] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]";

const CONTACT_BUTTON_CLASS =
  "inline-flex h-9 shrink-0 items-center justify-center rounded-sm bg-[#FFA43B] px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#30231E] transition-colors hover:bg-[#F59A2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F] sm:px-5 sm:text-[11px]";

interface TermsSectionProps {
  id: string;
  number: string;
  heading: string;
  children: ReactNode;
}

function TermsSection({ id, number, heading, children }: TermsSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-40">
      <h2
        id={`${id}-heading`}
        className="text-[18px] font-bold leading-snug tracking-[0.01em] text-[#C8321D] sm:text-[21px]"
        style={{ fontFamily: SERIF_FONT }}
      >
        {number}. {heading}
      </h2>
      <div
        className={`mt-4 space-y-4 ${BODY_TEXT_CLASS}`}
        style={{ fontFamily: SERIF_FONT }}
      >
        {children}
      </div>
    </section>
  );
}

export function TermsOfServicePage() {
  return (
    <div className="w-full bg-white">
      <header className="px-4 pb-14 pt-16 text-center sm:px-6 sm:pb-16 sm:pt-20 lg:pb-20 lg:pt-24">
        <h1
          className="text-[36px] font-bold leading-tight text-[#C8321D] sm:text-[44px] lg:text-[52px]"
          style={{ fontFamily: SERIF_FONT }}
        >
          Terms of Service
        </h1>
        <div
          aria-hidden="true"
          className="mx-auto mt-5 flex items-center justify-center gap-3"
        >
          <span className="h-px w-14 bg-[#C8321D]/45 sm:w-16" />
          <span className="size-1.5 rotate-45 border border-[#C8321D]" />
          <span className="h-px w-14 bg-[#C8321D]/45 sm:w-16" />
        </div>
      </header>

      <LegalPageNav
        sections={TERMS_SECTIONS}
        contactButtonClassName={CONTACT_BUTTON_CLASS}
      />

      <div
        className="mx-auto w-full max-w-[820px] px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-14 lg:pt-16"
        style={{ fontFamily: SERIF_FONT }}
      >
        <h2
          className="text-[24px] font-bold uppercase leading-tight tracking-[0.08em] text-[#30231E] sm:text-[28px]"
          style={{ fontFamily: SERIF_FONT }}
        >
          TERMS OF SERVICE
        </h2>

        <p className={`mt-6 ${BODY_TEXT_CLASS}`}>
          <strong className={BOLD_CLASS}>Effective Date:</strong> November 12,
          2026 | <strong className={BOLD_CLASS}>Operator:</strong> Kanchana Pitham
        </p>

        <p className={`mt-6 ${BODY_TEXT_CLASS}`}>
          Welcome to <strong className={BOLD_CLASS}>karmarahasya.com</strong> (“the
          Website” or “the Platform”), operated by{" "}
          <strong className={BOLD_CLASS}>Kanchana Pitham</strong>. By accessing or
          using our website, free astrological tools, calculations, content, or
          consultation services, you agree to be bound by the following Terms of
          Service. If you do not agree with these terms, please refrain from using
          our platform.
        </p>

        <div className="mt-12 space-y-10 sm:space-y-12">
          <TermsSection
            id="purpose-and-nature-of-astrological-services"
            number="1"
            heading="PURPOSE AND NATURE OF ASTROLOGICAL SERVICES"
          >
            <p>
              Karma Rahasya provides authentic mathematical and traditional
              astrological calculations based on classical principles of Vedanga
              Jyotisha. All interpretations, house judgments, dasha evaluations,
              and predictions provided across our free tools and consultations are
              intended for educational, reflective, and spiritual guidance.
              Astrology provides a symbolic and temporal perspective on human
              destiny and planetary trends; it does not constitute deterministic
              certainty.
            </p>
          </TermsSection>

          <TermsSection
            id="user-provided-information-and-accuracy"
            number="2"
            heading="USER PROVIDED INFORMATION AND ACCURACY"
          >
            <p>
              To use our calculation tools (such as Jataka birth charts, Muhurta
              finder, and Dosha analysis), you must provide accurate birth
              parameters, including full name, contact information, date of birth,
              time of birth, and birth location. Because astrological calculations
              depend precisely on true astronomical time and geographic
              coordinates, incorrect birth details will produce inaccurate charts.
            </p>
            <p>
              You confirm that any information you submit belongs to you or that
              you have obtained explicit consent from the individual whose birth
              data you provide.
            </p>
          </TermsSection>

          <TermsSection
            id="data-collection-and-privacy"
            number="3"
            heading="DATA COLLECTION AND PRIVACY"
          >
            <p>
              Your privacy is of paramount importance to us. When you utilize our
              calculation tools, your name, contact details, and birth information
              are securely recorded on our servers to enable chart rendering and
              to maintain consultation records for Kanchana Pitham’s astrologers.
              We never sell, lease, or monetize your personal data. Please refer to
              our full <Link href="/privacy-policy" className={CONTENT_LINK_CLASS}>Privacy Policy</Link>{" "}
              for complete details on data storage and your right to permanent data
              deletion.
            </p>
          </TermsSection>

          <TermsSection
            id="intellectual-property-and-content-usage"
            number="4"
            heading="INTELLECTUAL PROPERTY AND CONTENT USAGE"
          >
            <p>
              All computational engines, software algorithms, design tokens,
              emblems, logos, written interpretations, and visual assets published
              on karmarahasya.com are the exclusive intellectual property of
              Kanchana Pitham and are protected by applicable intellectual
              property laws. You may save or print your personal birth chart and
              reports for personal, non-commercial use. Automated scraping,
              unauthorized redistribution, bulk harvesting, or commercial
              exploitation of our calculation tools or prediction texts is strictly
              prohibited.
            </p>
          </TermsSection>

          <TermsSection
            id="limitation-of-liability"
            number="5"
            heading="LIMITATION OF LIABILITY"
          >
            <p>
              Astrological consultations, readings, and free tool outputs are
              spiritual guidance tools and must not be used as substitutes for
              licensed professional counsel in legal, financial, psychiatric, or
              medical matters. Kanchana Pitham and its acharyas shall not be held
              liable for decisions made or actions taken by visitors based on
              astrological predictions, muhurta dates, or chart evaluations.
            </p>
          </TermsSection>

          <TermsSection
            id="governing-law-and-dispute-resolution"
            number="6"
            heading="GOVERNING LAW AND DISPUTE RESOLUTION"
          >
            <p>
              These Terms of Service are governed by and construed in accordance
              with the laws of the Republic of India. Any legal disputes or claims
              arising out of or in connection with the use of this website shall be
              subject to the exclusive jurisdiction of the competent courts in
              Tamil Nadu, India.
            </p>
          </TermsSection>

          <TermsSection
            id="contact-information"
            number="7"
            heading="CONTACT INFORMATION"
          >
            <p>
              For questions or concerns regarding these Terms, please contact
              Kanchana Pitham at:
            </p>
            <p>
              <a
                href={`mailto:${LEGAL_CONTACT_EMAIL}`}
                className={CONTENT_LINK_CLASS}
              >
                {LEGAL_CONTACT_EMAIL}
              </a>
            </p>
          </TermsSection>
        </div>
      </div>
    </div>
  );
}
