import { CONSULTATION_URL } from "@/features/contact/contact-constants";
import {
  LEGAL_CONTACT_EMAIL,
  LEGAL_WEBSITE_LABEL,
  LEGAL_WEBSITE_URL,
} from "@/features/legal/legal-constants";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

const BODY_TEXT_CLASS = "text-[15px] leading-7 text-[#4A3F3A] sm:text-base";

const BOLD_CLASS = "font-bold text-[#30231E]";

const CONTENT_LINK_CLASS =
  "text-[#C8321D] underline decoration-[#C8321D]/40 underline-offset-4 transition-colors hover:text-[#A82614] hover:decoration-[#A82614] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]";

const CONSULTATION_BUTTON_CLASS =
  "inline-flex min-h-11 items-center justify-center rounded-sm bg-[#FFA43B] px-5 py-2.5 text-sm font-semibold text-[#30231E] transition-colors hover:bg-[#F59A2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F] sm:text-base";

const CARD_HEADING_CLASS =
  "text-[17px] font-bold uppercase leading-snug tracking-[0.06em] text-[#C8321D] sm:text-[19px]";

const SUBHEADING_CLASS =
  "text-[15px] font-bold leading-snug text-[#30231E] sm:text-base";

export function ContactPage() {
  return (
    <div className="w-full bg-white">
      <header className="px-4 pb-12 pt-16 text-center sm:px-6 sm:pb-14 sm:pt-20 lg:pb-16 lg:pt-24">
        <h1
          className="text-[36px] font-bold leading-tight text-[#C8321D] sm:text-[44px] lg:text-[52px]"
          style={{ fontFamily: SERIF_FONT }}
        >
          Contact Us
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

      <div
        className="mx-auto w-full max-w-[1100px] px-4 pb-16 sm:px-6 sm:pb-20 lg:px-10"
        style={{ fontFamily: SERIF_FONT }}
      >
        <p
          className={`mx-auto max-w-[860px] text-center ${BODY_TEXT_CLASS}`}
        >
          Welcome to <strong className={BOLD_CLASS}>Karma Rahasya</strong>,
          powered by <strong className={BOLD_CLASS}>Kanchana Pitham</strong>. We
          are dedicated to providing authentic Vedanga Jyotisha calculations,
          traditional horoscopy, and spiritual guidance rooted in timeless
          shastric wisdom.
        </p>

        <div aria-hidden="true" className="mx-auto mt-8 h-px max-w-[860px] bg-[#E2DED9]" />

        <div className="mt-10 grid gap-6 sm:gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <section
            aria-labelledby="get-in-touch-heading"
            className="rounded-sm border-t-2 border-t-[#C8321D] border-x border-b border-[#E6DFDA] bg-white p-6 shadow-[0_10px_30px_-20px_rgba(48,35,30,0.35)] sm:p-8"
          >
            <h2 id="get-in-touch-heading" className={CARD_HEADING_CLASS}>
              GET IN TOUCH
            </h2>

            <div className={`mt-4 space-y-4 ${BODY_TEXT_CLASS}`}>
              <p>
                For personalized horoscope analysis, one-on-one astrological
                guidance, life decision clarity, or traditional pariharams,
                consultations are conducted directly through our official
                sanctuary portal at Kanchana Pitham:
              </p>

              <a href={CONSULTATION_URL} className={CONSULTATION_BUTTON_CLASS}>
                Book Astrological Consultation →
              </a>

              <p>
                Please note: Free calculation tools are provided on
                karmarahasya.com for personal study. Detailed one-on-one
                consultations, horoscope reviews, and remedial guidance are
                offered exclusively through the appointment link above.
              </p>

              <h3 className={SUBHEADING_CLASS}>
                Administrative &amp; Technical Support Email:
              </h3>
              <p>
                <a
                  href={`mailto:${LEGAL_CONTACT_EMAIL}`}
                  className={CONTENT_LINK_CLASS}
                >
                  {LEGAL_CONTACT_EMAIL}
                </a>
              </p>

              <h3 className={SUBHEADING_CLASS}>Response Time:</h3>
              <p>
                Our team reviews administrative inquiries within 24 to 48
                business hours.
              </p>
            </div>
          </section>

          <section
            aria-labelledby="kanchana-pitham-heading"
            className="rounded-sm border border-[#D6E8D9] bg-[#F3FAF4] p-6 shadow-[0_10px_30px_-20px_rgba(48,35,30,0.22)] sm:p-8"
          >
            <h2
              id="kanchana-pitham-heading"
              className="text-[19px] font-bold leading-snug text-[#C8321D] sm:text-[21px]"
            >
              Kanchana Pitham
            </h2>

            <div className={`mt-4 space-y-4 ${BODY_TEXT_CLASS}`}>
              <p>
                Center for Traditional Tantrika Vidya, Mantrika Vidya &amp;
                Jyotisham
              </p>

              <p>
                <strong className={BOLD_CLASS}>Platform:</strong>{" "}
                <a href={LEGAL_WEBSITE_URL} className={CONTENT_LINK_CLASS}>
                  {LEGAL_WEBSITE_LABEL}
                </a>
              </p>

              <p>
                <strong className={BOLD_CLASS}>Location:</strong> Tamil Nadu,
                India
              </p>

              <p>
                May Kalika bless you with clarity, prosperity, and peace on your
                life journey.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
