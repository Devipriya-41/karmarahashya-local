import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BLOG_POSTS,
  getBlogPostBySlug,
} from "@/features/blog/blog-posts";

// The entire article body depends on the route slug, so this segment is
// allowed to block rather than stream a URL-independent instant shell.
export const instant = false;

const SERIF_FONT =
  "Georgia, 'Times New Roman', 'Noto Serif Devanagari', 'Nirmala UI', serif";

const ACCENT_HEADING_CLASS =
  "text-[20px] font-bold leading-snug text-[#B08434] sm:text-[23px]";

const BODY_CLASS = "text-[15px] leading-8 text-[#4A3F3A] sm:text-base";

const BLANK_IMAGE_BOX_CLASS =
  "aspect-[16/9] w-full rounded-sm border border-[#E4DFDA] bg-white";

const QUOTE_CLASS =
  "border-l-2 border-[#B08434]/45 pl-5 text-[17px] font-semibold leading-8 text-[#B08434] sm:text-[18px]";

const NAKSHATRA_TOC_ENTRIES = [
  { id: "nakshatra-01-ashwini", number: 1, englishName: "Ashwini", devanagariName: "अश्विनी" },
  { id: "nakshatra-02-bharani", number: 2, englishName: "Bharani", devanagariName: "भरणी" },
  { id: "nakshatra-03-krittika", number: 3, englishName: "Krittika", devanagariName: "कृत्तिका" },
  { id: "nakshatra-04-rohini", number: 4, englishName: "Rohini", devanagariName: "रोहिणी" },
  { id: "nakshatra-05-mrigashira", number: 5, englishName: "Mrigashira", devanagariName: "मृगशीर्षा" },
  { id: "nakshatra-06-ardra", number: 6, englishName: "Ardra", devanagariName: "आर्द्रा" },
  { id: "nakshatra-07-punarvasu", number: 7, englishName: "Punarvasu", devanagariName: "पुनर्वसु" },
  { id: "nakshatra-08-pushya", number: 8, englishName: "Pushya", devanagariName: "पुष्य" },
  { id: "nakshatra-09-ashlesha", number: 9, englishName: "Ashlesha", devanagariName: "आश्लेषा" },
  { id: "nakshatra-10-magha", number: 10, englishName: "Magha", devanagariName: "मघा" },
  { id: "nakshatra-11-purva-phalguni", number: 11, englishName: "Purva Phalguni", devanagariName: "पूर्वफल्गुनी" },
  { id: "nakshatra-12-uttara-phalguni", number: 12, englishName: "Uttara Phalguni", devanagariName: "उत्तरफल्गुनी" },
  { id: "nakshatra-13-hasta", number: 13, englishName: "Hasta", devanagariName: "हस्त" },
  { id: "nakshatra-14-chitra", number: 14, englishName: "Chitra", devanagariName: "चित्रा" },
  { id: "nakshatra-15-swati", number: 15, englishName: "Swati", devanagariName: "स्वाती" },
  { id: "nakshatra-16-vishakha", number: 16, englishName: "Vishakha", devanagariName: "विशाखा" },
  { id: "nakshatra-17-anuradha", number: 17, englishName: "Anuradha", devanagariName: "अनुराधा" },
  { id: "nakshatra-18-jyeshtha", number: 18, englishName: "Jyeshtha", devanagariName: "ज्येष्ठा" },
  { id: "nakshatra-19-mula", number: 19, englishName: "Mula", devanagariName: "मूल" },
  { id: "nakshatra-20-purva-ashadha", number: 20, englishName: "Purva Ashadha", devanagariName: "पूर्वाषाढा" },
  { id: "nakshatra-21-uttara-ashadha", number: 21, englishName: "Uttara Ashadha", devanagariName: "उत्तराषाढा" },
  { id: "nakshatra-22-shravana", number: 22, englishName: "Shravana", devanagariName: "श्रवण" },
  { id: "nakshatra-23-dhanishta", number: 23, englishName: "Dhanishta", devanagariName: "धनिष्ठा" },
  { id: "nakshatra-24-shatabhisha", number: 24, englishName: "Shatabhisha", devanagariName: "शतभिषा" },
  { id: "nakshatra-25-purva-bhadrapada", number: 25, englishName: "Purva Bhadrapada", devanagariName: "पूर्वभाद्रपदा" },
  { id: "nakshatra-26-uttara-bhadrapada", number: 26, englishName: "Uttara Bhadrapada", devanagariName: "उत्तरभाद्रपदा" },
  { id: "nakshatra-27-revati", number: 27, englishName: "Revati", devanagariName: "रेवती" },
] as const;

