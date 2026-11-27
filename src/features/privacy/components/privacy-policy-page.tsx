import type { ReactNode } from "react";
import { PrivacyPolicyNav } from "@/features/privacy/components/privacy-policy-nav";
import {
  PRIVACY_CONTACT_EMAIL,
  PRIVACY_WEBSITE_LABEL,
  PRIVACY_WEBSITE_URL,
} from "@/features/privacy/privacy-sections";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

const BODY_TEXT_CLASS = "text-[15px] leading-7 text-[#4A3F3A] sm:text-base";

const BOLD_CLASS = "font-bold text-[#30231E]";

const CONTENT_LINK_CLASS =
  "text-[#C8321D] underline decoration-[#C8321D]/40 underline-offset-4 transition-colors hover:text-[#A82614] hover:decoration-[#A82614] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]";

const LIST_CLASS = "list-disc space-y-3 pl-5 marker:text-[#C8321D]";

interface PolicySectionProps {
  id: string;
  number: string;
  heading: string;
  children: ReactNode;
}

function PolicySection({ id, number, heading, children }: PolicySectionProps) {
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

export function PrivacyPolicyPage() {
  return (
    <div className="w-full bg-white">
      <header className="px-4 pb-14 pt-16 text-center sm:px-6 sm:pb-16 sm:pt-20 lg:pb-20 lg:pt-24">
        <h1
          className="text-[36px] font-bold leading-tight text-[#C8321D] sm:text-[44px] lg:text-[52px]"
          style={{ fontFamily: SERIF_FONT }}
        >
          Privacy Policy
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

      <PrivacyPolicyNav />

      <div
        className="mx-auto w-full max-w-[820px] px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-14 lg:pt-16"
        style={{ fontFamily: SERIF_FONT }}
      >
        <div className="space-y-10 sm:space-y-12">
          <PolicySection
            id="information-we-collect"
            number="1"
            heading="INFORMATION WE COLLECT"
          >
            <p>
              When you use our astrological calculation tools, consultation
              services, or contact us, we collect the following information:
            </p>
            <ul className={LIST_CLASS}>
              <li>
                <strong className={BOLD_CLASS}>
                  Personal Identification &amp; Contact:
                </strong>{" "}
                Name, email address, and phone / mobile number.
              </li>
              <li>
                <strong className={BOLD_CLASS}>Astrological Birth Data:</strong>{" "}
                Date of birth, time of birth, place of birth (city, state,
                country), and geographic coordinates used solely to compute
                astronomical positions and astrological charts.
              </li>
              <li>
                <strong className={BOLD_CLASS}>Technical &amp; Log Data:</strong>{" "}
                IP address, device type, browser information, and session data
                collected automatically for security and website functionality.
              </li>
            </ul>
          </PolicySection>

          <PolicySection
            id="how-we-use-your-information"
            number="2"
            heading="HOW WE USE YOUR INFORMATION"
          >
            <p>Your information is used strictly to:</p>
            <ul className={LIST_CLASS}>
              <li>
                Calculate and display your birth chart, planetary longitudes,
                dashas, and astrological assessments.
              </li>
              <li>
                Deliver requested consultation reports, services, and
                communication updates.
              </li>
              <li>
                Maintain platform security, prevent unauthorized scraping or
                automated abuse, and comply with legal requirements.
              </li>
            </ul>
            <p>
              <strong className={BOLD_CLASS}>
                We do not sell, rent, or trade your personal or birth details to
                third parties or advertising brokers.
              </strong>
            </p>
          </PolicySection>

          <PolicySection
            id="payment-financial-security-razorpay"
            number="3"
            heading="PAYMENT & FINANCIAL SECURITY (RAZORPAY)"
          >
            <p>
              All online payments on{" "}
              <a href={PRIVACY_WEBSITE_URL} className={CONTENT_LINK_CLASS}>
                {PRIVACY_WEBSITE_LABEL}
              </a>{" "}
              are securely processed through RBI-authorized payment aggregators,
              including Razorpay.{" "}
              <strong className={BOLD_CLASS}>
                We do not capture, store, or process your credit/debit card
                numbers, CVVs, UPI PINs, or net banking passwords on our servers.
              </strong>{" "}
              All payment sessions are conducted over end-to-end 256-bit
              encrypted SSL/TLS channels adhering to PCI-DSS standards managed
              directly by the payment gateway.
            </p>
          </PolicySection>

          <PolicySection
            id="analytics-cookies-google"
            number="4"
            heading="ANALYTICS & COOKIES (GOOGLE)"
          >
            <p>
              We use standard web analytics (including Google Analytics via
              Google Site Kit) to monitor website performance and improve user
              experience. These tools collect aggregated, anonymous traffic
              statistics. Standard browser cookies may be used to preserve your
              preferences and active session state. You can manage or disable
              cookies through your browser settings.
            </p>
          </PolicySection>

          <PolicySection
            id="data-protection-security"
            number="5"
            heading="DATA PROTECTION & SECURITY"
          >
            <p>
              We employ appropriate administrative, technical, and physical
              safeguards—including SSL encryption, firewall protection, and
              restricted administrative access—to protect your personal
              information against unauthorized access, alteration, or
              disclosure.
            </p>
          </PolicySection>

          <PolicySection
            id="grievance-redressal-contact"
            number="6"
            heading="GRIEVANCE REDRESSAL & CONTACT"
          >
            <p>
              In accordance with the Information Technology Act, 2000 and
              applicable digital privacy regulations, if you have any questions
              or concerns regarding our privacy practices, you may reach our
              Grievance Officer at:
            </p>
            <div className="space-y-2">
              <p>
                <strong className={BOLD_CLASS}>Kanchana Pitham</strong>
              </p>
              <p>
                <strong className={BOLD_CLASS}>Email:</strong>{" "}
                <a
                  href={`mailto:${PRIVACY_CONTACT_EMAIL}`}
                  className={CONTENT_LINK_CLASS}
                >
                  {PRIVACY_CONTACT_EMAIL}
                </a>
              </p>
              <p>
                <strong className={BOLD_CLASS}>Website:</strong>{" "}
                <a href={PRIVACY_WEBSITE_URL} className={CONTENT_LINK_CLASS}>
                  {PRIVACY_WEBSITE_LABEL}
                </a>
              </p>
              <p>
                <strong className={BOLD_CLASS}>Jurisdiction:</strong> Tamil Nadu,
                India
              </p>
            </div>
          </PolicySection>
        </div>
      </div>
    </div>
  );
}
