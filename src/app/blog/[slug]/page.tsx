import { LotusDivider } from "@/shared/components/lotus-divider";
import type { Metadata } from "next";
import type { ComponentProps } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BLOG_POSTS,
  getBlogPostBySlug,
} from "@/features/blog/blog-posts";
import {
  OlaichuvadiShloka as BaseOlaichuvadiShloka,
} from "@/features/blog/components/olaichuvadi-shloka";
import { TableOfContents } from "@/features/blog/components/table-of-contents";

const OlaichuvadiShloka = (
  props: ComponentProps<typeof BaseOlaichuvadiShloka>
) => <BaseOlaichuvadiShloka {...props} animateEntrance />;

// The entire article body depends on the route slug, so this segment is
// allowed to block rather than stream a URL-independent instant shell.
export const instant = false;

const SERIF_FONT =
  "Georgia, 'Times New Roman', 'Noto Serif Devanagari', 'Nirmala UI', serif";

const SANS_FONT =
  "Arial, 'Helvetica Neue', 'Noto Sans Devanagari', 'Nirmala UI', sans-serif";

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

const NAKSHATRA_HEADING_CLASS =
  "text-[20px] font-bold uppercase leading-snug tracking-[0.04em] text-[#C8321D] sm:text-[23px]";

const NAKSHATRA_SUBHEADING_CLASS =
  "text-[14px] font-bold uppercase tracking-[0.08em] text-[#8A6A2F] sm:text-[15px]";

const RITUAL_CARD_CLASS =
  "rounded-sm border border-[#E4DDF2] bg-[#F7F4FB] px-5 py-5 sm:px-6";

interface NakshatraArticleContent {
  intro?: string;
  details?: ReadonlyArray<{ field: string; value: string }>;
  shlokaHeading?: string;
  sanskritBold?: boolean;
  shlokaDivider?: boolean;
  shlokas?: ReadonlyArray<{
    sanskrit: ReadonlyArray<string>;
    transliteration: ReadonlyArray<string>;
    translation: string;
  }>;
  merits?: string;
  shadow?: string;
  family?: string;
  padaDoshaHeading?: string;
  padaDosha?: ReadonlyArray<string>;
  pariharaDana?: string;
  pilgrimageHeading?: string;
  pilgrimageTemple?: string;
}

type NakshatraId = (typeof NAKSHATRA_TOC_ENTRIES)[number]["id"];

// Section headings that need exact source wording rather than the generated
// uppercase form. The normal-case utility is applied when an override exists.
const NAKSHATRA_SECTION_HEADING_OVERRIDES: Partial<
  Record<NakshatraId, string>
> = {
  "nakshatra-02-bharani": "2. Bharani Nakṣatra (भरणी)",
  "nakshatra-03-krittika": "3. Krittika Nakṣatra (कृत्तिका)",
  "nakshatra-04-rohini": "4. Rohini Nakṣatra (रोहिणी)",
  "nakshatra-05-mrigashira": "5. Mrigashira Nakṣatra (मृगशीर्ष)",
  "nakshatra-06-ardra": "6. Ardra Nakṣatra (आर्द्रा)",
  "nakshatra-07-punarvasu": "7. Punarvasu Nakṣatra (पुनर्वसु)",
  "nakshatra-08-pushya": "8. Pushya Nakṣatra (पुष्य)",
  "nakshatra-09-ashlesha": "9. Ashlesha Nakṣatra (आश्लेषा)",
  "nakshatra-10-magha": "10. MAGHA NAKṢATRA (मघा)",
  "nakshatra-11-purva-phalguni": "11. PURVA PHALGUNI NAKṢATRA (पूर्वफल्गुनी)",
  "nakshatra-12-uttara-phalguni": "12. Uttara Phalguni Nakṣatra (उत्तराफाल्गुनी)",
  "nakshatra-13-hasta": "13. Hasta Nakṣatra (हस्त)",
  "nakshatra-14-chitra": "14. Chitra Nakṣatra (चित्रा)",
  "nakshatra-15-swati": "15. Swati Nakshatra (स्वाती)",
  "nakshatra-16-vishakha": "16. Vishakha Nakshatra (विशाखा)",
  "nakshatra-17-anuradha": "17. Anuradha Nakshatra (अनुराधा)",
  "nakshatra-18-jyeshtha": "18. JYESHTHA NAKSHATRA (ज्येष्ठा)",
  "nakshatra-19-mula": "19. MULA NAKSHATRA (मूल)",
  "nakshatra-20-purva-ashadha": "20. Purva Ashadha Nakṣatra (पूर्वाषाढा)",
  "nakshatra-21-uttara-ashadha": "21. Uttara Ashadha Nakṣatra (उत्तराषाढा)",
  "nakshatra-22-shravana": "22. SHRAVANA NAKṢATRA (श्रवण)",
  "nakshatra-23-dhanishta": "23. DHANIṢṬHA NAKṢATRA (धनिष्ठा)",
  "nakshatra-24-shatabhisha": "24. SHATABHISHA NAKṢATRA (शतभिषज्)",
  "nakshatra-25-purva-bhadrapada": "25. Purva Bhadrapada Nakṣatra (पूर्वभाद्रपदा)",
  "nakshatra-26-uttara-bhadrapada": "26. Uttara Bhadrapada Nakṣatra (उत्तरभाद्रपदा)",
  "nakshatra-27-revati": "27. Revati Nakṣatra (रेवती)",
};

