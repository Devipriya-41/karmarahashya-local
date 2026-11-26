import type { ReactNode } from "react";
import { LegalPageNav } from "@/features/legal/components/legal-page-nav";
import { DISCLAIMER_SECTIONS } from "@/features/disclaimer/disclaimer-sections";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

const BODY_TEXT_CLASS = "text-[15px] leading-7 text-[#4A3F3A] sm:text-base";

const BOLD_CLASS = "font-bold text-[#30231E]";

const LIST_CLASS = "list-disc space-y-3 pl-5 marker:text-[#C8321D]";

const CONTACT_BUTTON_CLASS =
  "inline-flex h-9 shrink-0 items-center justify-center rounded-sm bg-[#FFA43B] px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#30231E] transition-colors hover:bg-[#F59A2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F] sm:px-5 sm:text-[11px]";

interface DisclaimerSectionProps {
  id: string;
  number: string;
  heading: string;
  children: ReactNode;
}

function DisclaimerSection({
  id,
  number,
  heading,
  children,
}: DisclaimerSectionProps) {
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

export function DisclaimerPage() {
  return (
    <div className="w-full bg-white">
      <header className="px-4 pb-14 pt-16 text-center sm:px-6 sm:pb-16 sm:pt-20 lg:pb-20 lg:pt-24">
        <h1
          className="text-[36px] font-bold leading-tight text-[#C8321D] sm:text-[44px] lg:text-[52px]"
          style={{ fontFamily: SERIF_FONT }}
        >
          Astrological Disclaimer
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
        sections={DISCLAIMER_SECTIONS}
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
          ASTROLOGICAL DISCLAIMER
        </h2>

        <p className={`mt-6 ${BODY_TEXT_CLASS}`}>
          <strong className={BOLD_CLASS}>Effective Date:</strong> November 12,
          2026 | <strong className={BOLD_CLASS}>Operator:</strong> Kanchana Pitham
        </p>

        <p className={`mt-6 ${BODY_TEXT_CLASS}`}>
          The astrological evaluations, planetary positions, house judgments,
          muhurta determinations, and predictive statements provided on{" "}
          <strong className={BOLD_CLASS}>karmarahasya.com</strong> are derived
          strictly from the traditional mathematical and classical principles of
          Vedanga Jyotisha Shastra.
        </p>

        <div className="mt-12 space-y-10 sm:space-y-12">
          <DisclaimerSection
            id="spiritual-and-traditional-guidance"
            number="1"
            heading="SPIRITUAL & TRADITIONAL GUIDANCE"
          >
            <p>
              Vedanga Jyotisha is a sacred, ancient discipline of self-inquiry,
              karma reflection, and time-reckoning. While our platform computes
              high-precision astronomical longitudes under true sidereal
              coordinates and applies settled classical rules, astrological
              analysis should be received as guidance and spiritual insight, not
              as an unalterable pronouncement of destiny.
            </p>
          </DisclaimerSection>

          <DisclaimerSection
            id="no-substitute-for-professional-advice"
            number="2"
            heading="NO SUBSTITUTE FOR PROFESSIONAL ADVICE"
          >
            <p>
              Astrological consultations, chart judgments, and free tools
              available on this website do <strong className={BOLD_CLASS}>not</strong>{" "}
              constitute, and must never be regarded as, professional advice in
              any of the following fields:
            </p>
            <ul className={LIST_CLASS}>
              <li>
                <strong className={BOLD_CLASS}>Medical &amp; Health Counsel:</strong>{" "}
                Planetary indications regarding health, illness, or vitality are
                traditional symbolic markers. Always consult licensed medical
                doctors and healthcare professionals for diagnosis and treatment
                of any physical or mental health condition.
              </li>
              <li>
                <strong className={BOLD_CLASS}>
                  Financial &amp; Investment Advice:
                </strong>{" "}
                Astrological trends relating to wealth, debts, or business
                muhurats are traditional evaluations of temporal factors. Never
                make investment, banking, or business capitalization decisions
                based solely on astrological charts without consulting qualified
                financial advisors.
              </li>
              <li>
                <strong className={BOLD_CLASS}>Legal Counsel:</strong> Astrological
                opinions regarding litigation, disputes, or contracts do not
                replace licensed legal practitioners.
              </li>
              <li>
                <strong className={BOLD_CLASS}>
                  Marital &amp; Psychological Decisions:
                </strong>{" "}
                Compatibility evaluations (Poruthams) and dosha assessments
                provide traditional alignment perspectives. Personal life
                decisions remain the sole responsibility of the individuals
                involved.
              </li>
            </ul>
          </DisclaimerSection>

          <DisclaimerSection
            id="remedies-prayaschitta"
            number="3"
            heading="REMEDIES (PRAYASCHITTA)"
          >
            <p>
              Spiritual remedies, pujas, and traditional prayaschitta are sacred
              practices rooted in upasana and devotion. They are not guaranteed
              mechanical remedies for worldly problems, but avenues of inner
              purification and divine alignment. Kanchana Pitham does not
              guarantee specific worldly outcomes or miraculous interventions.
            </p>
          </DisclaimerSection>

          <DisclaimerSection
            id="user-discretion"
            number="4"
            heading="USER DISCRETION"
          >
            <p>
              By using this website, you acknowledge that you do so voluntarily
              and exercise your own free will, intellect, and discernment.
              Kanchana Pitham, its acharyas, and developers accept no liability
              for any loss, damage, or distress resulting from the use or
              interpretation of the information provided on this platform.
            </p>
          </DisclaimerSection>
        </div>

        <section
          aria-label="Closing blessing"
          className="mt-12 rounded-sm border border-[#D9A94F] bg-[#124B4B] px-6 py-8 text-center sm:mt-14 sm:py-10"
        >
          <p
            className="text-[16px] font-bold leading-relaxed text-[#C8321D] sm:text-[18px]"
            style={{ fontFamily: SERIF_FONT }}
          >
            We wish you all the best, May Kalika bless you!
          </p>
        </section>
      </div>
    </div>
  );
}