const TOC_PANEL_CLASS =
  "rounded-sm border-l-2 border-[#D9A94F] bg-[#F7F5F1] px-5 py-6 sm:px-7 sm:py-7";

const TOC_LINK_CLASS =
  "break-words text-[14px] leading-7 text-[#1D4ED8] underline decoration-[#1D4ED8]/40 underline-offset-4 transition-colors hover:text-[#1E40AF] hover:decoration-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F] sm:text-[15px]";

const NAKSHATRA_HEADING_CLASS =
  "text-[20px] font-bold uppercase leading-snug tracking-[0.04em] text-[#C8321D] sm:text-[23px]";

const NAKSHATRA_SUBHEADING_CLASS =
  "text-[14px] font-bold uppercase tracking-[0.08em] text-[#8A6A2F] sm:text-[15px]";

const SHLOKA_CARD_CLASS =
  "rounded-sm border border-[#E8DFC9] bg-[#FFFDF6] px-5 py-6 sm:px-7";

const RITUAL_CARD_CLASS =
  "rounded-sm border border-[#E4DDF2] bg-[#F7F4FB] px-5 py-5 sm:px-6";

interface NakshatraArticleContent {
  intro?: string;
  details?: ReadonlyArray<{ field: string; value: string }>;
  shlokas?: ReadonlyArray<{
    sanskrit: ReadonlyArray<string>;
    transliteration: ReadonlyArray<string>;
    translation: string;
  }>;
  merits?: string;
  shadow?: string;
  family?: string;
  padaDosha?: ReadonlyArray<string>;
  pariharaDana?: string;
  pilgrimageTemple?: string;
}

type NakshatraId = (typeof NAKSHATRA_TOC_ENTRIES)[number]["id"];

// Only content that exists in the project/article source is included here.
// Nakṣatras without verified project data are rendered as heading-only
// sections rather than receiving invented shlokas, rules, or remedies.
const NAKSHATRA_ARTICLE_CONTENT: Partial<
  Record<NakshatraId, NakshatraArticleContent>
> = {
  "nakshatra-01-ashwini": {
    intro:
      "The horse-headed twin physicians of the gods open the zodiac with speed and fortune.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "0°–13°20′ Aries · Lord Ketu · Deity the Aśvins",
      },
      { field: "Planetary Lord (Graha)", value: "Ketu" },
      {
        field: "Presiding Deity (Adhidevata)",
        value: "The Ashvin Twins / Saraswati",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Strychnine Tree (Etti)",
      },
      {
        field: "Sacred Bird (Pakṣī)",
        value: "Falcon / Hawk (Rajali)",
      },
      { field: "Animal Totem (Yoni)", value: "Horse (Male)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Earth (Prithvi)",
      },
      { field: "Gana (Temperament)", value: "Deva" },
      { field: "Nāḍī (Physiological Humor)", value: "Adi" },
      { field: "Rajju (Compatibility Meridian)", value: "Pada Rajju" },
    ],
    shlokas: [
      {
        sanskrit: [
          "प्रियभूषणः सुरूपः सुभगो दक्षोऽश्विनीसुतो मतिमांश्च ।",
        ],
        transliteration: [
          "priyabhūṣaṇaḥ surūpaḥ subhago dakṣo’śvinīṣu matimāṃśca |",
        ],
        translation:
          "Fond of adornment, handsome, fortunate, deft and intelligent — such is the man born in Aśvinī.",
      },
      {
        sanskrit: [
          "सदैव सेवाभ्युदितो विनीतः सत्यन्वितः प्राप्तसमस्तसम्पत् ।",
          "योषाविभूषात्मजभृतोऽसौ स्वादश्विनो जन्मनि मानवस्य ॥१॥",
        ],
        transliteration: [
          "sadaiva sevābhyudito vinītaḥ satyānvitaḥ prāptasamastasampat |",
          "yoṣāvibhūṣātmajabhṛritoṣaḥ syād aśvino janmani mānavasya ||1||",
        ],
        translation:
          "Ever uplifted by service, humble, truthful, having gained every fortune; delighting richly in wife, ornaments, and worthy sons.",
      },
    ],
    merits:
      "He presents himself well and is liked for it — the commentary reads subhaga as “dear to all people”. Handsome, deft at any task, quick to learn, and lucky in small matters: the star of the healers gives him a quick cure for whatever life puts before him.",
    shadow:
      "The verse records no fault. The shadow of the same gifts: fondness of display hardens into vanity and money spent on appearance; the Aśvinī’s swiftness becomes impatience — he begins readily and tires of the slow work of living.",
    family:
      "His household gains luck and charm — things go smoothly where he is, and his family is well-presented and welcome everywhere. The shadow: restlessness keeps him from the hearth, and what goes to adornment never reaches the family purse.",
    padaDosha: [
      "If born in the first pada, the child’s father will have hardships and loss of wealth for three months.",
      "If born in the other three padas, there is a little dosha.",
    ],
    pariharaDana:
      "For that first-pada result, gold should be given in dana. For the little dosha of the other three padas, cloth should be given in dana.",
    pilgrimageTemple:
      "Those born in this star, if they worship Kalai-Vani (Sarasvati) who is present at Koothanur, may obtain every distinction.",
  },
};