// The table of contents is generated from the same section data that renders
// the article below, so its links always match the real heading anchor IDs.
const TABLE_OF_CONTENTS_ITEMS = NAKSHATRA_TOC_ENTRIES.map((entry) => ({
  id: entry.id,
  label: `${entry.number}. ${entry.englishName} (${entry.devanagariName})`,
}));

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
          "प्रियभूषणः सुरूपः सुभगो दक्षोऽश्विनीषु मतिमांश्च ।",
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
          "योषाविभूषात्मजभूरितोषः स्यादश्विनो जन्मनि मानवस्य ॥१॥",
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
  "nakshatra-02-bharani": {
    intro: "Yama’s star: the bearer, the one who carries what others cannot.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "13°20′–26°40′ Aries · Lord Śukra · Deity Yama",
      },
      { field: "Planetary Lord (Graha)", value: "Venus" },
      {
        field: "Presiding Deity (Adhidevatā)",
        value: "Yama / Durga",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Amla / Indian Gooseberry (Nelli)",
      },
      { field: "Sacred Bird (Pakṣi)", value: "Crow (Kākam)" },
      { field: "Animal Totem (Yoni)", value: "Elephant (Male)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Earth (Pṛthvi)",
      },
      { field: "Gaṇa (Temperament)", value: "Manushya" },
      { field: "Nāḍi (Physiological Humor)", value: "Madhya" },
      { field: "Rajju (Compatibility Meridian)", value: "Uru Rajju" },
    ],
    shlokaHeading: "॥ संस्कृत श्लोक: ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["कृतनिश्चयसत्यारुग् दक्षः सुखितश्च भरणीषु ।"],
        transliteration: [
          "kṛtaniścayasatyārug dakṣaḥ sukhitaśca bharaṇīṣu |",
        ],
        translation:
          "Firm in resolve, truthful, free from disease, capable and happy — such is the man born in Bharani.",
      },
      {
        sanskrit: [
          "सदापकीर्तिर्हि महापवादैर् नाना विनोदैश्च विनीतकालः ।",
          "जलातिभीरुश्चपलः खलश्च मायी प्रणीतो भरणीभजातः ॥२॥",
        ],
        transliteration: [
          "sadāpakīrtirhi mahāpavādair nānā vinodaiśca vinītakālaḥ |",
          "jalātibhīruścapalaḥ khalaśca māyī praṇīto bharaṇībhajātaḥ ॥2॥",
        ],
        translation:
          "Ever ill-famed through great scandal, passing his time in idle amusements; intensely afraid of water, fickle, wicked, and deceitful.",
      },
    ],
    merits:
      "What he undertakes, he finishes — firm of purpose. His word can be pledged on.\n\nFree from disease (the commentary glosses aruk as “without ailment”), capable in action, and cheerful, so he lifts the spirits of those around him.",
    shadow:
      "No fault is recorded. The shadow: resolution becomes rigidity, truthfulness becomes harsh judgment; Yama’s son endures everything himself and despises those who cannot, and will not rest even when the family begs him to.",
    family:
      "He is the family’s backbone — truthful with his own household, healthy, and unshakeable in a crisis; nothing is hidden from him and nothing defeats him. The shadow: severity. He measures his kin by his own standard of endurance and is slow to forgive a failure.",
    padaDoshaHeading:
      "Vakya Pada Dosa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: [
      "The first pada is without dosha.",
      "If born in the second pada, there is dosha.",
      "The third pada gives great suffering.",
      "If born within the first 8 nazhigai of the 4th pada, the mother’s health will be affected.",
    ],
    pariharaDana:
      "As a shanti for this, abhisheka and aradhana should be offered to Durga or Kali. Gold, or a buffalo, may be given in dana.",
    pilgrimageTemple:
      "Those born in this star, if they go to Pattisvaram and worship Durga, will grow in prosperity.",
  },
  "nakshatra-03-krittika": {
    intro: "Agni’s flame: the fire that cuts, cooks, and consumes.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "26°40′ Aries–10° Taurus · Lord Sūrya · Deity Agni",
      },
      { field: "Planetary Lord (Graha)", value: "Sun" },
      {
        field: "Presiding Deity (Adhidevatā)",
        value: "Agni / Murugan",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Cluster Fig (Athi)",
      },
      { field: "Sacred Bird (Pakṣi)", value: "Peacock (Mayil)" },
      { field: "Animal Totem (Yoni)", value: "Goat (Female)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Earth (Pṛthvi)",
      },
      { field: "Gaṇa (Temperament)", value: "Rakshasa" },
      { field: "Nāḍi (Physiological Humor)", value: "Antya" },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Udara Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोक: ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["बहुभुक्परदाररतस्तेजस्वी कृत्तिकासु विख्यातः ।"],
        transliteration: ["bahubhukparadararatastejasvi kṛttikāsu vikhyātaḥ |"],
        translation:
          "A great eater, given to other men’s wives, radiant — renowned is the man born in Kṛttikā.",
      },
      {
        sanskrit: [
          "क्षुधाधिकः सत्यधनैर्विहीनो वृथाटनोत्पन्नमतिः कृतघ्नः ।",
          "कठोरवाग् गर्हितकर्मकृत् स्याच्चेत्कृत्तिका जन्मनि यस्य जन्तोः ॥३॥",
        ],
        transliteration: [
          "kṣudhādhikaḥ satyadhanairvihīno vṛthāṭanotpannamatiḥ kṛtaghnaḥ |",
          "kaṭhoravāg garhitakarmakṛt syāccetkṛttikā janmani yasya jantoḥ ||3||",
        ],
        translation:
          "Excessively hungry, devoid of true wealth, his mind given to aimless wandering, ungrateful, harsh of speech, and given to blameworthy deeds.",
      },
    ],
    merits:
      "Tejasvi — a radiant, forceful personality that commands a room; vikhyata — renowned, he makes a name his family can carry with pride.",
    shadow:
      "Bahubhuk — a great eater: appetite for food, comfort and pleasure in all things.\n\nParadaratah — attached to other men’s wives: the verse states infidelity plainly.\n\nAgni’s fire, uncontrolled, consumes what it should only warm.",
    family:
      "Fame and vitality — his name opens doors for his household, and his energy is the engine that drives them forward. The shadow: appetite and affairs. Indulgence drains the home, and a wandering eye poisons the marriage on which the family rests.",
    padaDoshaHeading:
      "Vakya Pada Dosa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: [
      "The first two padas are without dosha.",
      "If born in the other two padas, the parents will have hardships and obstacles.",
    ],
    pariharaDana: "Goat dāna is excellent.",
    pilgrimageTemple:
      "Giving a goat in dāna is excellent. Surya aradhana, and worship of the Agni linga of Arunachaleshwara at Thiruvannamalai, will give peace of mind and material prosperity.",
  },
  "nakshatra-04-rohini": {
    intro:
      "The Moon’s beloved station, radiant over Aldebaran — the favourite wife.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "10°–23°20′ Taurus · Lord Candra · Deity Prajapati",
      },
      { field: "Planetary Lord (Graha)", value: "Moon" },
      {
        field: "Presiding Deity (Adhidevatā)",
        value: "Prajapati (Brahma) / Krishna",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Jamun / Java Plum (Naval)",
      },
      { field: "Sacred Bird (Pakṣi)", value: "Owl (Anthai)" },
      { field: "Animal Totem (Yoni)", value: "Serpent (Male)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Earth (Prithvi)",
      },
      { field: "Gaṇa (Temperament)", value: "Manushya" },
      { field: "Nāḍi (Physiological Humor)", value: "Antya" },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Kanta Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोक: ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["रोहिण्यां सत्यसुचिः प्रियवादः स्थिरमतिः सुरूपश्च ।"],
        transliteration: [
          "rohiṇyāṃ satyasuçiḥ priyamvadaḥ sthiramatih surūpaśca |",
        ],
        translation:
          "Truthful, pure, sweet of speech, steady of mind and handsome — such is the man born in Rohiṇī.",
      },
      {
        sanskrit: [
          "धर्मकर्मकुशलः कृषीवलश्चारुशीलविलसत्कलेवरः ।",
          "वाग्विलासकलिताखिलाशयो रोहिणी भवति यस्य जन्मम् ॥४॥",
        ],
        transliteration: [
          "dharmakarmakuśalaḥ kṛṣīvalaś cāruśīlavilasatkalevaraḥ |",
          "vāgvilāsakalitākhilāśayo rohiṇī bhavati yasya janmam ||4||",
        ],
        translation:
          "Skilled in works of dharma, a cultivator of graceful disposition and charming form, who reveals his every intent through the charm of his speech.",
      },
    ],
    merits:
      "Truthful; pure — the commentary glosses him as one who performs the purity prescribed by scripture; sweet of speech; steady of mind; handsome. Rohiṇī gives the roundest set of domestic virtues in the whole zodiac.",
    shadow:
      "No fault is recorded. The shadow: steadiness hardens into stubbornness, purity into a rigid standard applied to everyone else; the Moon’s favourite is possessive of those he loves, and his moods move in phases beneath the calm.",
    family:
      "The kindest family star there is: truthful, pure, gentle in speech, steady and good to look upon — his household is peaceful, well-kept, and its members are spoken to kindly. The shadow: possessiveness. He holds wife and children close, rules by silence more than speech, and takes their independence as an offence.",
    padaDoshaHeading:
      "Vakya Pada Dosa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: [
      "The first pada causes dosha to the child and to the maternal uncle.",
      "The second pada causes dosha to the father.",
      "The third pada causes dosha to the mother.",
      "The fourth pada is ordinary.",
      "Even so, there is dosha in all four padas, and the texts also declare danger to the maternal uncle.",
    ],
    pariharaDana:
      "Therefore, according to each person’s means, shanti homas should be performed, and silver should be given in dana.",
    pilgrimageTemple:
      "Those born in this star, if they worship the Brahma linga opposite the Brahma tirtha in the temple of Arunachaleshwara at Thiruvannamalai, may obtain abundant wealth and full knowledge.",
  },
  "nakshatra-05-mrigashira": {
    intro:
      "The deer’s head of the moon god — watchful, restless, quick to start.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "23°20′ Taurus–6°40′ Gemini · Lord Mangala · Deity Soma",
      },
      { field: "Planetary Lord (Graha)", value: "Mars" },
      {
        field: "Presiding Deity (Adhidevatā)",
        value: "Soma (Moon God) / Chandrasekhara",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Black Cutch / Ebony (Karungali)",
      },
      { field: "Sacred Bird (Pakṣi)", value: "Hen / Rooster (Kozhi)" },
      { field: "Animal Totem (Yoni)", value: "Serpent (Female)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Earth (Prithvi)",
      },
      { field: "Gaṇa (Temperament)", value: "Deva" },
      { field: "Nāḍi (Physiological Humor)", value: "Madhya" },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Siro Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोक: ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["चपलश्चतुरो भीरुः पटुरुत्साही धनी मृगो भोगी ।"],
        transliteration: [
          "capalaścāturo bhīruḥ paṭurutsāhī dhanī mṛge bhogī |",
        ],
        translation:
          "Restless, clever, timid, eloquent, full of zeal, wealthy and pleasure-loving — such is the man born in Mṛgaśirā.",
      },
      {
        sanskrit: [
          "शरासनाभ्यासरतो विनीतः सदानुरक्तो गुणिनां गणेषु ।",
          "भोक्ता नृपस्नेहभरेण पूर्णः सन्मार्गवृत्तो मृगजातजन्मा ॥५॥",
        ],
        transliteration: [
          "śarāsanābhyāsarato vinītaḥ sadānurakto guṇināṃ gaṇeṣu |",
          "bhoktā nṛpasnehabhareṇa pūrṇaḥ sanmārgavṛtto mṛgajātajanmā ||5||",
        ],
        translation:
          "Devoted to the practice of archery/weapons, humble, ever drawn to the company of the virtuous; enjoying royal favor and walking the righteous path.",
      },
    ],
    merits:
      "Clever (catura), eloquent and skilful (paṭu), full of zeal (utsāhi), and wealthy (dhani) — the deer’s head is quick, and the purse follows the quickness.",
    shadow:
      "Capala — restless and fickle; bhīru — timid; bhogī — pleasure-loving. The deer starts at every sound and runs before it thinks.",
    family:
      "He provides: clever, eager and silver-tongued, he wins wealth and speaks well for his household. The shadow: in a crisis he may bolt where his family needs him to stand; fickleness moves his affections from one thing to the next, and pleasure-taking spends what zeal earns.",
    padaDoshaHeading:
      "Vakya Pada Dosa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: ["All four padas are without dosha."],
    pariharaDana:
      "Observing the full-moon (Paurnami) fast, archana to the Moon, and dāna of rice/milk.",
    pilgrimageTemple:
      "Those born in this star, if they keep the pournami vrata and worship the Moon, may obtain all forms of prosperity. Going to Tingalur and worshipping there will bring even lingering troubles to an end.",
  },
  "nakshatra-06-ardra": {
    intro: "Rudra’s star, wet with the storm — the teardrop and the lightning.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "6°40′–20° Gemini · Lord Rāhu · Deity Rudra",
      },
      { field: "Planetary Lord (Graha)", value: "Rahu" },
      {
        field: "Presiding Deity (Adhidevatā)",
        value: "Rudra / Shiva",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Red Ebony (Chenk arungali)",
      },
      {
        field: "Sacred Bird (Pakṣi)",
        value: "Great Crested Grebe (Andril)",
      },
      { field: "Animal Totem (Yoni)", value: "Dog (Female)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Water (Appu)",
      },
      { field: "Gaṇa (Temperament)", value: "Manushya" },
      { field: "Nāḍi (Physiological Humor)", value: "Adi" },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Kanta Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोक: ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["शाठगर्वितः कृतघ्नो हिंस्रः पापश्च रौद्रक्षे ।"],
        transliteration: [
          "śāṭhagarvitaḥ kṛtaghno hiṃsraḥ pāpaśca raudrakṣe |",
        ],
        translation:
          "Cunning, proud, ungrateful, cruel and sinful — such is the man born in Ārdrā.",
      },
      {
        sanskrit: [
          "क्षुधाधिकः रूक्षशरीरकान्तिर् बन्धुप्रियः कोपयुतः कृतघ्नः ।",
          "प्रसूतिकाले च भवेत् किल आर्द्रा दयार्द्रचेता न भवेनमनुष्यः ॥६॥",
        ],
        transliteration: [
          "kṣudhādhiko rūkṣaśarīrakāntir bandhupriyaḥ kopayutaḥ kṛtaghnaḥ |",
          "prasūtikāle ca bhavet kila ārdrā dayārdracetā na bhavenmanuṣyaḥ ||6||",
        ],
        translation:
          "Excessively hungry, of harsh bodily lustre, fond of kin yet prone to anger and ingratitude; one born under Ārdrā is not tender-hearted.",
      },
    ],
    merits:
      "The verse records none. The classical balance: Rāhu’s resourcefulness will do what others will not, and Rudra’s bolt, once bound to dharma, defends his own fiercely.",
    shadow:
      "All shadow: śāṭha — treacherous, turning from the duties others trust him with; garvita — proud; kṛtaghna — ungrateful to the very people who helped him; hiṃsra — cruel; pāpa — bent to sin. The old verse the commentary quotes defines the śāṭha: “dear in mind, dear in speech, but opposite in deed.”",
    family:
      "The hardest star for a household: ingratitude wounds those who raised him, cruelty frightens those who depend on him, and Rāhu’s deceit leaves trust thin inside the home. What positive there is — when his fierce energy is bound to dharma he will destroy any outsider who threatens his family; but his own kin live under an unquiet sky.",
    padaDoshaHeading:
      "Vakya Pada Dosa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: [
      "The first three padas are without dosha.",
      "If born within the first 8 nazhigai of the 4th pada, there is danger to the mother.",
      "Those of this star who were born on a Tuesday or a Thursday, if they recite the Vishnu Sahasranama and do Rudra japa, may obtain a long life.",
    ],
    pariharaDana:
      "For that danger to the mother, cow’s ghee should be given in dana.",
    pilgrimageTemple:
      "On Tuesdays or Thursdays, recitation of the Viṣṇu Sahasranāma, Rudra japa and darśan of Naṭarāja at Chidambaram will grant long life.",
  },
  "nakshatra-07-punarvasu": {
    intro:
      "Aditi’s star: the return of the light — the bow and quiver that never stays empty.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "20° Gemini–3°20′ Cancer · Lord Guru · Deity Aditi",
      },
      { field: "Planetary Lord (Graha)", value: "Jupiter" },
      {
        field: "Presiding Deity (Adhidevatā)",
        value: "Aditi / Rama",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Bamboo (Moongil)",
      },
      { field: "Sacred Bird (Pakṣi)", value: "Swan (Annam)" },
      { field: "Animal Totem (Yoni)", value: "Cat (Female)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Water (Appu)",
      },
      { field: "Gaṇa (Temperament)", value: "Deva" },
      { field: "Nāḍi (Physiological Humor)", value: "Adi" },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Udara Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोक: ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: [
          "दान्तः सुखी सुशीलो दुर्मेधा रोगभाक्पिपासुः । अल्पेन च सन्तुष्टः पुनर्वसु जायते मनुजः ।",
        ],
        transliteration: [
          "Dāntaḥ sukhī suśīlo durmedhā rogabhākpipāsuśa | alpena ca santuṣṭaḥ punarvasau jāyate manu jaḥ |",
        ],
        translation:
          "Self-controlled, happy, well-mannered, yet dull of intellect, ailing and thirst-prone, content with little — such a man is born in Punarvasu.",
      },
      {
        sanskrit: [
          "प्रभूतमित्रः कृतशास्त्रयत्नः सद्रत्नचामीकरभूषणाढ्यः । दाता धरित्रीवसुभिः समेतः पुनर्वसुर्यस्य भवेत्प्रसूता ॥७॥",
        ],
        transliteration: [
          "prabhāmitraḥ kṛtāśastrayatnaḥ sadratnābhikārabhūṣaṇāḍhyaḥ | dātā dharitrīvasubhiḥ sametaḥ punarvasuryaśya bhavetprasūtā ||7||",
        ],
        translation:
          "Rich in friends, earnest in the study of scripture, adorned with ornaments of jewels and gold; generous, endowed with land and wealth.",
      },
    ],
    merits:
      "Dānta — self-controlled, patient through hardship (the commentary: he endures the aches of austerity); sukhī — contented; suśīla — good-natured and modest; alpena tuṣṭaḥ — content with little, he does not prey on others.",
    shadow:
      "Stated in the verse itself: durmedhā — dull of intellect (the commentary’s jaḍa-prāya, “nearly stupid”); rogabhāk — a body subject to illness; pipāsu — thirst and discomfort. His peace is bought with clarity.",
    family:
      "Gentle and undemanding — he quarrels little, wants little, and bears hardship without complaint; modest and well-mannered with his kin, he is easy to live beside. The shadow: ill health makes him a burden rather than a support at times, dullness means trouble reaches him before he sees it, and contentment can settle into doing nothing at all.",
    padaDoshaHeading:
      "Vakya Pada Dosa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: ["All four padas are without dosha."],
    pariharaDana:
      "Worship of the Sun, and dāna of a yellow cloth/chickpeas.",
    pilgrimageTemple:
      "For those born in this star, Surya aradhana is especially excellent. Worship of the Surya linga of Arunachaleshwara at Thiruvannamalai will bestow great fame and wealth.",
  },
  "nakshatra-08-pushya": {
    intro:
      "The nourisher: the cow’s udder and the lotus, Bṛhaspati’s own star.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "3°20′–16°40′ Cancer · Lord Śani · Deity Bṛhaspati",
      },
      { field: "Planetary Lord (Graha)", value: "Saturn" },
      {
        field: "Presiding Deity (Adhidevatā)",
        value: "Brihaspati / Dakshinamurthy",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Sacred Fig / Peepal (Arasa Maram)",
      },
      {
        field: "Sacred Bird (Pakṣi)",
        value: "Cormorant / Sea Crow (Neerkkakkam)",
      },
      { field: "Animal Totem (Yoni)", value: "Goat (Male)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Water (Appu)",
      },
      { field: "Gaṇa (Temperament)", value: "Deva" },
      { field: "Nāḍi (Physiological Humor)", value: "Madhya" },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Uru Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोक: ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: [
          "शान्तात्मा सुभगः पण्डितो धनी धनसम्भृतः पुष्ये ।",
        ],
        transliteration: [
          "śāntātmā subhagaḥ paṇḍito dhani dhanasambhṛtaḥ puṣye |",
        ],
        translation:
          "Peaceful of soul, fortunate, learned, wealthy and richly provided — such is the man born in Puṣya.",
      },
      {
        sanskrit: [
          "प्रसन्नगात्रः पितृमातृभक्तः स्वधर्मसक्तो विनयाभियुक्तः ।",
          "भवेनमनुष्यः खलु पुष्यजन्मा सम्माननानाधनवाहनाढ्यः ॥८॥",
        ],
        transliteration: [
          "prasannagātraḥ pitṛmātṛbhaktaḥ svadharmasakto vinayābhiyuktaḥ |",
          "bhavenmanuṣyaḥ khalu puṣyajanmā sanmānānā dhanavāhanāḍhyaḥ ||8||",
        ],
        translation:
          "Of pleasing form, devoted to father and mother, steadfast in his own dharma and endowed with humility; honoured by the virtuous and rich in wealth and conveyances.",
      },
    ],
    merits:
      "Śāntātmā — peaceful, with the senses mastered; subhaga — fortunate and dear to people; paṇḍita — learned (the commentary: one who knows the meaning of the scriptures); dhanasambhṛta — richly provided, never without means.",
    shadow:
      "No fault is recorded. The shadow: Śani’s slowness — the peaceful, learned man becomes ponderous and over-cautious, and ease hardens into inertia; he is so deliberate that the family waits on him.",
    family:
      "The nourisher — he teaches and provides, and a fortunate, beloved head of household keeps children beneath a father who knows the scriptures and never loses his calm. The shadow: slowness and melancholy. Opportunities pass while he deliberates, and his calm can be mistaken for indifference to what they need.",
    padaDoshaHeading:
      "Vakya Pada Dosa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: [
      "The first pada causes suffering to the maternal uncle.",
      "The middle portion of the second pada, and the third pada, cause suffering to the parents.",
      "The fourth pada is without dosha.",
      "If a male child is born in the second pada with Karka lagna, it causes danger to the father. (This finder does not compute the lagna.)",
      "If a female child is born at night, there is harm to the mother.",
    ],
    pariharaDana:
      "As a parihara for this, a cow should be given in dana.",
    pilgrimageTemple:
      "For those born in this star, it is excellent to keep worshipping Dakshinamurti or Hayagriva.",
  },
  "nakshatra-09-ashlesha": {
    intro:
      "The serpent’s embrace: the coiled nāga of the deep, guardian of what is hidden.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "16°40′–30° Cancer · Lord Budha · Deity the Nagas",
      },
      { field: "Planetary Lord (Graha)", value: "Mercury" },
      {
        field: "Presiding Deity (Adhidevata)",
        value: "The Nagas (Sarpa / Adisesa)",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Alexandrian Laurel / Punnai (Punnaga Vṛkṣam)",
      },
      {
        field: "Sacred Bird (Pakṣī)",
        value: "Brahminy Kite / Chemparunthu (Garuda Pakṣi)",
      },
      { field: "Animal Totem (Yoni)", value: "Cat (Male)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Water (Jala / Āpas)",
      },
      { field: "Gaṇa (Temperament)", value: "Rakshasa" },
      { field: "Nāḍi (Physiological Humor)", value: "Antya" },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Pada Rajju",
      },
    ],
    shlokaHeading: "|| संस्कृत श्लोकः ||",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["शठसर्वभक्षपापः कृतघ्नधूर्तश्च भुजङ्गे ।"],
        transliteration: [
          "ṣāṭhasarvabhakṣapaḥ kṛtaghnadhūrtaśca bhujaṅge |",
        ],
        translation:
          "Treacherous, grasping, sinful, ungrateful and a rogue — such is the man born in Āśleṣā.",
      },
      {
        sanskrit: [
          "वृथाटनः स्यादतिदुष्टचेष्टः कष्टप्रदश्चापि वृथा जनानाम् ।",
          "सार्पे सदर्थो हि वृथार्पितार्थः कन्दर्पसन्तप्तमना मनुष्यः ॥९॥",
        ],
        transliteration: [
          "vṛthāṭanaḥ syādatiduṣṭaceṣṭaḥ kaṣṭapradaścāpi vṛthā janānām |",
          "sārpe sadartho hi vṛthārpitārthaḥ kandarpasantaptamanā manuṣyaḥ ||9||",
        ],
        translation:
          "Given to aimless wandering, of utterly wicked conduct, causing needless distress to others; squandering good wealth and tormented in mind by desire.",
      },
    ],
    merits:
      "The verse records none. The classical balance: the serpent’s penetration sees what others miss; his secrecy can shield the household’s affairs, and his hoarding — the commentary glosses sarvabhakṣa as “collecting” — keeps the family’s property intact for hard years.",
    shadow:
      "All shadow: ṣāṭha — treacherous; sarvabhakṣa — grasping, gathering everything he can; pāpa — bent to sin; kṛtaghna — ungrateful to his benefactors; dhūrta — a rogue skilled in deceiving others.",
    family:
      "Deceit and ingratitude corrode the household: he hides things from his own kin, so the family never quite knows him, and what he hoards is joy withheld. The positive is narrow — caution guards the family’s wealth and his insight warns of hidden enemies — but the price is trust.",
    padaDoshaHeading:
      "Vakya Pada Dosa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: [
      "The first pada is ordinary.",
      "The second pada is dosha to the child and to the father.",
      "The third pada is harm to the mother.",
      "The fourth pada gives suffering to the child and to the father.",
    ],
    pariharaDana:
      "For this, graha shanti, japa and dana must be done. For a child born in the fourth pada, an ayush homa should also be performed, and giving cloth and anna dana to the poor is very necessary.",
    pilgrimageTemple:
      "Those of this star, if they worship Sarpesvara, will receive good results. Going to Srikalahasti and Tirunagesvaram to worship is excellent.",
  },
  "nakshatra-10-magha": {
    intro:
      "The royal throne of Leo, the seat of the ancestors — Regulus, the little king.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "0°–13°20′ Leo · Lord Ketu · Deity the Pitṛs",
      },
      { field: "Planetary Lord (Graha)", value: "Ketu" },
      {
        field: "Presiding Deity (Adhidevata)",
        value: "The Pitris (Ancestors) / Surya",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Banyan Tree (Aala Maram)",
      },
      {
        field: "Sacred Bird (Pakṣi)",
        value: "Male Eagle (Aan Kazhugu)",
      },
      { field: "Animal Totem (Yoni)", value: "Rat (Male)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Water (Appu)",
      },
      { field: "Gaṇa (Temperament)", value: "Rakshasa" },
      { field: "Nāḍi (Physiological Humor)", value: "Antya" },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Pada Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोकः ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: [
          "बहुभृत्यधनो भोगी सुरपितृभक्तो महोद्यमः पित्र्ये ।",
        ],
        transliteration: [
          "bahubhṛtyadhano bhogī surapitṛbhakto mahodyamaḥ pitrye |",
        ],
        translation:
          "With many servants and much wealth, pleasure-loving, devoted to the gods and the ancestors, and of great endeavour — such is the man born in Magha.",
      },
      {
        sanskrit: [
          "कठोरचित्तः पितृभक्तियुक्तस्त तीव्रस्वभावस्त्वनघविद्यः ।",
          "चेज्जन्मभं यस्य मघा अनघः सन्मतिः सदरातिविघातदक्षः ॥१०॥",
        ],
        transliteration: [
          "kaṭhoracittaḥ pitṛbhaktiyuktas tīvrasvabhāvastvanaghavidyaḥ |",
          "cejjanmabhaṃ yasya maghā anaghaḥ sanmatiḥ saddarātivighātadakṣaḥ [10]",
        ],
        translation:
          "Hard-willed, devoted to his father, of intense nature and pure learning; if the birth-star is Magha — sinless, right-minded, ever skilled at overcoming enemies.",
      },
    ],
    merits:
      "Many servants and much wealth — he supports a large household of dependents; devoted to the gods and the ancestors, so the family’s rituals, śrāddha and elders are maintained; mahodyama — great endeavour carries it all.",
    shadow:
      "Bhogi — pleasure-loving: luxury and indulgence eat into what endeavour earns.\nThe shadow of the throne: pride of ancestry — Magha expects deference simply for being who he is.",
    family:
      "The ancestral line stands because of him: the pitrs are fed, the family’s rites and reputation are kept, and many mouths are clothed from his wealth. The shadow: pleasure-spending and pride. He rules his own house like a throne-room, and wants reverence more than he gives affection.",
    padaDoshaHeading:
      "Vakya Pada Dosha Rules & Timing (Vakya Pada Dosha)",
    padaDosha: [
      "The first pada causes loss of wealth to the child’s father for five months from the birth.",
      "The second and fourth padas have a little dosha.",
      "If a male child is born in the third pada, it causes dosha to the father; if a female child, to the mother.",
    ],
    pariharaDana:
      "Abhisheka and aradhana to Isvara, graha shantis, and dana may be performed.",
    pilgrimageHeading: "Pilgrimage Temple (Parihara Sthalam)",
    pilgrimageTemple:
      "Those of this star should worship the pitri-devatas without fail; worship at the holy places Tirukkadaiyur, Srivanchiyam, Tirumeeyachur and Tiruppainneeli also brings great benefit.",
  },
  "nakshatra-11-purva-phalguni": {
    intro:
      "Bhaga’s share — the front legs of the bed, the first half of marital fortune.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "13°20′–26°40′ Leo · Lord Śukra · Deity Bhaga",
      },
      { field: "Planetary Lord (Graha)", value: "Venus" },
      {
        field: "Presiding Deity (Adhidevata)",
        value: "Bhaga / Andal",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Flame of the Forest (Purusa / Palasa)",
      },
      {
        field: "Sacred Bird (Pakṣi)",
        value: "Female Eagle (Pen Kazhugu)",
      },
      { field: "Animal Totem (Yoni)", value: "Rat (Female)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Fire (Teyu)",
      },
      { field: "Gaṇa (Temperament)", value: "Manushya" },
      { field: "Nāḍi (Physiological Humor)", value: "Madhya" },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Uru Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोकः ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["प्रियवाग्दाता द्युतिमानटनो नृपसेवको भाग्ये ।"],
        transliteration: [
          "priyavāgdāta dyutimānatano nṛpasevako bhagye |",
        ],
        translation:
          "Sweet of speech, a giver, radiant, ever-toiling and devoted to the king’s service — such is the man born in Pūrvā Phalgunī.",
      },
      {
        sanskrit: [
          "शूरस्त्यागी साहसी भूरिभर्ता कामातुरो’पि स्याच्छिरालो’तिदक्षः ।",
          "धूर्तः क्रूरो’त्यन्तसञ्ज्ञातगर्वः पूर्वाफाल्गुन्यस्ति चेज्जन्मकाले ॥११॥",
        ],
        transliteration: [
          "śūrastyāgī sahasī bhīrubhartā kāmāturo'pi svāccharālo'tidakṣaḥ |",
          "dhūrtaḥ krūro'tyantasañjātagarvaḥ pūrvāphalgunyasti cejjanmakāle [11]",
        ],
        translation:
          "Brave, generous, bold, supporter of many, yet passion-driven and exceedingly clever; cunning, cruel, and conspicuously proud.",
      },
    ],
    merits:
      "Priyavāk — speech that pleases; dātā — a generous giver; dyutimān — radiant, of lovely complexion; aṭana — ever toiling (the commentary: fond of exertion); nṛpasevaka — devoted to service, loyal and dutiful to those he works for.",
    shadow:
      "None stated. The shadow: the toiler never rests — service to patrons keeps him from home, and Bhaga’s love of pleasure alternates with overwork until neither is enjoyed.",
    family:
      "A charming, generous husband: he gives readily, speaks gently, and looks upon his wife with Bhaga’s blessing, so the marriage itself is fortunate. The shadow: absence. Work and toil keep him away — he may be more devoted to his employers than to his household, giving to everyone except the people waiting at home.",
    padaDoshaHeading:
      "Vakya Pada Dosha Rules & Timing (Vakya Pada Dosha)",
    padaDosha: ["All four padas have a little dosha."],
    pariharaDana:
      "As a parihara for this, rudrabhisheka is excellent.",
    pilgrimageHeading: "Pilgrimage Temple (Parihara Sthalam)",
    pilgrimageTemple:
      "Those of this star, if they recite the Aruṇam (the Aruṇa Praśna) or the Mahāsāram, and if they read the Aditya Hridayam every day and worship the Sun, it will be beneficial.",
  },
  "nakshatra-12-uttara-phalguni": {
    intro:
      "The latter red one — the four legs of the bed; Aryaman, god of patronage, gives his favours.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "26°40′ Leo–10° Virgo · Lord Surya · Deity Aryaman",
      },
      { field: "Planetary Lord (Graha)", value: "Sun" },
      {
        field: "Presiding Deity (Adhidevatā)",
        value: "Aryaman / Mahalakshmi",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Oleander / Red Fig (Arali)",
      },
      {
        field: "Sacred Bird (Pakṣī)",
        value: "Blue Rock Pigeon (Kiluvai)",
      },
      { field: "Animal Totem (Yoni)", value: "Cow (Male)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Fire (Teyu)",
      },
      { field: "Gaṇa (Temperament)", value: "Manushya" },
      { field: "Nāḍi (Physiological Humor)", value: "Adi" },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Udara Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोकः ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["सुभगो विद्यात्तधनो भोगी सुखभाग्द्वितीयफल्गुन्याम् ।"],
        transliteration: [
          "subhago vidyādhano bhogī sukhabhāgbhavati phalgunyām |",
        ],
        translation:
          "Fortunate, wealthy through learning, pleasure-loving and partaking of happiness — such is the man born in Uttara Phalguni.",
      },
      {
        sanskrit: [
          "दाता दयालुः सुतरां सुशीलो विशालकीर्तिर्नृपतॆ प्रधानः ।",
          "धीरो नरो’त्यन्तमृदुर् नरः स्याच्चेदुत्तराफाल्गुनिका प्रसूतौ ॥१२॥",
        ],
        transliteration: [
          "datā dayāluḥ sutaraṁ suśīlo viśālakīrtir nṛpate pradhānaḥ |",
          "dhīro naro'tyantamdur naraḥ syacceduttaraphalgunikā prasatau ||12||",
        ],
        translation:
          "Generous, compassionate, exceedingly good-natured, of wide renown and foremost among royal counselors; steady and exceedingly gentle.",
      },
    ],
    merits:
      "Subhaga — fortunate and dear to people; vidyādhana — wealth won through learning (the commentary: the wealth that learning attains); bhogī — a partaker of enjoyments; sukhabhāg — happy, free from misery.",
    shadow:
      "No fault is recorded. The shadow: love of ease — contentment with comfort outruns effort, and enjoyment can outlive the discipline that paid for it.",
    family:
      "Learned fortune: both culture and money enter the house, the home is pleasant, enjoyment is shared, and Aryaman’s patronage brings good friends and benefactors to the family’s door. The shadow: he may rest on fortune and let others carry the load, growing soft exactly where his family needs strength.",
    padaDoshaHeading:
      "Vākya Pāda Doṣa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: [
      "If a child is born within the first two nāzhigai of the first pada, then if male there is dosha to the father, and if female to the mother. This lasts for two months.",
      "The second and third padas are ordinary.",
      "The fourth pada causes dosha to the father’s brothers.",
    ],
    pariharaDana:
      "As a parihara for the fourth-pada result, oil should be given in dana.",
    pilgrimageTemple:
      "Those of this star should also worship the Sun called Aryaman, who is one of the twelve Adityas.",
  },
  "nakshatra-13-hasta": {
    intro: "The open hand of Savitr — quick to grasp, quick to give.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "10°–23°20′ Virgo · Lord Candra · Deity Savitr",
      },
      { field: "Planetary Lord (Graha)", value: "Moon" },
      {
        field: "Presiding Deity (Adhidevatā)",
        value: "Savitr (Sun God) / Gayatri",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Wild Lime / Hog Plum (Vala Maram)",
      },
      {
        field: "Sacred Bird (Pakṣī)",
        value: "Vulture / Eagle (Parundu)",
      },
      { field: "Animal Totem (Yoni)", value: "Buffalo (Female)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Fire (Teyu)",
      },
      { field: "Gaṇa (Temperament)", value: "Deva" },
      { field: "Nāḍi (Physiological Humor)", value: "Adi" },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Kanta Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोकः ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["उत्साही धृष्टः पानपोऽघृणी तस्करो हस्ते ।"],
        transliteration: [
          "utsāhī dhṛṣṭaḥ pānapa'ghṛṇi taskaro haste |",
        ],
        translation:
          "Zealous, bold, fond of drink, blameworthy and a thief — such is the man born in Hasta.",
      },
      {
        sanskrit: [
          "दाता मनस्वी सुतरां यशस्वी भूदेवदेवर्चनकृत्प्रयत्नः ।",
          "प्रसूतिकलो यदि यस्य हस्ते हस्तोद्गता तस्य समस्तसम्पत् ॥१३॥",
        ],
        transliteration: [
          "dātā manasvī sutaraṁ yaśasvī bhūdevadevarcanakṛtprayatnaḥ |",
          "prasūtikāle yadi yasya hasto hastodgatā tasya samastasampat ||13||",
        ],
        translation:
          "Generous, high-minded, exceedingly renowned, earnest in the worship of brahmins and gods; if his birth falls under Hasta, every fortune comes into his hand.",
      },
    ],
    merits:
      "Utsāhī — energetic; dhṛṣṭa — bold, quick-witted and ready (the commentary: possessed of readiness). With his own hands he can win what his family needs.",
    shadow:
      "Stated in the verse: pānāpaḥ — fond of drink (the commentary: “delighting in liquor”); aghṛṇi — shameless, blameworthy; taskara — a thief. Boldness without shame turns to dishonesty.",
    family:
      "Energetic and daring, he provides through his own skill, and there is little he will not attempt for his household. The shadow: drink, shamelessness and dishonesty bring scandal home; the family ends up covering for him, trust erodes, and what the one hand earns the other may quietly take away.",
    padaDoshaHeading:
      "Vākya Pāda Doṣa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: [
      "The first, second and fourth padas are without dosha.",
      "If born within the first four nāzhigai of the third pada, then if male there is dosha to the father, and if female to the mother. This lasts for nine months.",
    ],
    pariharaDana:
      "This dosha is called suvarnam. It can be removed by giving gold in dana.",
    pilgrimageTemple:
      "Reciting the Aditya Hridayam and worshipping the Sun will bring every benefit.",
  },
  "nakshatra-14-chitra": {
    intro:
      "The bright one — Spica’s jewel; Tvaṣṭṛ the artisan’s star, maker of beautiful things.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "23°20′ Virgo–6°40′ Libra · Lord Maṅgala · Deity Tvaṣṭṛ",
      },
      { field: "Planetary Lord (Graha)", value: "Mars" },
      {
        field: "Presiding Deity (Adhidevatā)",
        value: "Tvaṣṭṛ / Chakrathazhwar",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Bael Tree (Vilvam)",
      },
      {
        field: "Sacred Bird (Pakṣī)",
        value: "Woodpecker (Marangothi)",
      },
      { field: "Animal Totem (Yoni)", value: "Tiger (Female)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Fire (Teyu)",
      },
      { field: "Gaṇa (Temperament)", value: "Rakshasa" },
      { field: "Nāḍi (Physiological Humor)", value: "Madhya" },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Siro Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोकः ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["चित्राम्बरामाल्यधरः सुलोचनाङ्गश्च भवति चित्रायाम् ।"],
        transliteration: [
          "citrāmbaramālyadharaḥ sulocanāṅgaśca bhavati citrāyām |",
        ],
        translation:
          "Wearing fine raiment and garlands, of beautiful limbs — such is the man born in Citra.",
      },
      {
        sanskrit: [
          "प्रतापसन्तापितशत्रुपक्षो नयेतिदक्षश्च विचित्रवासाः ।",
          "प्रसूतिकाले यदि यस्य चित्रा बुद्धिर्विचित्रा खलु तस्य शास्त्रे ॥१४॥",
        ],
        transliteration: [
          "pratāpasantāpitāsatru pakṣo nayetidakṣaśca vicitravāsaḥ |",
          "prasūtikāle yadi yasya citrā buddhirvicitrā khalu tasya śāstre ||14||",
        ],
        translation:
          "One whose foes are scorched by his valour, skilled in statecraft, wearing colorful garments; his intellect in the scriptures is remarkably multifaceted.",
      },
    ],
    merits:
      "Citrāmbaramālyadhara — dressed in many-hued clothes and flowers (the commentary’s gloss: the wearer of bright garments and garlands); sulocanāṅga — beautiful-eyed and well-limbed. He carries grace and taste wherever he goes.",
    shadow:
      "No fault is recorded. The shadow: love of display — appearance outranks substance, costly taste becomes vanity, and the image must be kept up at any price.",
    family:
      "A beautiful, charming presence: the home is well-appointed, tasteful and welcoming, and Tvaṣṭṛ’s craft makes him handy, artistic and able to make things well for his household. The shadow: spending on display — the family’s finances serve his image, and a picture-perfect home may conceal what the picture conceals.",
    padaDoshaHeading:
      "Vākya Pāda Doṣa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: [
      "The first three padas cause dosha to the mother, the father and the siblings.",
      "If born within the first six nāzhigai of the second pada, there is very great dosha to the child’s mother.",
      "If born during the day in Kanya (the rasi of the first two padas), a male child causes dosha to the father, and a female child to the mother. This lasts for six months from the birth.",
      "A child born in the fourth pada causes sorrow to the father.",
    ],
    pariharaDana: "Giving cloth in dana is a fitting parihara.",
    pilgrimageTemple:
      "Those born in this star should worship Indra. Worship of the Indra linga, the first of the ashta-lingas on the eastern side of Arunachaleshwara at Thiruvannamalai, brings wealth, influence and advancement in position.",
  },
  "nakshatra-15-swati": {
    intro:
      "The independent one — Arcturus, the shoot of the plant that bends in every wind yet does not break.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "6°40′–20° Libra · Lord Rahu · Deity Vayu",
      },
      { field: "Planetary Lord (Graha)", value: "Rahu" },
      {
        field: "Presiding Deity (Adhidevata)",
        value: "Vayu (Wind God) / Narasimha",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Arjuna Tree (Marutha Maram)",
      },
      {
        field: "Sacred Bird (Pakṣī)",
        value: "Honeybee (Thenee)",
      },
      { field: "Animal Totem (Yoni)", value: "Buffalo (Male)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Fire (Teyu)",
      },
      { field: "Gaṇa (Temperament)", value: "Deva" },
      {
        field: "Nāḍī (Physiological Humor)",
        value: "Antya",
      },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Kanta Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोकः ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["दान्तो वणिक्कृपालुः प्रियवाग्धर्माश्रितः स्वातौ ।"],
        transliteration: [
          "dānto vāṇikṛpāluḥ priyavāgdharmaśritaḥ svātī |",
        ],
        translation:
          "Self-controlled, a merchant, compassionate, sweet of speech and devoted to dharma — such is the man born under Svāti.",
      },
      {
        sanskrit: [
          "कन्दर्परूपः प्रभव्यासमेतः कान्तापरिप्रीतिप्रसन्नः ।",
          "स्वाती प्रसूतौ मनुष्यस्य यस्य महाप्रीताप्रतापविभूषितः ॥१५॥",
        ],
        transliteration: [
          "kandarparūpaḥ prabhāvyasameṭah kāntāpariprītiprasannah |",
          "svātī prasūtau manuṣyasya yasya mahīpatipratāpavibhūṣitaḥ ||15||",
        ],
        translation:
          "Handsome as the god of love, endowed with radiance, devoted to his beloved, and ever cheerful; one born under Svāti gains wealth and honor from rulers.",
      },
    ],
    merits:
      "Dānta — the senses mastered; vaṇik — a merchant, skilful in trade and prosperous; kṛpālu — compassionate; priyavāk — sweet of speech; dharmāśrita — sheltered in dharma, his commerce honest.",
    shadow:
      "No fault is recorded. The shadow: Vāyu’s independence turns to aloofness, and the merchant’s calculation treats everything — even kinship — as an account; he needs his own space and will take it regardless of who needs him.",
    family:
      "Honest, gentle and righteous, he earns cleanly and gives generously, and dharma anchors the household. The shadow: distance. Business and self-reliance keep him apart; he may handle family matters like transactions, and solitude can become a wall his own children cannot cross.",
    padaDoshaHeading:
      "Vakya Pada Dosa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: ["All four padas are without dosha."],
    pariharaDana:
      "Worshipping Vāyu Deva, dāna of black gram (urad), and worship of Lakṣmī Narasimha.",
    pilgrimageTemple:
      "For those born in this star, worshipping Vayu-deva is good. Worship of the Vayu linga of Arunachaleshwara at Thiruvannamalai is especially excellent. Worshipping Tirumagal (Lakshmi) is also fitting.",
  },
  "nakshatra-16-vishakha": {
    intro:
      "The branching arch — Indra and Agni together, where the fork of storm meets fire.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "20° Libra–3°20′ Scorpio · Lord Guru · Deity Indra-Agni",
      },
      { field: "Planetary Lord (Graha)", value: "Jupiter" },
      {
        field: "Presiding Deity (Adhidevata)",
        value: "Indra-Agni / Murugan",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Wood Apple (Vila Maram)",
      },
      {
        field: "Sacred Bird (Pakṣī)",
        value: "Red Woodpecker (Senguravi)",
      },
      { field: "Animal Totem (Yoni)", value: "Tiger (Male)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Air (Vayu)",
      },
      { field: "Gaṇa (Temperament)", value: "Rakshasa" },
      {
        field: "Nāḍī (Physiological Humor)",
        value: "Antya",
      },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Udara Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोकः ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["ईर्ष्युर्लुब्धो द्युतिमान् वचनपटुः कलहकृद् विशाखासु ।"],
        transliteration: [
          "īrṣyurlubdho dyutimān vacanapaṭuḥ kalahakṛd viśākhasu |",
        ],
        translation:
          "Envious, avaricious, radiant, eloquent and quarrelsome — such is the man born in Viśākhā.",
      },
      {
        sanskrit: [
          "सदानुरक्तोऽग्निसुरक्रियायां धातुक्रियायामपि चोग्रसौम्यः ।",
          "यस्य प्रसूतौ च भवेद्विशाखा सखा न कस्यापि भवेनमनुष्यः ॥१६॥",
        ],
        transliteration: [
          "sadanurakto'gnisurakriyāyāṁ dhātukriyāyāmapi cograsaumyaḥ |",
          "yasya prasūtau ca bhavedviśākhā sakhā na kasyāpi bhavenmanuṣyaḥ ||16||",
        ],
        translation:
          "Ever devoted to the rites of fire and of the gods, and to metallurgy, by turns fierce and gentle; one born under Viśākhā becomes a true friend to no one.",
      },
    ],
    merits:
      "Dyutimān — a radiant, forceful personality; vacanapaṭu — eloquent, he wins arguments and can speak for his household before anyone.",
    shadow:
      "Stated in the verse: īrṣyu — envious; lubdha — avaricious; kalahakṛt — a maker of quarrels. Ambition (Indra’s) plus appetite means nothing is ever enough.",
    family:
      "His eloquence and presence bring the family recognition, and he will win them their rights and their due from the world. The shadow: envy, greed and quarrelling — disputes with relatives and neighbours, grudges that never settle, and Indra’s pride turns the household itself into a battlefield for the last word.",
    padaDoshaHeading:
      "Vakya Pada Dosa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: [
      "The fourth pada has dosha.",
      "The other padas are without dosha.",
      "If the child is the first child and is born within the first 8 nazhigai of the fourth pada, it is said that there is danger to the mother. (This finder does not record whether the child is the first-born.)",
    ],
    pariharaDana:
      "On Tuesdays, on Shashti, on Krittika and on other days belonging to Subrahmanya, performing abhisheka and aradhana with a red cloth offered and with red flowers, and giving toor dal and wheat in dana, will bring excellent results.",
    pilgrimageTemple:
      "If one goes to Tirumala and Tiruppazhani and worships Lord Murugan, all dosas will leave and victory will be attained.",
  },
  "nakshatra-17-anuradha": {
    intro:
      "Mitra’s star — the lotus and the archway: friendship, partnership, and the road beyond home.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "3°20′–16°40′ Scorpio · Lord Śani · Deity Mitra",
      },
      { field: "Planetary Lord (Graha)", value: "Saturn" },
      {
        field: "Presiding Deity (Adhidevata)",
        value: "Mitra / Lakshmi Narayana",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Bullet Wood / Spanish Cherry (Magizham)",
      },
      {
        field: "Sacred Bird (Pakṣī)",
        value: "Nightingale / Skylark (Vanambadi)",
      },
      { field: "Animal Totem (Yoni)", value: "Deer (Female)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Air (Vayu)",
      },
      { field: "Gaṇa (Temperament)", value: "Deva" },
      {
        field: "Nāḍī (Physiological Humor)",
        value: "Madhya",
      },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Uru Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोकः ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["आढ्यो विदेशवासी क्षुधालुरटनोऽनुराधासु ।"],
        transliteration: ["ādhyo videśavāsī kṣudhālu ... anurāḍhāsu |"],
        translation:
          "Wealthy, a dweller in foreign lands, ever hungry and always wandering — such is the man born in Anurādhā.",
      },
      {
        sanskrit: [
          "सत्कान्तिकीर्तिश्च सदोत्सवः स्याज्जेता रिपूणां च कलाप्रवीणः ।",
          "स्यात्सम्भवे यस्य किलानुराधा सम्पद्विशाला विविधा च तस्य ॥१७॥",
        ],
        transliteration: [
          "satkāntikīrtiśca sadotsavaḥ syājjetta ripūṇāṁ ca kalāpraviṇaḥ |",
          "syātsambhave yasya kilānurādhā sampadviśālā vividhā ca tasya ||17||",
        ],
        translation:
          "Of fine lustre and renown, ever festive, a conqueror of foes, and skilled in the fine arts; one born under Anurādhā attains vast and varied prosperity.",
      },
    ],
    merits:
      "Ādhya — wealthy; and Mitra’s friendship gives him loyal partners and a wide network who stand by him and by his own.",
    shadow:
      "Videśavāsī — he lives in foreign lands; kṣudhāluka — ever hungry, an appetite that never fills; aṭana — the restless wanderer who cannot sit still.",
    family:
      "Wealth and dependable friends support the household, and his network is a genuine shield for his own people. The shadow: absence. Travel and foreign residence keep him from home; hunger for more keeps him striving elsewhere, so the family must either move with him or wait for him — and waiting is most of marriage.",
    padaDoshaHeading:
      "Vakya Pada Dosa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: ["All four padas are without dosha."],
    pariharaDana:
      "Śani prīti (propitiation of Saturn), a sesame lamp, and annadānam of curd rice.",
    pilgrimageTemple:
      "Those born in this star should worship the Sun called Mitra, who is one of the twelve Adityas. Worshipping Varuna, and the Varuna linga present at the temple of Arunachaleshwara at Thiruvannamalai, is also excellent.",
  },
  "nakshatra-18-jyeshtha": {
    intro:
      "The eldest — Indra’s circular amulet, the chief star of the scorpion.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "16°40′–30° Scorpio · Lord Budha · Deity Indra",
      },
      { field: "Planetary Lord (Graha)", value: "Mercury" },
      {
        field: "Presiding Deity (Adhidevatā)",
        value: "Indra / Varaha / Hayagriva",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Toothbrush Tree (Pirai / Parai Maram)",
      },
      {
        field: "Sacred Bird (Pakṣi)",
        value: "Ruddy Shelduck (Chakravāham)",
      },
      { field: "Animal Totem (Yoni)", value: "Deer (Male)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Air (Vayu)",
      },
      { field: "Gana (Temperament)", value: "Rakshasa" },
      {
        field: "Nāḍi (Physiological Humor)",
        value: "Adi",
      },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Pada Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोकः ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["ज्येष्ठासु न बहुमित्रः सन्तुष्टो धर्मकृत् प्रचुरकोपः ।"],
        transliteration: [
          "jyeṣṭhāsu na bahumitraḥ santuṣṭo dharmakṛt pracurakopaḥ",
        ],
        translation:
          "Not many friends, contented, a doer of dharma, and very prone to anger — such is the man born in Jyeṣṭhā.",
      },
      {
        sanskrit: [
          "सत्कीर्तिकान्तिर्विश्रुतासमेतो वित्तान्वितो’त्यन्तलसत्प्रतापः ।",
          "श्रेष्ठः प्रतिष्ठो वदतां वरिष्ठो ज्येष्ठोद्भवः स्यात्पुरुषो विशेषात् ॥१८॥",
        ],
        transliteration: [
          "satkīrtikāntirviśrutāsameto vittānvito'tyantalasatpratāpaḥ |",
          "śreṣṭhaḥ pratiṣṭho vadatāṃ variṣṭho jyeṣṭhodbhavaḥ syātpuruṣo viśeṣāt ||18||",
        ],
        translation:
          "Of fine renown and lustre, widely famed, wealthy, and brilliantly powerful; foremost, established, and chief among eloquent speakers.",
      },
    ],
    merits:
      "Santuṣṭaḥ — contented, he does not crave; dharmakṛt — a doer of dharma, he does what is right even when it costs him.",
    shadow:
      "Stated in the verse: na bahumitraḥ — not many friends; pracurakopaḥ — much anger. Indra’s pride flares quickly and burns long.",
    family:
      "Contented and righteous, he wants little and honours his duty — as the eldest star he bears the family’s seniority with justice, and his household is governed by principle.\n\nThe shadow: anger. His temper frightens those who love him, few friends mean he leans entirely on the family — and then pushes that family away with his rages; authority without companionship makes him lonely at the top.",
    padaDoshaHeading:
      "Vakya Pada Dosha Rules & Timing (Vakya Pada Dosha)",
    padaDosha: [
      "All four padas give dosha.",
      "If a male child is born in the first pada, there is danger to the elder brother; if a female child, to the elder sister.",
      "The second pada is danger to the other siblings and to relatives.",
      "The third pada is danger to the child’s mother and to wealth.",
      "The fourth pada is danger to the child and to the mother.",
    ],
    pariharaDana:
      "A cow, or a cow made of gold, should be given in dana.",
    pilgrimageTemple:
      "Those born in this star should worship Indra.\n\nWomen of this star, if they worship Indra by meditating on him with a pure white flower so that obstacles to marriage may be removed, will obtain a good husband.\n\nPuja of the Indra linga of Arunachaleshwara at Thiruvannamalai also gives excellent results.",
  },
  "nakshatra-19-mula": {
    intro:
      "The root — Nirṛti’s bundle of roots: that which is uprooted, and that which uproots.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "0°–13°20′ Sagittarius · Lord Ketu · Deity Nirṛti",
      },
      { field: "Planetary Lord (Graha)", value: "Ketu" },
      {
        field: "Presiding Deity (Adhidevatā)",
        value: "Nirṛti / Anjaneya (Hanuman)",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "White Dammar / Sal Tree (Mara Maram)",
      },
      {
        field: "Sacred Bird (Pakṣi)",
        value: "Red-winged Falcon (Semparundu)",
      },
      { field: "Animal Totem (Yoni)", value: "Dog (Male)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Air (Vayu)",
      },
      { field: "Gana (Temperament)", value: "Rakshasa" },
      {
        field: "Nāḍi (Physiological Humor)",
        value: "Adi",
      },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Pada Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोकः ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["मूले मानी धनवान्सुखी न हिंस्रः स्थिरो भोगी ।"],
        transliteration: ["mūle mānī dhanavānsukhī na hiṃsraḥ sthiro bhogī |"],
        translation:
          "Self-respecting, wealthy, happy, not cruel, steady and pleasure-loving — such is the man born in Mūla.",
      },
      {
        sanskrit: [
          "सुखेन युक्तो धनवाहनाढ्यो हिंसो बलाढ्यः स्थिरकर्मकर्ता ।",
          "प्रतापितारातिजनो मनुष्यो मूले कृति स्याज्जनानां प्रपन्नः ॥४४॥",
        ],
        transliteration: [
          "sukhena yukto dhanavāhanāḍhyo hiṃso balāḍhyaḥ sthirakarmakartā |",
          "pratāpitāratijano manuṣyo mūle kṛti syājjanānāṃ prapannaḥ ||44||",
        ],
        translation:
          "Blessed with happiness, rich in wealth and conveyances, fierce yet powerful, steady in undertakings; scorching foes, accomplished, and wise.",
      },
    ],
    merits:
      "Mānī — self-respecting; dhanavān — wealthy; sukhī — happy; na hiṃsra — not cruel, he does no harm; sthira — steady; bhogī — he enjoys life’s gifts.",
    shadow:
      "No fault beyond the verse’s own weight: mānī’s shadow is pride — ego and self-regard that must be answered — and pleasure-love can slip into indulgence.",
    family:
      "Steady, wealthy and never cruel: a strong, rooted provider who gives security and enjoyment and does not harm his own.\n\nThe shadow: pride. He must be right; ego-disputes with in-laws and relatives follow, and the family learns to manage his pride rather than simply enjoy the wealth he brings.",
    padaDoshaHeading:
      "Vakya Pada Doṣa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: [
      "If a male child is born in the first pada, there is suffering to the father; if a female child, there will be loss of cattle (cows).",
      "If a male child is born in the second pada, there is suffering to the mother; if a female child, it is auspicious (subham).",
      "If a male child is born in the third pada, there is loss of wealth and suffering to the siblings. If a female child is born in the third pada, there is loss to the father’s lineage itself.",
      "If born in the third pada during the day, there is harm to the father; if in the evening, to the child’s maternal uncle; if at night, to the mother; if at sunrise or in the morning, to relatives and friends. (The time of day should be read from the time of birth; this finder does not classify dawn, day, evening and night on its own.)",
      "In whichever pada of this star the birth occurs, rudrabhisheka together with maha-nyasa should be performed.",
    ],
    pariharaDana:
      "Rudrābhiṣeka preceded by the Mahā Nyāsa, and offering a vaḍa garland/betel-leaf garland to Āñjaneya.",
    pilgrimageTemple:
      "Those born in this star, if they worship Prajapati, will obtain every wellbeing in life.",
  },
  "nakshatra-20-purva-ashadha": {
    intro:
      "The unconquered — the waters that cannot be beaten; the elephant’s tusk that is never blunted.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "13°20′–26°40′ Sagittarius · Lord Śukra · Deity Āpas",
      },
      { field: "Planetary Lord (Graha)", value: "Venus" },
      {
        field: "Presiding Deity (Adhidevatā)",
        value: "Apas (Cosmic Waters) / Jambukeswara",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Rattan Palm / Calamus (Vanji Maram)",
      },
      {
        field: "Sacred Bird (Pakṣī)",
        value: "Francolin / Partridge (Kowdari)",
      },
      { field: "Animal Totem (Yoni)", value: "Monkey (Male)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Air (Vāyu)",
      },
      { field: "Gana (Temperament)", value: "Manushya" },
      {
        field: "Nāḍi (Physiological Humor)",
        value: "Madhya",
      },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Uru Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोकः ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["इष्टानन्दकलत्रो मानी दृढसौहृदृढश्च जलदावै ।"],
        transliteration: [
          "istānandakalatramāni dṛḍhasauhṛdaśca jaladāva |",
        ],
        translation:
          "With a beloved and joyful spouse, proud, and firm in friendship — such is the man born in Pūrvāṣāḍhā.",
      },
      {
        sanskrit: [
          "भूयो भूयस्तोपाननुरक्तो भोक्ता चण्डवाग्विलासः सुशीलः ।",
          "नूनं सम्पजायते तस्य गाढा पूर्वाषाढा जन्मभयं यस्य पुंसः ॥४५॥",
        ],
        transliteration: [
          "bhūyo bhūyastopānanurakto bhoktā caṇḍavāgvilāsaḥ suśīlaḥ |",
          "nūnaṃ sampajāyate tasya gāḍhā pūrvāṣāḍhā janmabhayaṃ yasya puṃsaḥ ||45||",
        ],
        translation:
          "Eager to drink water again and again, fond of enjoyment, forceful in speech, and of good disposition; for one whose birth-star is Pūrvāṣāḍhā, deep prosperity surely follows.",
      },
    ],
    merits:
      "Iṣṭānandakalattra — a spouse both desired and joyful, so the marriage itself is a happiness; dṛḍhasauhṛda — staunch, unwavering friendship: his word in friendship does not break.",
    shadow:
      "Mānī — proud (the commentary glosses it garvita). The waters that cannot be defeated also cannot be bent.",
    family:
      "The verse’s centre is the wife: a happy, beloved marriage, a household full of cheer, and friends who stand by the family through anything — the blessing of the waters is a home that does not dry up. The shadow: pride. Self-regard clashes with the spouse, he must have the last word, and his pride is wounded easily at home.",
    padaDoshaHeading:
      "Vakya Pada Dosha Rules & Timing (Vakya Pada Dosha)",
    padaDosha: [
      "If born in the 1st, 2nd or 4th pada, there is a little dosha.",
      "If a son is born in the third pada, there is dosha to the father; if a daughter, to the mother. This dosha lasts until the eighth month.",
      "If a son is born in this star, which is in Dhanu, at sunrise, at sunset, or at midnight, it is a great dosha for the father and for the child.",
    ],
    pariharaDana:
      "A navagraha and nakshatra homa should be performed, and Siva should be given abhisheka with holy Ganga water.",
    pilgrimageTemple:
      "Those born in this star, if they worship the lord at Tiruvanaikkaval and the Varuna linga of Arunachaleshwara at Thiruvannamalai, may obtain good wealth and influence. The pournami vrata is fitting. Worship with a coconut and a ghee lamp is especially excellent.",
  },
  "nakshatra-21-uttara-ashadha": {
    intro:
      "The latter unconquered — the universal gods in whom no deity is left out.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value:
          "26°40′ Sagittarius–10° Capricorn · Lord Sūrya · Deity the Viśvedevas",
      },
      { field: "Planetary Lord (Graha)", value: "Sun" },
      {
        field: "Presiding Deity (Adhidevatā)",
        value: "The Vishvedevas (Universal Gods) / Ganesha",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Jackfruit Tree (Pala Maram)",
      },
      {
        field: "Sacred Bird (Pakṣī)",
        value: "Ashy Drongo (Valiyan)",
      },
      { field: "Animal Totem (Yoni)", value: "Mongoose (Male)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Air (Vayu)",
      },
      { field: "Gana (Temperament)", value: "Manushya" },
      {
        field: "Nāḍi (Physiological Humor)",
        value: "Antya",
      },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Udara Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोकः ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["वैश्वे विनीतधार्मिकबहुमित्रकृतज्ञसुभगश्च ।"],
        transliteration: ["vaiśve vinītadhārmikabahumitrakṛtajñasubhagaśca |"],
        translation:
          "Humble, righteous, with many friends, grateful and fortunate — such is the man born in Uttarāṣāḍhā.",
      },
      {
        sanskrit: [
          "दात दयावान् विजयी विनीतः सत्कर्मकर्ता विभूतिसमेतः ।",
          "कान्तस्तुतावाप्तसुखो नितान्तं वैश्वे सुवेशः पुरुषोऽभिमानी ॥४६॥",
        ],
        transliteration: [
          "dātā dayāvān vijayī vinītaḥ satkarmakartā vibhūtasametaḥ |",
          "kāntastutāvāptasukho nitāntaṃ vaiśve suveṣaḥ puruṣo'bhimānī ||46||",
        ],
        translation:
          "Generous, compassionate, victorious, humble, a doer of righteous deeds, and endowed with prosperity; finding deep happiness through wife and son, well-attired, and self-respecting.",
      },
    ],
    merits:
      "Vinīta — humble and well-mannered; dhārmika — righteous; bahumitra — many friends; kṛtajña — grateful, he never forgets a kindness; subhaga — fortunate.",
    shadow:
      "No fault is recorded. The shadow: humility becomes over-compliance, and gratitude multiplied among so many friends becomes obligation — he repays everyone and rests on no one.",
    family:
      "The model family man: righteous, humble, grateful and fortunate, with friends at every door — the Viśvedevas’ blessing covers the whole household, and he teaches his children gratitude by example.\n\nThe shadow: over-obligated. Duties and friends consume him, and the family receives what is left after everyone else has been repaid.",
    padaDoshaHeading:
      "Vakya Pada Doṣa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: [
      "All four padas are without dosha.",
      "Even so, if a female child is born on a Tuesday in this star, visha-kanya yoga arises. Until that girl is married and goes to her husband's house, there will be hardships and obstacles in the birth house.",
    ],
    pariharaDana:
      "Offering a garland of arugampul (dūrvā grass) to Vināyaka, a ghee lamp, and dāna of food to the poor.",
    pilgrimageTemple:
      "Those born in this star, if they worship the Visvedevas and Vinayaka with sincere devotion, may obtain prosperity and strength in life.\n\nWorship of the Vinayaka at Manakula in Pondicherry, of Padiri Vinayaka at Tiruppatiripuliyur, and of Anaikkal Ganapati of Arunachaleshwara at Thiruvannamalai is of the highest value.",
  },
  "nakshatra-22-shravana": {
    intro:
      "The ear — Altair’s three stars: hearing, learning, and Viṣṇu’s preservation.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "10°–23°20′ Capricorn · Lord Candra · Deity Viṣṇu",
      },
      { field: "Planetary Lord (Graha)", value: "Moon" },
      {
        field: "Presiding Deity (Adhidevatā)",
        value: "Vishnu / Ulagalantha Perumal",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Crown Flower / Giant Milkweed (Erukku)",
      },
      { field: "Sacred Bird (Pakṣī)", value: "Heron / Stork (Naarai)" },
      { field: "Animal Totem (Yoni)", value: "Monkey (Female)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Ether (Ākāśa)",
      },
      { field: "Gana (Temperament)", value: "Deva" },
      {
        field: "Nāḍi (Physiological Humor)",
        value: "Antya",
      },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Kanta Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोकः ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["श्रीमाञ्छ्रवणे श्रुतवानुदारदारो धनान्वितः ख्यातः ।"],
        transliteration: [
          "śrīmañchravaṇe śrutavānudāradāro dhanānvitaḥ khyātaḥ |",
        ],
        translation:
          "Prosperous, learned, with a noble and generous wife, rich and renowned — such is the man born in Śravaṇa.",
      },
      {
        sanskrit: [
          "शास्त्रानुरक्तो बहुपुत्रमित्रः सत्पात्रभक्तिविजितारिपक्षः ।",
          "प्राज्ञः पुराणश्रवणप्रवीणश्च जन्मकाले श्रवणा हि यस्य ॥४८॥",
        ],
        transliteration: [
          "śāstrānurakto bahuputramitraḥ satpātrabhaktivijitāripakṣaḥ |",
          "prājñaḥ purāṇaśravaṇapravīṇaścejanmakāle śravaṇā hi yasya ||48||",
        ],
        translation:
          "Devoted to scripture, blessed with many sons and friends, reverent to the worthy, and victorious over enemies; wise and adept in hearing the sacred Purāṇas.",
      },
    ],
    merits:
      "Śrīmān — prosperous; śrutavān — learned, much having heard; udārādāra — noble of wife, generous in the home; dhanavān — rich; khyāta — renowned.",
    shadow:
      "No fault is recorded. The shadow: pride of learning and reputation — renown invites envy, and he may start managing appearances instead of living.",
    family:
      "His learning and fame lift the family’s name, and at the centre of the home stands the generous wife — the verse puts her in the middle of his blessings — so the household goes as well as he has, and is well-provided under Viṣṇu’s preservation.\n\nThe shadow: reputation. He may value how the family looks over how it feels, and keep up appearances at their cost.",
    padaDoshaHeading:
      "Vakya Pada Dosa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: ["All four padas are without dosha."],
    pariharaDana:
      "Observing the Ekādaśī fast, worship of Perumāḷ and archana with tulasī leaves; annadānam.",
    pilgrimageTemple:
      "Those born in this star, if they keep the ekadasi vrata and worship Tirumal, or if they take up the Sravana vrata and worship Tiruvengadamudaiyan, or if they worship a Lakshmi-Kubera image — a Kubera yantra — with mantra, or if they perform abhisheka and aradhana to the Kubera linga present at the temple of Arunachaleshwara at Thiruvannamalai, will obtain great wealth and fame. There will also be the gain of a vehicle.",
  },
  "nakshatra-23-dhanishta": {
    intro:
      "The wealthiest — the drum of the eight Vasus, gods of earthly abundance.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value:
          "23°20′ Capricorn–6°40′ Aquarius · Lord Maṅgala · Deity the Vasus",
      },
      { field: "Planetary Lord (Graha)", value: "Mars" },
      {
        field: "Presiding Deity (Adhidevatā)",
        value: "The Eight Vasus / Ananthasayana",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Khejri / Mesquite (Vanni Maram)",
      },
      {
        field: "Sacred Bird (Pakṣī)",
        value: "Golden Beetle (Ponvandu)",
      },
      { field: "Animal Totem (Yoni)", value: "Lion (Female)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Ether (Ākāśa)",
      },
      { field: "Gana (Temperament)", value: "Rakshasa" },
      {
        field: "Nāḍi (Physiological Humor)",
        value: "Madhya",
      },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Siro Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोकः ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["दाताध्यः शूरो गीतप्रियो धनिष्ठासु धनलुब्धः ।"],
        transliteration: [
          "dātādhyaḥ śūro gītapriyo dhaniṣṭhāsu dhanalubdhaḥ |",
        ],
        translation:
          "A giver, wealthy, brave and fond of song, yet greedy for wealth — such is the man born in Dhaniṣṭhā.",
      },
      {
        sanskrit: [
          "आचारदातादरचारुशीलो धनाधिशाली बलवान् कृपालुः ।",
          "यस्य प्रसूतौ च भवेद्धनिष्ठा महाप्रतिष्ठासहितो नरः स्यात् ॥४९॥",
        ],
        transliteration: [
          "ācāradātādaracāruśīlo dhanādhisālī balavān kṛpāluḥ |",
          "yasya prasūtau ca bhaveddhaniṣṭhā mahāpratiṣṭhāsahito naraḥ syāt ||49||",
        ],
        translation:
          "Of virtuous conduct, gracious and worthy of respect, exceedingly wealthy, strong, and compassionate; one whose birth is in Dhaniṣṭhā attains great public standing.",
      },
    ],
    merits:
      "Dātā — a giver; āḍhya — wealthy; śūra — brave; gītapriya — fond of song, so music and festivity fill his house.",
    shadow:
      "The verse contradicts itself on purpose: dhanalubdha — greedy for wealth. The giver gives, but money grips him; abundance is the Vasu blessing and the Maṅgala itch at once.",
    family:
      "Brave protector and open-handed provider: the drum of the Vasus keeps his home musical and celebratory, and he gives freely while the giving lasts.\n\nThe shadow: greed. Exactly where generosity matters — the son’s fees, the daughter’s wedding, the kin in trouble — the purse closes, and quarrels over money sour what abundance brought.",
    padaDoshaHeading:
      "Vakya Pada Doṣa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: ["All four padas are without dosha."],
    pariharaDana: "Pūjā to the eight Vasus and dāna of grain.",
    pilgrimageTemple:
      "Those born in this star should worship the ashta-vasus. Worship of the deities at the pitri-mukti places of Ramesvaram, Kasi, Gaya, and Puvalur near Lalgudi, will also bring great benefit.",
  },
  "nakshatra-24-shatabhisha": {
    intro:
      "A hundred physicians — Varuṇa’s thousand-fold net, healer and captor of the night.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "6°40′–20° Aquarius · Lord Rāhu · Deity Varuṇa",
      },
      { field: "Planetary Lord (Graha)", value: "Rahu" },
      {
        field: "Presiding Deity (Adhidevatā)",
        value: "Varuna (God of Cosmic Oceans)",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Kadamba Tree (Kadamba Maram)",
      },
      { field: "Sacred Bird (Pakṣī)", value: "Raven (Andankakkai)" },
      { field: "Animal Totem (Yoni)", value: "Horse (Female)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Ether (Ākāśa)",
      },
      { field: "Gana (Temperament)", value: "Rakshasa" },
      {
        field: "Nāḍi (Physiological Humor)",
        value: "Adi",
      },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Kanta Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोकः ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["स्फुटवाग्व्यसनी रिपुहा साहसिकः शतभिषजि दुर्ग्राह्यः ।"],
        transliteration: [
          "sphuṭavāgyasanī ripuhā sāhasikaḥ śatabhiṣaji durgrāhyaḥ |",
        ],
        translation:
          "Frank of speech, given to vice, a slayer of rivals, rash and hard to bend — such is the man born in Śatabhiṣā.",
      },
      {
        sanskrit: [
          "शीतभीरुरतिसाहसी सदा निर्घृणो हि चतुरो नरो भवेत् ।",
          "वैरिणामतिसयेन दारुणो वरुणोदुनी च यस्य संभवः ॥५०॥",
        ],
        transliteration: [
          "śītābhīruratisāhasī sadā nighṛṇo hi caturō naro bhavet |",
          "vairiṇāmatisayena dāruṇo varuṇoduni ca yasya sambhavaḥ ||50||",
        ],
        translation:
          "Fearful of cold, exceedingly bold, unyielding, and clever; one whose birth-star is Śatabhiṣā deals ruthlessly with his adversaries.",
      },
    ],
    merits:
      "Sphuṭavāk — clear, frank, eloquent speech; ripuhā — slayer of enemies: he defends his household fiercely; sāhasika — daring, he will act where others hesitate.",
    shadow:
      "Stated in the verse: vyasanī — addicted to vice; sāhasika — rash; durgrāhya — hard to win over (the commentary: durārādhya, hard to propitiate). Varuṇa’s net is also Varuṇa’s bind.",
    family:
      "His frankness and daring shield the household, and rivals do not prosper against him — enemies meet a net they cannot escape.\n\nThe shadow: vice and secrecy. Addictions the family discovers too late; no argument can bend him; and Varuṇa’s thousand-fold net means he hides what he does — his kin live beside a stranger’s secrets.",
    padaDoshaHeading:
      "Vakya Pada Doṣa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: ["All four padas are without dosha."],
    pariharaDana: "Varuṇa japa, dāna of oil, and dāna of curd rice to the poor.",
    pilgrimageTemple:
      "Those born in this star, if they worship the lord at Tiruvanaikkaval, or Sri Meghanatha present at Tirumeeyachur, or the Varuna linga of Arunachaleshwara at Thiruvannamalai, will be freed of their troubles and will find happiness.",
  },
  "nakshatra-25-purva-bhadrapada": {
    intro:
      "The former blessed feet — the one-footed god, the front legs of the funeral cot, the man of two faces.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "20° Aquarius–3°20′ Pisces · Lord Guru · Deity Aja Ekapāda",
      },
      { field: "Planetary Lord (Graha)", value: "Jupiter" },
      {
        field: "Presiding Deity (Adhidevatā)",
        value: "Aja Ekapada (One-Footed Rudra)",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Clearing Nut Tree (Thetran Maram)",
      },
      { field: "Sacred Bird (Pakṣī)", value: "Sandpiper (Ullan)" },
      { field: "Animal Totem (Yoni)", value: "Lion (Male)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Ether (Akasa)",
      },
      { field: "Gana (Temperament)", value: "Manushya" },
      {
        field: "Nāḍi (Physiological Humor)",
        value: "Adi",
      },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Udara Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोकः ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["भाद्रपदादुद्विग्नः स्त्रीजितधनी पटुरदात च ।"],
        transliteration: ["bhadrapadasudvignah strijitadhani paturadata ca |"],
        translation:
          "Troubled, conquered by women, wealthy, clever yet a miser — such is the man born in Pūrvā Bhādrapadā.",
      },
      {
        sanskrit: [
          "जितेन्द्रियः सर्वकलासु दक्षो जितारिपक्षः खलु यस्य नियमम् ।",
          "भवेनमनीषा सुतरामपूर्वा पूर्वादिका भाद्रपदा प्रसूते ॥५॥",
        ],
        transliteration: [
          "jitendriyaḥ sarvakalāsu dakṣo jitāripakṣaḥ khalu yasya niyamam |",
          "bhavenmanīṣā sutarāmapūrvā pūrvādikā bhādrapadā prasūtau ||5||",
        ],
        translation:
          "Master of his senses, skilled in all the arts, one who ever conquers his foes; endowed with truly extraordinary and peerless intellect.",
      },
    ],
    merits:
      "Dhani — wealthy; paṭu — clever and shrewd: he secures what his family needs through sheer acumen.",
    shadow:
      "Udvigna — agitated, anxious; strījita — conquered by women, his will won where his judgment should hold; adātā — a miser who does not give.",
    family:
      "Clever and wealthy, he can lay up real material comfort, and Aja Ekapāda’s depth makes him intensely feeling beneath it all. The shadow: anxiety — his restlessness clouds the home; the miser’s coin keeps joy out, so the family gets goods but never generosity; and entanglements with women outside his vows trouble the household he provides for.",
    padaDoshaHeading:
      "Vakya Pada Dosa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: [
      "The first three padas have a little dosha.",
      "If born within the first 8 nazhigai of the fourth pada, there is danger to the child’s mother. If that child is also the first child, the dosha is greater. (This finder does not record whether the child is the first-born.)",
    ],
    pariharaDana: "Gold should be given in dana.",
    pilgrimageTemple:
      "Those born in this star, in order to flourish in wealth, should take up a Lakshmi-Kubera puja. Worshipping the Kubera linga on the girivalam path of Arunachaleshwara at Thiruvannamalai, and Sri Lakshmi Purisvara near Sirkazhi, is especially excellent.",
  },
  "nakshatra-26-uttara-bhadrapada": {
    intro:
      "The latter blessed feet — Ahir Budhnya, the serpent of the deep, who supports what stands above.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "3°20′–16°40′ Pisces · Lord Śani · Deity Ahir Budhnya",
      },
      { field: "Planetary Lord (Graha)", value: "Saturn" },
      {
        field: "Presiding Deity (Adhidevatā)",
        value: "Ahir Budhnya / Kamadhenu",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Neem Tree / Margosa (Veppa Maram)",
      },
      { field: "Sacred Bird (Pakṣī)", value: "Barn Owl (Kottan)" },
      { field: "Animal Totem (Yoni)", value: "Cow (Female)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Ether (Akasa)",
      },
      { field: "Gana (Temperament)", value: "Manushya" },
      {
        field: "Nāḍi (Physiological Humor)",
        value: "Madhya",
      },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Uru Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोकः ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["वक्ता सुखी प्रजावान् जितशत्रुर्धार्मिकौ द्वितीयासु ।"],
        transliteration: ["vaktā sukhī prajāvān jitāśatrurdhārmiko dvitīyāsu |"],
        translation:
          "A speaker, happy, full of progeny, conqueror of enemies and righteous — such is the man born in Uttara Bhādrapadā.",
      },
      {
        sanskrit: [
          "कुलस्य मध्येऽधिकभूषणं च नाट्युच्चदेहः शुभकर्मकर्ता ।",
          "यस्योत्तराभाद्रपदा च जन्म्यां धन्यो भवेन्मानधनो वदान्यः ॥५२॥",
        ],
        transliteration: [
          "kulasyā madhye'dhikabhūṣaṇaṃ ca nātyuccadehaḥ śubhakarmakartā |",
          "yasyottarābhādrapadā ca janmyāṃ dhanyo bhavenmānad h ano vadānyaḥ ||52||",
        ],
        translation:
          "A crowning jewel to his lineage, of moderate stature, and a doer of auspicious deeds; blessed, proud of his honor, wealthy, and magnanimous.",
      },
    ],
    merits:
      "Vaktā — an eloquent speaker; sukhī — happy; prajāvan — full of progeny; jitāśatru — conqueror of enemies; dhārmika — righteous.",
    shadow:
      "No fault is recorded. The shadow: the speaker lectures, the conqueror dominates, and the serpent of the deep keeps a reserved, somber silence beneath all his words.",
    family:
      "Blessed with children, righteous and victorious — the family multiplies, flourishes and stands protected, and he speaks well enough to hold it together through trouble. The shadow: dominance. He decides for everyone; beneath his words there is a depth the household never quite reaches, and they learn his commands before they learn him.",
    padaDoshaHeading:
      "Vakya Pada Dosa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: ["All four padas are without dosha."],
    pariharaDana: "Kāmadhenu pūjā and dāna of cow’s milk/ghee.",
    pilgrimageTemple:
      "Those born in this star, if they worship Kamadhenu, or if they worship Dhenupurisvara at Pattisvaram, will have all that is good take place without obstacle and with success.",
  },
  "nakshatra-27-revati": {
    intro:
      "The prosperous — Pūṣan, protector of travellers, closes the zodiac with the drum and the pair of fish.",
    details: [
      {
        field: "Zodiac Span (Rāśi Extent)",
        value: "16°40′–30° Pisces · Lord Budha · Deity Pūṣan",
      },
      { field: "Planetary Lord (Graha)", value: "Mercury" },
      {
        field: "Presiding Deity (Adhidevatā)",
        value: "Pushan (Protector of Flocks and Paths) / Sarveswara",
      },
      {
        field: "Sacred Tree (Vṛkṣam)",
        value: "Mahua / Butter Tree (Iluppai Maram)",
      },
      {
        field: "Sacred Bird (Pakṣī)",
        value: "Sparrowhawk / Kestrel (Vallooru)",
      },
      { field: "Animal Totem (Yoni)", value: "Elephant (Female)" },
      {
        field: "Pañcabhūta Element (Bhūta)",
        value: "Ether (Akasa)",
      },
      { field: "Gana (Temperament)", value: "Deva" },
      {
        field: "Nāḍi (Physiological Humor)",
        value: "Antya",
      },
      {
        field: "Rajju (Compatibility Meridian)",
        value: "Pada Rajju",
      },
    ],
    shlokaHeading: "॥ संस्कृत श्लोकः ॥",
    sanskritBold: true,
    shlokaDivider: true,
    shlokas: [
      {
        sanskrit: ["सम्पूर्णाङ्गः सुभगः शूरः शुचिरर्थवान् पौषः ।"],
        transliteration: [
          "sampūrṇāṅgaḥ subhagaḥ śūraḥ śucirarthavān pauṣaḥ |",
        ],
        translation:
          "Well-proportioned in body, fortunate, brave, pure and prosperous — such is the man born in Revatī.",
      },
      {
        sanskrit: [
          "चारुशीलविभवो जितेन्द्रियः सद्गुणानुभवनेकमानसः ।",
          "मानवो ननु भवेनमहामतिरवेति भवति यस्य जन्मभम् ॥५३॥",
        ],
        transliteration: [
          "cāruśīlavibhavo jitendriyaḥ sadguṇānubhavane kamanasaḥ |",
          "mānavaḥ nanu bhavenmahāmatireti bhavati yasya janmabham ||53||",
        ],
        translation:
          "Of gracious disposition and sovereign prosperity, self-controlled, his mind fixed purely on the experience of virtue; a person of towering intellect.",
      },
    ],
    merits:
      "Sampūrṇāṅga — complete and well-formed; subhaga — fortunate; śūra — brave; śuci — pure; arthavān — prosperous. The last star gathers every blessing the circle needs to close well.",
    shadow:
      "No fault is recorded. The shadow: the pure man expects others to keep his purity and pace; bravery rushes him; and prosperity’s comfort can soften him where firmness is required.",
    family:
      "The most auspicious close: pure, brave, prosperous and fortunate, his household is blessed with health, wealth and courage, and Pūṣan guards the family’s comings and goings — no journey of theirs goes unwatched. The shadow: standard. He holds his own to his level of purity and pace, and those who cannot keep it are made to feel it.",
    padaDoshaHeading:
      "Vakya Pada Dosa Rules & Timing (Vakya Pada Dosha)",
    padaDosha: [
      "If born in the first three padas, there is a little dosha.",
      "If born in the fourth pada, there is dosha to the child’s father. It lasts for three months.",
    ],
    pariharaDana:
      "For this dosha to leave, a cow-form in gold, and fresh cow’s ghee, should be given in dana.",
    pilgrimageTemple:
      "Those who worship Pushan, one of the twelve Adityas, or Surya-Narayana present at the Suryanar temple, or the Surya linga on the girivalam path of Arunachaleshwara at Thiruvannamalai, may obtain good bodily health and live with distinction and fame.",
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
        <div className="space-y-3">
          {content.shlokas.map((shloka, shlokaIndex) => (
            <div key={shlokaIndex} className="space-y-3">
              {shlokaIndex > 0 && content.shlokaDivider ? (
                <div
                  aria-hidden="true"
                  className="mx-3 h-px bg-[#6B4E2E]/35"
                />
              ) : null}
              <OlaichuvadiShloka
                heading={content.shlokaHeading ?? "॥ संस्कृत श्लोकः ॥"}
                sanskrit={shloka.sanskrit}
                transliteration={shloka.transliteration}
                translation={shloka.translation}
              />
            </div>
          ))}
        </div>
      ) : null}

      {content.merits || content.shadow || content.family ? (
        <div className="space-y-5">
          {content.merits ? (
            <div>
              <h4 className={NAKSHATRA_SUBHEADING_CLASS}>Core Gifts & Merits</h4>
              <p className={`mt-2 whitespace-pre-line ${BODY_CLASS}`}>
                {content.merits}
              </p>
            </div>
          ) : null}
          {content.shadow ? (
            <div>
              <h4 className={NAKSHATRA_SUBHEADING_CLASS}>
                Shadow Expression & Life Challenges
              </h4>
              <p className={`mt-2 whitespace-pre-line ${BODY_CLASS}`}>
                {content.shadow}
              </p>
            </div>
          ) : null}
          {content.family ? (
            <div>
              <h4 className={NAKSHATRA_SUBHEADING_CLASS}>
                Family, Lineage & Domestic Dynamic
              </h4>
              <p className={`mt-2 whitespace-pre-line ${BODY_CLASS}`}>
                {content.family}
              </p>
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
                {content.padaDoshaHeading ??
                  "Vākya Pāda Doṣa Rules & Timing (Vakya Pada Dosha)"}
              </h4>
              <ul className="mt-2 list-disc space-y-2 pl-5 text-[14px] leading-7 text-[#4A3F3A] sm:text-[15px]">
                {content.padaDosha.map((rule, ruleIndex) => (
                  <li key={ruleIndex}>{rule}</li>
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
                {content.pilgrimageHeading ??
                  "Pilgrimage Temple (Parihāra Sthalam)"}
              </h4>
              <p className="mt-2 whitespace-pre-line text-[14px] leading-7 text-[#4A3F3A] sm:text-[15px]">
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
          <LotusDivider
            className="mt-6 flex items-center justify-center gap-3"
            lineClassName="h-px w-12 bg-[#C8321D]/45 sm:w-16"
          />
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

        <TableOfContents items={TABLE_OF_CONTENTS_ITEMS} className="mt-14" />

        <div className="mt-14 space-y-14">
          {NAKSHATRA_TOC_ENTRIES.map((entry) => {
            const content = NAKSHATRA_ARTICLE_CONTENT[entry.id];
            const headingOverride =
              NAKSHATRA_SECTION_HEADING_OVERRIDES[entry.id];
            const heading =
              headingOverride ??
              `${entry.number}. ${entry.englishName.toUpperCase()} NAKṢATRA (${entry.devanagariName})`;

            return (
              <section
                key={entry.id}
                id={entry.id}
                className="scroll-mt-24 space-y-5"
              >
                <h3 className={NAKSHATRA_HEADING_CLASS}>
                  {headingOverride ? (
                    <span className="normal-case">{heading}</span>
                  ) : (
                    heading
                  )}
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

        <section
          id="nakshatra-phala"
          aria-labelledby="nakshatra-phala-heading"
          className="mt-16"
        >
          <h2
            id="nakshatra-phala-heading"
            className="text-left text-[20px] font-bold leading-snug text-[#2B2724] sm:text-[23px]"
            style={{ fontFamily: SERIF_FONT }}
          >
            The Classical Verses of the Birth Stars (Nakṣatra Phala)
          </h2>
          <div
            aria-hidden="true"
            className="mt-4 h-px w-full bg-[#D9A94F]/70"
          />
          <div
            className="mt-5 rounded-sm border border-[#E4DFDA] border-l-4 border-l-[#D9A94F] bg-[#FFFDF6] px-5 py-6 sm:px-7 sm:py-7"
            style={{ fontFamily: SERIF_FONT }}
          >
            <div className="space-y-4 text-[14px] leading-7 text-[#4A453F] sm:text-[15px] sm:leading-[1.85]">
              <p>
                The classical Sanskrit texts on birth results describe a
                person’s nature through the nakṣatra in which the Moon stands at
                the moment of birth. The verses below give that picture for every
                star: the original Sanskrit in Devanāgarī, the same verse in IAST
                transliteration, and its meaning in English.
              </p>
              <p>
                There are{" "}
                <strong className="font-semibold text-[#332E29]">
                  28 verses
                </strong>{" "}
                here,{" "}
                <strong className="font-semibold text-[#332E29]">not 27</strong>.
                Alongside the twenty-seven stars of the zodiac, the tradition
                counts{" "}
                <strong className="font-semibold text-[#332E29]">Abhijit</strong>,
                an intercalary 28th star placed between Uttarāṣāḍhā and
                Śravaṇa. In the 27-star system used to find the birth star,{" "}
                <strong className="font-semibold text-[#332E29]">Abhijit</strong>{" "}
                is not counted on its own, so a person whose Moon falls there
                takes Uttarāṣāḍhā or Śravaṇa as the birth star. Its verse is given
                here for study.
              </p>
              <p>
                The verse numbers are kept as they stand in the text: 1 to 18,
                then 44 to 53. To find your own birth star, use our{" "}
                <Link
                  href="/tools/nakshatra"
                  className="text-[#3C6E9F] underline underline-offset-2 transition-colors hover:text-[#2C5480] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A94F]"
                >
                  Nakṣatra Finder
                </Link>.
              </p>
            </div>
          </div>

          <div className="mt-12 space-y-14">
            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">1. Aśvinī (अश्विनी)</span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "सदैव सेवाभ्युदितो विनीतः सत्याऽन्वितः प्राप्तसमस्तसम्पत् ।",
                  "योषाविभूषात्मजभूरितोषः स्यादश्विनो जन्मनि मानवस्य ॥१॥",
                ]}
                transliteration={[
                  "sadaiva sevābhyudito vinītaḥ satyānvitaḥ prāptasamastasampat |",
                  "yoṣāvibhūṣātmajabhūritoṣaḥ syād aśvino janmani mānavasya ||1||",
                ]}
                translation="Ever uplifted by service, humble, truthful, having gained every fortune; delighting richly in wife, ornaments, and children."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">2. Bharaṇī (भरणी)</span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "सदापकीर्तिर्हि महापवादैर्नाना विनोदेषु विनीतकालः ।",
                  "जलातिभीरुः खलश्च प्राणी प्रणीतो भरणीभजातः ॥२॥",
                ]}
                transliteration={[
                  "sadāpakīrtirhi mahāpavādairnānā vinodaiśca vinītakālaḥ |",
                  "jalātibhīruścapalaḥ khalaśca prāṇī praṇīto bharaṇībhajātaḥ ||2||",
                ]}
                translation="Ever ill-famed through great scandal, passing his time in diversions; intensely afraid of water, fickle, and wicked."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">3. Kṛttikā (कृत्तिका)</span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "क्षुधाधिकः सत्यधनैर्विहीनो वृथातनोत्पन्नमतिः कृतघ्नः ।",
                  "कठोरवाग् गर्हितकर्मकृत् स्याच्चेकृत्तिका जन्मनि यस्य जन्तोः ॥३॥",
                ]}
                transliteration={[
                  "kṣudhādhikaḥ satyadhanairvihīno vṛthātanotpannamatiḥ kṛtaghnaḥ |",
                  "kaṭhoravāg garhitakarmakṛt syāc cekṛttikā janmani yasya jantoḥ ||3||",
                ]}
                translation="Excessively hungry, devoid of true wealth, his mind given to aimless wandering, ungrateful, harsh of speech, and given to blameworthy deeds."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">4. Rohiṇī (रोहिणी)</span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "धर्मकर्मकुशलः कृषिवलश्चारुशीलविलासकलवरः ।",
                  "वाग्विलासकलिताखिलाशयो रोहिणी भवति यस्य जन्मभम् ॥४॥",
                ]}
                transliteration={[
                  "dharmakarmakuśalaḥ kṛṣivalāścāruśīlavilasatkalevaraḥ |",
                  "vāgvilāsakalitākhilāśayo rohiṇī bhavati yasya janmabham ||4||",
                ]}
                translation="Skilled in works of dharma, a cultivator of graceful disposition and charming form, who reveals his every intent through the charm of his speech."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">5. Mṛgaśīrṣā (मृगशीर्षा)</span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "शरासनाभ्यासरतो विनीतः सदानुरक्तो गुणिनां गणेषु ।",
                  "भोक्ता नृपस्नेहभरेण पूर्णः सन्मार्गवृत्तो मृगजातजन्मा ॥५॥",
                ]}
                transliteration={[
                  "śarāsanābhyāsarato vinītaḥ sadānurakto guṇināṃ gaṇeṣu |",
                  "bhoktā nṛpasnehabhareṇa pūrṇaḥ sanmārgavṛtto mṛgajātajanmā ||5||",
                ]}
                translation="Devoted to the practice of archery, humble, ever drawn to the company of the virtuous; enjoying royal favor and walking the righteous path."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">6. Ārdrā (आर्द्रा)</span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "क्षुधाधिकः रूक्षशरीरकान्तिर्बन्धुप्रियः कोपयुतः कृतघ्नः ।",
                  "प्रसूतिकाले च भवेत्किलार्द्रा दयार्द्रेता न भवेनमनुष्यः ॥६॥",
                ]}
                transliteration={[
                  "kṣudhādhiko rūkṣaśarīrakāntirbandhupriyaḥ kopayutaḥ kṛtaghnaḥ |",
                  "prasūtikāle ca bhavetkilārdrā dayārdracetā na bhavenmanuṣyaḥ ||6||",
                ]}
                translation="Excessively hungry, of harsh bodily lustre, fond of kin yet prone to anger and ingratitude; one born under Ārdrā is not tender-hearted."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">7. Punarvasu (पुनर्वसू)</span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "प्रभूतमित्रः कृतशास्त्रयत्नः सद्रत्नचामीकरभूषणाढ्यः ।",
                  "दाता धात्रीवसुभिः समेतः पुनर्वसुर्यस्य भवेत्प्रसूतौ ॥७॥",
                ]}
                transliteration={[
                  "prabhūtamitraḥ kṛtaśāstrayatnaḥ sadratnacāmīkarabhūṣaṇāḍhyaḥ |",
                  "dātā dhātrīvasubhiḥ sametaḥ punarvasuryasya bhavetprasūtau ||7||",
                ]}
                translation="Rich in friends, earnest in the study of scripture, adorned with ornaments of jewels and gold; generous, endowed with land and wealth."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">8. Puṣya (पुष्य)</span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "प्रसन्नगात्रः पितृमातृभक्तः स्वधर्मसक्तो विनयाभियुक्तः ।",
                  "भवेन्मनुष्यः खलु पुष्यजन्मा सन्माननानाधनवाहनाढ्यः ॥८॥",
                ]}
                transliteration={[
                  "prasannagātraḥ pitṛmātṛbhaktaḥ svadharmāsakto vinayābhiyuktaḥ |",
                  "bhavenmanuṣyaḥ khalu puṣyajanmā sanmānanānādhanavāhanāḍhyaḥ ||8||",
                ]}
                translation="Of pleasing form, devoted to father and mother, steadfast in his own dharma and endowed with humility; honoured by the virtuous and rich in wealth and conveyances."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">9. Āśleṣā (आश्लेषा)</span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "वृथाटनः स्यादतिदुष्टचेष्टः कष्टप्रदश्चापि वृथा जनानाम् ।",
                  "सार्पे सदर्थो हि वृथार्पितार्थः कन्दर्पसन्तप्तमना मनुष्यः ॥९॥",
                ]}
                transliteration={[
                  "vṛthātanaḥ syādatiduṣṭaceṣṭaḥ kaṣṭapradāścāpi vṛthā janānām |",
                  "sārpe sadartho hi vṛthārpitārthaḥ kandarpasantaptamanā manuṣyaḥ ||9||",
                ]}
                translation="Given to aimless wandering, of utterly wicked conduct, causing needless distress to others; squandering good wealth and tormented in mind by desire."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">10. Maghā (मघा)</span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "कठोरचित्तः पितृभक्तियुक्तस्तु तीव्रस्वभावस्तवनघविद्यः ।",
                  "चेज्जन्मभं यस्य मघानघः सन्मतिः सद्दारातिविघातदक्षः ॥१०॥",
                ]}
                transliteration={[
                  "kathoracittaḥ pitṛbhaktiyuktas tīvrasvabhāvastvanaghavidyaḥ |",
                  "cejjammabhaṃ yasya maghānaghaḥ sanmatiḥ saddārātivighātadakṣaḥ ||10||",
                ]}
                translation="Hard-willed, devoted to his father, of intense nature and pure learning; if the birth-star is Maghā — sinless, right-minded, ever skilled at repelling enemies."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">
                  11. Pūrva Phalgunī (पूर्वाफाल्गुनी)
                </span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "शूरस्त्यागी साहसी भूरिभर्ता कामातुरोऽपि स्याच्छिरालोऽतिदक्षः ।",
                  "धूर्तः क्रूरोऽत्यन्तसञ्जातगर्वः पूर्वफल्गुन्यस्ति चेज्जन्मकाले ॥११॥",
                ]}
                transliteration={[
                  "śūrastyāgī sāhasī bhūribhartā kāmāturo'pi syācchirālo'tidakṣaḥ |",
                  "dhūrtaḥ krūro'tyantasañjātagarvaḥ pūrvaphalgunyasti cejjanmakāle ||11||",
                ]}
                translation="Brave, generous, bold, supporter of many, yet passion-driven, with prominent veins, and exceedingly clever; cunning, cruel, and conspicuously proud."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">
                  12. Uttara Phalgunī (उत्तराफाल्गुनी)
                </span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "दाता दयालुः सुतरां सुशीलो विशालकीर्तिर्नृपतेः प्रधानः ।",
                  "धीरो नरोऽत्यन्तमुदार नरः स्याच्चेदुत्तराफाल्गुनिका प्रसूतौ ॥१२॥",
                ]}
                transliteration={[
                  "dātā dayāluḥ sutarāṃ suśīlo viśālakīrtir nṛpateḥ pradhānaḥ |",
                  "dhīro naro'tyantamudāra naraḥ syācceduttarāphalgunikā prasūtau ||12||",
                ]}
                translation="Generous, compassionate, exceedingly good-natured, of wide renown and foremost among royal counselors; steady and exceedingly gentle."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">13. Hasta (हस्त)</span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "दाता मनस्वी सुतरां यशस्वी भूदेवदेवार्चनकृत्प्रयत्नः ।",
                  "प्रसूतिकाले यदि यस्य हस्तो हस्तोद्गता तस्य समस्तसम्पत् ॥१३॥",
                ]}
                transliteration={[
                  "dātā manasvī sutarāṃ yaśasvī bhūdevadevārcanakṛtprayatnaḥ |",
                  "prasūtikāle yadi yasya hasto hastodgatā tasya samastasampat ||13||",
                ]}
                translation="Generous, high-minded, exceedingly renowned, earnest in the worship of brahmins and gods; if his birth falls under Hasta, every fortune comes into his hand."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">14. Citrā (चित्रा)</span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "प्रतापसन्तापितशत्रुपक्षो नयेतिदक्षश्च विचित्रवासाः ।",
                  "प्रसूतिकाले यदि यस्य चित्रा बुद्धिर्विचित्रा खलु तस्य शास्त्रे ॥१४॥",
                ]}
                transliteration={[
                  "pratāpasantāpitāśatrupakṣo nayetidakṣaśca vicitravāsāḥ |",
                  "prasūtikāle yadi yasya citrā buddhirvicitrā khalu tasya śāstre ||14||",
                ]}
                translation="One whose foes are scorched by his valour, skilled in statecraft, wearing colorful garments; his intellect in the scriptures is remarkably multifaceted."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">15. Svātī (स्वाती)</span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "कन्दर्परूपः प्रभयासमेतः कान्तापरप्रीतिरतिप्रसन्नः ।",
                  "स्वाती प्रसूतौ मनुजस्य यस्य महीपतिप्राप्तविभूतियुक्तः ॥१५॥",
                ]}
                transliteration={[
                  "kandarparūpaḥ prabhayāsametaḥ kāntāparaprītiratiprasannaḥ |",
                  "svātī prasūtau manujasya yasya mahīpatiprāptavibhūtiyuktaḥ ||15||",
                ]}
                translation="Handsome as the god of love, endowed with radiance, dear to women, and ever cheerful; one born under Svātī gains wealth and honor from rulers."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">16. Viśākhā (विशाखा)</span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "सदानुरक्तोऽग्निसुरक्रियायां धातुक्रियायामपि चोग्रसौम्यः ।",
                  "यस्य प्रसूतौ च भवेद्विशाखा सखा न कस्यापि भवेन्मनुष्यः ॥१६॥",
                ]}
                transliteration={[
                  "sadānurakto'gnisurakriyāyāṃ dhātukriyāyāmapi cograsaumyaḥ |",
                  "yasya prasūtau ca bhavedviśākhā sakhā na kasyāpi bhavenmanuṣyaḥ ||16||",
                ]}
                translation="Ever devoted to the rites of fire and of the gods, and to metallurgy, by turns fierce and gentle; one born under Viśākhā becomes a true friend to no one."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">17. Anurādhā (अनुराधा)</span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "सत्कान्तिकीर्तिश्च सदोत्सवः स्याज्जेता रिपूणां च कलाप्रवीणः ।",
                  "स्यात्सम्भवे यस्य किलानुराधा सम्पद्विशाला विविधा च तस्य ॥१७॥",
                ]}
                transliteration={[
                  "satkāntikīrtiśca sadotsavaḥ syājj etā ripūṇāṃ ca kalāpraviṇaḥ |",
                  "syātsambhave yasya kilānurādhā sampadviśālā vividhā ca tasya ||17||",
                ]}
                translation="Of fine lustre and renown, ever festive, a conqueror of foes, and skilled in the fine arts; one born under Anurādhā attains vast and varied prosperity."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">18. Jyeṣṭhā (ज्येष्ठा)</span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "सत्कीर्तिकान्तिर्विश्रुतासमेतो वित्तान्वितोऽत्यन्तलसत्प्रतापः ।",
                  "श्रेष्ठः प्रतिष्ठो वदतां वरिष्ठो ज्येष्ठोद्भवः स्यात्पुरुषो विशेषात् ॥१८॥",
                ]}
                transliteration={[
                  "satkīrtikāntirviśrutāsameto vittānvito'tyantalasatpratāpaḥ |",
                  "śreṣṭhaḥ pratiṣṭho vadatāṃ variṣṭho jyeṣṭhodbhavaḥ syātpuruṣo viśeṣāt ||18||",
                ]}
                translation="Of fine renown and lustre, widely famed, wealthy, and brilliantly powerful; foremost, established, and chief among eloquent speakers."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">19. Mūla (मूल)</span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "सुखेन युक्तो धनवाहनाढ्यो हिंस्रो बलाढ्यः स्थिरकर्मकर्ता ।",
                  "प्रतापितारातिजनो मनुष्यो मूले कृती स्याज्जननं प्रपन्नः ॥४४॥",
                ]}
                transliteration={[
                  "sukhena yukto dhanavāhanāḍhyo hiṃsro balāḍhyaḥ sthirakarmakartā |",
                  "pratāpitārātijano manuṣyo mūle kṛtī syājjananaṃ prapannaḥ ||44||",
                ]}
                translation="Blessed with happiness, rich in wealth and conveyances, fierce yet powerful, steady in undertakings; scorching foes, accomplished, and wise."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">
                  20. Pūrva Āṣāḍhā (पूर्वाषाढा)
                </span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "भूयो भूयस्तोयपानानुरक्तो भोक्ता चञ्चद्वाग्विलासः सुशीलः ।",
                  "नूनं संपज्जायते तस्य गाढा पूर्वाषाढा जन्मभं यस्य पुंसः ॥४५॥",
                ]}
                transliteration={[
                  "bhūyo bhūyastoyapānānurakto bhoktā cañcadvāgvilāsaḥ suśīlaḥ |",
                  "nūnaṃ sampajjāyate tasya gāḍhā pūrvāṣāḍhā janmabhaṃ yasya puṃsaḥ ||45||",
                ]}
                translation="Eager to drink water again and again, fond of enjoyment, lively in speech, and of good disposition; for one whose birth-star is Pūrva Āṣāḍhā, deep prosperity surely follows."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">
                  21. Uttara Āṣāḍhā (उत्तराषाढा)
                </span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "दाता दयावान् विजयी विनीतः सत्कर्मकर्ता विभूतासमेतः ।",
                  "कान्तासुतावाप्तसुखो नितान्तं वैभवे सुवेषः पुरुषोऽभिमानी ॥४६॥",
                ]}
                transliteration={[
                  "dātā dayāvān vijayī vinītaḥ satkarmakartā vibhūtāsametaḥ |",
                  "kāntāsutāvāptasukho nitāntaṃ vaiśve suveṣaḥ puruṣo'bhimānī ||46||",
                ]}
                translation="Generous, compassionate, victorious, humble, a doer of righteous deeds, and endowed with prosperity; finding deep happiness through wife and son, well-attired, and self-respecting."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">
                  22. Abhijit (अभिजित् – Extra 28th Intercalary Star)
                </span>
              </h3>
              <p className={NAKSHATRA_SUBHEADING_CLASS}>
                The intercalary 28th star, between Uttarāṣāḍhā and Śravaṇa.
              </p>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "अतिसुललितकान्तिं सङ्गतः सज्जनानां ननु भवति विनीतश्चारुकीर्तिः सुरूपः ।",
                  "द्विजवरसुरभक्तिव्यक्तवाङ्मानोऽस्यादभिजिति यदि सुतिर्भूपतिः स स्ववंशे ॥४७॥",
                ]}
                transliteration={[
                  "atisulalitakāntiṃ saṅgataḥ sajjanānāṃ nanu bhavati vinītaścārukīrtiḥ surūpaḥ |",
                  "dvijavarasurabhaktivyaktavāgmānavo'syādabhijiti yadi sutirbhūpatiḥ sa svavaṃśe ||47||",
                ]}
                translation="Of exceedingly graceful beauty, dear to the virtuous, humble, of fine renown, and handsome; devoted to spiritual teachers and gods, clear-spoken — he becomes foremost in his lineage."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">23. Śravaṇa (श्रवण)</span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "शास्त्रानुरक्तो बहुपुत्रमित्रः सत्पात्रभक्तिर्विजितारिपक्षः ।",
                  "प्राज्ञः पुराणश्रवणप्रवीणश्चेज्जन्मकाले श्रवणा हि यस्य ॥४८॥",
                ]}
                transliteration={[
                  "śāstrānurakto bahuputramitraḥ satpātrabhaktirvijitāripakṣaḥ |",
                  "prājñaḥ purāṇaśravaṇapravīṇaścejjanmakāle śravaṇā hi yasya ||48||",
                ]}
                translation="Devoted to scripture, blessed with many children and friends, reverent to the worthy, and victorious over enemies; wise and adept in listening to the sacred Purāṇas."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">24. Dhaniṣṭhā (धनिष्ठा)</span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "आचारदातादरचारुशीलो धनाधिशाली बलवान् कृपालुः ।",
                  "यस्य प्रसूतौ च भवेद्धनिष्ठा महाप्रतिष्ठासहितो नरः स्यात् ॥४९॥",
                ]}
                transliteration={[
                  "ācāradātādaracāruśīlo dhanadhīśālī balavān kṛpāluḥ |",
                  "yasya prasūtau ca bhaveddhaniṣṭhā mahāpratiṣṭhāsahito naraḥ syāt ||49||",
                ]}
                translation="Of virtuous conduct, gracious and worthy of respect, exceedingly wealthy, strong, and compassionate; one whose birth is in Dhaniṣṭhā attains great public standing."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">
                  25. Śatabhiṣā (शतभिषज्)
                </span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "शीतभीरुरतिसाहसी सदा निष्ठुरो हि चतुरो नरो भवेत् ।",
                  "वैरिणामतिशयेन दारुणो वारुणोडुनि च यस्य संभवः ॥५०॥",
                ]}
                transliteration={[
                  "śītabhīruratisāhasī sadā niṣṭhuro hi caturo naro bhavet |",
                  "vairiṇāmatiśayena dāruṇo vāruṇoḍuni ca yasya sambhavaḥ ||50||",
                ]}
                translation="Fearful of cold, exceedingly bold, ever severe, and clever; one whose birth-star is Śatabhiṣā is formidable to his adversaries."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">
                  26. Pūrva Bhādrapadā (पूर्वभाद्रपदा)
                </span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "जितेन्द्रियः सर्वकलासु दक्षो जितारिपक्षः खलु यस्य नित्यम् ।",
                  "भवेन्मनीषा सुतरामपूर्वा पूर्वादिका भाद्रपदा प्रसूतौ ॥५१॥",
                ]}
                transliteration={[
                  "jitendriyaḥ sarvakalāsu dakṣo jitāripakṣaḥ khalu yasya nityam |",
                  "bhavenmanīṣā sutarāmapūrvā pūrvādikā bhādrapadā prasūtau ||51||",
                ]}
                translation="Master of his senses, skilled in all the arts, one who ever conquers his foes; endowed with truly extraordinary and peerless intellect."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">
                  27. Uttarā Bhādrapadā (उत्तरभाद्रपदा)
                </span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "कुलस्य मध्येऽधिकभूषणं च नात्युच्चदेहः शुभकर्मकर्ता ।",
                  "यस्योत्तराभाद्रपदा च जन्म्यां धन्यो भवेन्मानधनो वदान्यः ॥५२॥",
                ]}
                transliteration={[
                  "kulasya madhye'dhikabhūṣaṇaṃ ca nātyuccadehaḥ śubhakarmakartā |",
                  "yasyottarābhādrapadā ca janmyāṃ dhanyo bhavenmānadhano vadānyaḥ ||52||",
                ]}
                translation="A crowning jewel to his lineage, of moderate stature, and a doer of auspicious deeds; blessed, proud of his honor, wealthy, and magnanimous."
                translationLabel="Meaning:"
              />
            </section>

            <section className="space-y-5">
              <h3 className={NAKSHATRA_HEADING_CLASS}>
                <span className="normal-case">28. Revatī (रेवती)</span>
              </h3>
              <div
                aria-hidden="true"
                className="h-px w-full bg-[#D9A94F]/60"
              />
              <OlaichuvadiShloka
                heading="॥ संस्कृत श्लोकः ॥"
                sanskrit={[
                  "चारुशीलविभवो जितेन्द्रियः सद्गुणानुभवनेकमानसः ।",
                  "मानवो ननु भवेन्महामती रेवती भवति यस्य जन्मभम् ॥५३॥",
                ]}
                transliteration={[
                  "cāruśīlavibhavo jitendriyaḥ sadguṇānubhavānekamānasaḥ |",
                  "mānavaḥ nanu bhavenmahāmatī revatī bhavati yasya janmabham ||53||",
                ]}
                translation="Of gracious disposition and sovereign prosperity, self-controlled, his mind fixed purely on the experience of virtue; a person of towering intellect."
                translationLabel="Meaning:"
              />
            </section>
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