function NakshatraArticleDetails({
  content,
}: {
  content: NakshatraArticleContent;
}) {
  return (
    <div className="space-y-6">
      {content.intro ? <p className={BODY_CLASS}>{content.intro}</p> : null}

      {content.details?.length ? (
        <div className="overflow-hidden rounded-sm border border-[#E4DFDA]">
          <table className="w-full border-collapse text-left text-[13px] leading-6 text-[#4A3F3A] sm:text-[14px]">
            <thead>
              <tr className="border-b border-[#E4DFDA] bg-[#F7F5F1] text-[11px] font-bold uppercase tracking-[0.08em] text-[#8A6A2F]">
                <th scope="col" className="w-[42%] px-4 py-3 sm:w-[38%]">
                  Field
                </th>
                <th scope="col" className="px-4 py-3">
                  Value
                </th>
              </tr>
            </thead>
            <tbody>
              {content.details.map((row, index) => (
                <tr
                  key={row.field}
                  className={index % 2 === 1 ? "bg-[#FAF8F4]" : "bg-white"}
                >
                  <th
                    scope="row"
                    className="last:border-b-0 border-b border-[#EDE9E3] px-4 py-3 align-top font-semibold text-[#5A4A42]"
                  >
                    {row.field}
                  </th>
                  <td className="last:border-b-0 break-words border-b border-[#EDE9E3] px-4 py-3 align-top">
                    {row.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {content.shlokas?.length ? (
        <div className="space-y-4">
          <h4 className="text-center text-[15px] font-bold text-[#B08434]">
            ॥ संस्कृत श्लोकः ॥
          </h4>
          {content.shlokas.map((shloka, shlokaIndex) => (
            <div key={shlokaIndex} className={SHLOKA_CARD_CLASS}>
              {shloka.sanskrit.map((line) => (
                <p
                  key={line}
                  className="text-center text-[15px] leading-8 text-[#5A4632]"
                >
                  {line}
                </p>
              ))}
              <div className="mt-4 text-[13px] leading-7 text-[#7A6A58]">
                {shloka.transliteration.map((line, lineIndex) => (
                  <p key={line}>
                    {lineIndex === 0 ? (
                      <>
                        <span className="font-semibold text-[#8A6A2F]">
                          Transliteration:
                        </span>{" "}
                        {line}
                      </>
                    ) : (
                      line
                    )}
                  </p>
                ))}
              </div>
              <p className="mt-4 border-l-2 border-[#D9A94F] bg-white pl-4 text-[13px] leading-7 text-[#4A3F3A]">
                <span className="font-semibold text-[#8A6A2F]">
                  Translation:
                </span>{" "}
                {shloka.translation}
              </p>
            </div>
          ))}
        </div>
      ) : null}

      {content.merits || content.shadow || content.family ? (
        <div className="space-y-5">
          {content.merits ? (
            <div>
              <h4 className={NAKSHATRA_SUBHEADING_CLASS}>Core Gifts & Merits</h4>
              <p className={`mt-2 ${BODY_CLASS}`}>{content.merits}</p>
            </div>
          ) : null}
          {content.shadow ? (
            <div>
              <h4 className={NAKSHATRA_SUBHEADING_CLASS}>
                Shadow Expression & Life Challenges
              </h4>
              <p className={`mt-2 ${BODY_CLASS}`}>{content.shadow}</p>
            </div>
          ) : null}
          {content.family ? (
            <div>
              <h4 className={NAKSHATRA_SUBHEADING_CLASS}>
                Family, Lineage & Domestic Dynamic
              </h4>
              <p className={`mt-2 ${BODY_CLASS}`}>{content.family}</p>
            </div>
          ) : null}
        </div>
      ) : null}

      {content.padaDosha?.length ||
      content.pariharaDana ||
      content.pilgrimageTemple ? (
        <div className={`space-y-5 ${RITUAL_CARD_CLASS}`}>
          {content.padaDosha?.length ? (
            <div>
              <h4 className={NAKSHATRA_SUBHEADING_CLASS}>
                Vākya Pāda Doṣa Rules & Timing (Vakya Pada Dosha)
              </h4>
              <ul className="mt-2 list-disc space-y-2 pl-5 text-[14px] leading-7 text-[#4A3F3A] sm:text-[15px]">
                {content.padaDosha.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {content.pariharaDana ? (
            <div>
              <h4 className={NAKSHATRA_SUBHEADING_CLASS}>
                Parihāra & Dāna (Sacred Offerings)
              </h4>
              <p className="mt-2 text-[14px] leading-7 text-[#4A3F3A] sm:text-[15px]">
                {content.pariharaDana}
              </p>
            </div>
          ) : null}
          {content.pilgrimageTemple ? (
            <div>
              <h4 className={NAKSHATRA_SUBHEADING_CLASS}>
                Pilgrimage Temple (Parihāra Sthalam)
              </h4>
              <p className="mt-2 text-[14px] leading-7 text-[#4A3F3A] sm:text-[15px]">
                {content.pilgrimageTemple}
              </p>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

interface BlogArticlePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  return {
    title: post ? `${post.title} | KarmaRahasya` : "Blog | KarmaRahasya",
    description: post?.description,
  };
}

export default async function BlogArticlePage({
  params,
}: BlogArticlePageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) notFound();

  return (
    <article className="w-full bg-white" style={{ fontFamily: SERIF_FONT }}>
      <div className="mx-auto w-full max-w-[860px] px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
        <div
          aria-hidden="true"
          className={`${BLANK_IMAGE_BOX_CLASS} lg:aspect-auto lg:h-[430px]`}
        />

        <div className="relative z-10 mx-auto -mt-16 w-[94%] bg-white px-5 py-7 sm:-mt-20 sm:w-[82%] sm:px-8 sm:py-9 lg:w-[75%] lg:px-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C8321D]">
            {post.category}
          </p>
          <h1 className="mt-4 text-[26px] font-bold leading-snug text-[#C8321D] sm:text-[34px] lg:text-[38px]">
            {post.title}
          </h1>
          <div
            aria-hidden="true"
            className="mt-6 flex items-center justify-center gap-3"
          >
            <span className="h-px w-12 bg-[#C8321D]/45 sm:w-16" />
            <span className="size-1.5 rotate-45 border border-[#C8321D]" />
            <span className="h-px w-12 bg-[#C8321D]/45 sm:w-16" />
          </div>
          <p className="mt-5 text-center text-[13px] text-[#8E8682]">
            {post.publishedDate}
          </p>
        </div>

        <section
          aria-label="Invocation"
          className="mt-10 rounded-sm border border-[#E8DFC9] bg-[#FFFDF6] px-6 py-8 text-center sm:py-10"
        >
          <p className="text-[19px] font-bold text-[#B08434] sm:text-[22px]">
            ॥ ॐ गं गणपतये नमः ॥
          </p>
          <p className="mt-4 text-[14px] text-[#8E8682] sm:text-[15px]">
            The Inviolable Celestial Compass of Vedic Cosmic Wisdom
          </p>
        </section>

        <figure className="mt-10">
          <div aria-hidden="true" className={BLANK_IMAGE_BOX_CLASS} />
          <figcaption className="mt-3 text-center text-[13px] text-[#8E8682]">
            The 27 Cosmic Mansions (Nakṣatras) orchestrating the karmic wheel
            across the Vedic night sky.
          </figcaption>
        </figure>

        <blockquote className={`mt-8 ${QUOTE_CLASS}`}>
          You are not finding the nakshatra, it is the nakshatra finding you
          based on your previous birth’s karmas.
        </blockquote>

        <div className="mt-6 space-y-5">
          <p className={BODY_CLASS}>
            That is the classical view, not a modern slogan. The Praśna Mārga
            states the law plainly: “A man is born in this world to enjoy or
            suffer the consequence of his deeds from his past birth” (Praśna
            Mārga, chapter 1, stanza 33, in B. V. Raman’s translation). The two
            stanzas that follow carry the thought further. Whatever is not used
            up in heaven or hell has to be lived out in a fresh birth, and the
            soul keeps returning to reap the fruit of earlier lives until it
            reaches mokṣa.
          </p>
          <p className={BODY_CLASS}>
            So the nakshatra the Moon held at the hour of your birth is no
            accident of the sky. It is the account your past karma has opened,
            and the character written into that account is the character you go
            on to live.
          </p>
          <p className={BODY_CLASS}>
            This article gives the classical profile of each of the twenty-seven.
            For every star you will find where it begins and ends in the zodiac,
            its ruling planet and presiding deity, its tree, bird, animal and
            element, and two classical verses in Devanāgarī, IAST and English: a
            half-verse from chapter 16 of Varāhamihira’s Bṛhat Jātaka and a fuller
            verse from the Jātakābharaṇa. Then come the merits, the shadow side
            and the effect on the family of a man born in that star (the old
            texts describe a man), followed by its pāda doṣa rules, the dāna and
            the temple to visit. Near the end, all twenty-eight Jātakābharaṇa
            verses are gathered in one place, Abhijit included, with a link to
            our Nakṣatra Finder, which works out your own nakshatra from your
            birth details.
          </p>
        </div>

        <section className="mt-12 space-y-5">
          <h2 className={ACCENT_HEADING_CLASS}>How the Twenty-Seven Were Born</h2>
          <p className={BODY_CLASS}>
            In the epic and Purāṇic tradition that Jyotiṣa takes for granted,
            the nakshatras are the daughters of Dakṣa. The Mahābhārata and the
            Harivaṃśa both count them among the daughters Dakṣa gave in marriage
            to Soma, the Moon, and they became the stations he visits, one after
            another, through the month.
          </p>
          <p className={BODY_CLASS}>
            Soma loved one wife more than all the others, Rohiṇī. The neglected
            sisters went back to their father, and Dakṣa, angry, cursed his
            son-in-law with a wasting sickness. The Mahābhārata tells how the
            curse could be softened but never lifted, and the tradition sees its
            mark in the Moon’s waxing and waning. What matters for us is this:
            the nakshatras are not points on a chart but living presences, the
            wives of the Moon, each with a nature of her own.
          </p>
          <p className={BODY_CLASS}>
            The counting is just as old. The Taittirīya Saṃhitā lists
            twenty-seven nakshatras with their deities, and the Śatapatha
            Brāhmaṇa also speaks of twenty-seven. The Atharaveda calls on them by
            name in a hymn for well-being, where Abhijit makes twenty-eight. The
            Vedāṅga Jyotiṣa, the oldest Indian astronomical text that has come
            down to us, builds its calendar on them.
          </p>
          <p className={BODY_CLASS}>
            The arithmetic is tidy too. Divide the 360° of the sidereal zodiac
            into twenty-seven equal parts and each nakshatra gets 13°20′. The
            Moon goes once round the zodiac in about 27.3 days, so it moves
            through roughly one nakshatra a day; the nakshatra really is the
            Moon’s lodging for the night. Each one is split into four pādas of
            3°20′, and the lordship runs through the nine planets in a fixed
            order: Ketu, Śukra, Sūrya, Candra, Maṅgala, Rāhu, Guru, Śani, Budha,
            and then Ketu again. That is why a careful reading of character
            starts with the nakshatra of the Moon, and not with the sun sign
            alone.
          </p>
          <p className={BODY_CLASS}>
            In classical Vedic astrology (Jyotiṣa), the 27 Nakṣatras (lunar
            mansions) form the profound matrix through which cosmic karma,
            mental constitution (Candra), and life destiny operate. While the
            12 Rāśis (zodiac signs) provide the broader seasonal landscape, the
            27 Nakṣatras divide the 360° celestial wheel into 27 equal segments
            of 13°20′ each, further subdivided into 4 quarters or Pādas of
            3°20′.
          </p>
          <p className={BODY_CLASS}>
            Every soul takes birth under the living light of a specific Janma
            Nakṣatra. Ancient wisdom reveals that a star is not merely a
            geometric coordinate: it is an animated celestial powerhouse with
            its own presiding deity (Adhidevatā), sacred planetary ruler,
            physiological humor (Nāḍī), spiritual temperament (Gaṇa),
            compatibility meridian (Rajju), and sacred totems—its sanctified
            tree (Vṛkṣam), bird (Pakṣī), and element (Bhūta).
          </p>
          <p className={BODY_CLASS}>
            The ancient Vākya traditions also carefully map specific Pāda
            Doṣas—subtle inauspicious karmic imbalances affecting the infant,
            father, mother, or maternal relatives—along with exact remedial
            offerings (Dāna) and sacred pilgrimage temples (Parihāra Sthalams) to
            invoke peace and prosperity.
          </p>
        </section>

        <div className="mt-14 space-y-14">
          {NAKSHATRA_TOC_ENTRIES.map((entry) => {
            const content = NAKSHATRA_ARTICLE_CONTENT[entry.id];

            return (
              <section
                key={entry.id}
                id={entry.id}
                className="scroll-mt-24 space-y-5"
              >
                <h3 className={NAKSHATRA_HEADING_CLASS}>
                  {entry.number}. {entry.englishName.toUpperCase()} NAKṢATRA ({entry.devanagariName})
                </h3>
                <div
                  aria-hidden="true"
                  className="h-px w-full bg-[#D9A94F]/60"
                />
                {content ? <NakshatraArticleDetails content={content} /> : null}
              </section>
            );
          })}
        </div>

        <section aria-labelledby="nakshatra-toc-heading" className="mt-12">
          <div className={TOC_PANEL_CLASS}>
            <h2 id="nakshatra-toc-heading" className={ACCENT_HEADING_CLASS}>
              Comprehensive Table of Contents (27 Nakṣatras)
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-2">
              <ol className="space-y-2">
                {NAKSHATRA_TOC_ENTRIES.slice(0, 14).map((entry) => (
                  <li key={entry.id} className="min-w-0">
                    <a href={`#${entry.id}`} className={TOC_LINK_CLASS}>
                      {entry.number}. {entry.englishName} ({entry.devanagariName})
                    </a>
                  </li>
                ))}
              </ol>
              <ol className="space-y-2">
                {NAKSHATRA_TOC_ENTRIES.slice(14).map((entry) => (
                  <li key={entry.id} className="min-w-0">
                    <a href={`#${entry.id}`} className={TOC_LINK_CLASS}>
                      {entry.number}. {entry.englishName} ({entry.devanagariName})
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <div className="mt-14">
          <Link
            href="/blog"
            className="inline-flex items-center text-[12px] font-bold uppercase tracking-[0.12em] text-[#C8321D] transition-colors hover:text-[#8A2E22] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9A94F]"
          >
            ← BACK TO BLOG
          </Link>
        </div>
      </div>
    </article>
  );
}
