export interface PurposeOption {
  id: string;
  title: string;
  description: string;
}

export const PURPOSE_OPTIONS: PurposeOption[] = [
  {
    id: "jobs-career",
    title: "Jobs & Career",
    description: "Applications, interviews, joining",
  },
  {
    id: "matrimony-profile",
    title: "Matrimony Profile",
    description: "Profile launch & matchmaking",
  },
  {
    id: "marriage-vivaha",
    title: "Marriage (Vivaha)",
    description: "Sacred wedding date & lagna",
  },
  {
    id: "first-night-nishekam",
    title: "First Night (Nishekam)",
    description: "Auspicious union & harmony",
  },
  {
    id: "poojas-havans",
    title: "Poojas & Havans",
    description: "Griha Shanti, homams, rites",
  },
  {
    id: "upanayana-janeu",
    title: "Upanayana (Janeu)",
    description: "Sacred thread ceremony",
  },
  {
    id: "griha-pravesh",
    title: "Griha Pravesh",
    description: "Housewarming & new home",
  },
  {
    id: "business-shop",
    title: "Business / Shop",
    description: "Vyapar Aarambh, venture start",
  },
  {
    id: "property-vehicle",
    title: "Property & Vehicle",
    description: "Buying property or vehicle",
  },
  {
    id: "purchase-of-jewels",
    title: "Purchase of Jewels",
    description: "Gold, silver & precious stones",
  },
  {
    id: "baby-shower",
    title: "Baby Shower",
    description: "Seemantham & Pumsavana",
  },
  {
    id: "conception-fertility",
    title: "Conception & Fertility",
    description: "IVF, IUI, medical procedures & natural",
  },
];

export interface PurposeSelectOption {
  value: string;
  label: string;
  cardId?: string;
}

// The dropdown labels are intentionally distinct from the shorter card titles.
// Each label is also the submitted purpose value; cardId keeps the two controls
// in sync for the auspicious purposes that have a selection card.
export const PURPOSE_SELECT_OPTIONS: PurposeSelectOption[] = [
  {
    value: "Applying for Jobs / Career Submissions",
    label: "Applying for Jobs / Career Submissions",
    cardId: "jobs-career",
  },
  {
    value: "Conception & Fertility Procedures (IVF / IUI / Natural)",
    label: "Conception & Fertility Procedures (IVF / IUI / Natural)",
    cardId: "conception-fertility",
  },
  {
    value: "Purchase of Jewels / Gold (Swarna / Ratna Kraya)",
    label: "Purchase of Jewels / Gold (Swarna / Ratna Kraya)",
    cardId: "purchase-of-jewels",
  },
  {
    value: "Baby Shower (Seemantham / Pumsavana)",
    label: "Baby Shower (Seemantham / Pumsavana)",
    cardId: "baby-shower",
  },
  {
    value: "Applying in Matrimony Site / Profile Creation",
    label: "Applying in Matrimony Site / Profile Creation",
    cardId: "matrimony-profile",
  },
  {
    value: "Marriage Date & Time (Vivaha Muhurta)",
    label: "Marriage Date & Time (Vivaha Muhurta)",
    cardId: "marriage-vivaha",
  },
  {
    value: "First Night Date & Time (Nishekam / Union)",
    label: "First Night Date & Time (Nishekam / Union)",
    cardId: "first-night-nishekam",
  },
  {
    value:
      "Conducting Religious Ceremonies in Home (Griha Shanti, Havans)",
    label:
      "Conducting Religious Ceremonies in Home (Griha Shanti, Havans)",
    cardId: "poojas-havans",
  },
  {
    value: "Right Time for Upanayana (Sacred Thread Ceremony)",
    label: "Right Time for Upanayana (Sacred Thread Ceremony)",
    cardId: "upanayana-janeu",
  },
  {
    value: "Housewarming (Griha Pravesh)",
    label: "Housewarming (Griha Pravesh)",
    cardId: "griha-pravesh",
  },
  {
    value: "Starting Business / Shop / Venture (Vyapar Aarambh)",
    label: "Starting Business / Shop / Venture (Vyapar Aarambh)",
    cardId: "business-shop",
  },
  {
    value: "Buying Property or Vehicle (Bhumi / Vahana)",
    label: "Buying Property or Vehicle (Bhumi / Vahana)",
    cardId: "property-vehicle",
  },
  {
    value: "General Auspicious / New Beginnings (Sarva Karya)",
    label: "General Auspicious / New Beginnings (Sarva Karya)",
  },
  {
    value: "Naming Ceremony (Namakaranam)",
    label: "Naming Ceremony (Namakaranam)",
  },
  {
    value: "Education / Learning (Vidya Arambha)",
    label: "Education / Learning (Vidya Arambha)",
  },
  {
    value: "Journey / Long Travel (Yatra)",
    label: "Journey / Long Travel (Yatra)",
  },
];

export interface TimeFrameOption {
  days: number;
  label: string;
  description: string;
}

export const TIME_FRAMES: TimeFrameOption[] = [
  {
    days: 7,
    label: "7 Days",
    description: "Within 7 Days (Next 1 Week)",
  },
  {
    days: 14,
    label: "14 Days",
    description: "Within 14 Days (Next 2 Weeks)",
  },
  {
    days: 30,
    label: "30 Days (1 Mo)",
    description: "Within 30 Days (Next 1 Month)",
  },
  {
    days: 60,
    label: "60 Days",
    description: "Within 60 Days (Next 2 Months)",
  },
];

// Internal values keep the existing IAST identifiers used by form payloads and
// any calculation integration; labels match the Subha Muhurta reference exactly.
export interface NakshatraOption {
  value: string;
  label: string;
}

export const NAKSHATRA_OPTIONS: NakshatraOption[] = [
  { value: "Aśvinī", label: "Ashwini (अश्विनी)" },
  { value: "Bharanī", label: "Bharani (भरणी)" },
  { value: "Kṛttikā", label: "Krittika (कृत्तिका)" },
  { value: "Rohiṇī", label: "Rohini (रोहिणी)" },
  { value: "Mṛgaśīrṣa", label: "Mrigashira (मृगशीर्ष)" },
  { value: "Ārdrā", label: "Ardra (आर्द्रा)" },
  { value: "Punarvasū", label: "Punarvasu (पुनर्वसु)" },
  { value: "Puṣya", label: "Pushya (पुष्य)" },
  { value: "Aśleṣā", label: "Ashlesha (आश्लेषा)" },
  { value: "Maghā", label: "Magha (मघा)" },
  { value: "Pūrva Phālgunī", label: "Purva Phalguni (पूर्वाफाल्गुनी)" },
  { value: "Uttara Phālgunī", label: "Uttara Phalguni (उत्तराफाल्गुनी)" },
  { value: "Hastā", label: "Hasta (हस्त)" },
  { value: "Citrā", label: "Chitra (चित्रा)" },
  { value: "Svātī", label: "Swati (स्वाति)" },
  { value: "Viśākhā", label: "Vishakha (विशाखा)" },
  { value: "Anurādhā", label: "Anuradha (अनुराधा)" },
  { value: "Jyeṣṭhā", label: "Jyeshtha (ज्येष्ठा)" },
  { value: "Mūla", label: "Mula (मूल)" },
  { value: "Pūrva Aṣāḍhā", label: "Purva Ashadha (पूर्वाषाढ़ा)" },
  { value: "Uttara Aṣāḍhā", label: "Uttara Ashadha (उत्तराषाढ़ा)" },
  { value: "Śravaṇā", label: "Shravana (श्रवण)" },
  { value: "Dhaniṣṭhā", label: "Dhanishta (धनिष्ठा)" },
  { value: "Śatabhiṣā", label: "Shatabhisha (शतभिषा)" },
  { value: "Pūrva Bhādrapadā", label: "Purva Bhadrapada (पूर्वाभाद्रपदा)" },
  { value: "Uttara Bhādrapadā", label: "Uttara Bhadrapada (उत्तराभाद्रपदा)" },
  { value: "Revatī", label: "Revati (रेवती)" },
];

// Display labels match the Subha Muhurta reference; each label is also the
// selected value submitted in the form's janmaRashi field.
export const RASHI_OPTIONS = [
  "Mesha (Aries / मेष)",
  "Vrishabha (Taurus / वृषभ)",
  "Mithuna (Gemini / मिथुन)",
  "Karka (Cancer / कर्क)",
  "Simha (Leo / सिंह)",
  "Kanya (Virgo / कन्या)",
  "Tula (Libra / तुला)",
  "Vrishchika (Scorpio / वृश्चिक)",
  "Dhanu (Sagittarius / धनु)",
  "Makara (Capricorn / मकर)",
  "Kumbha (Aquarius / कुंभ)",
  "Meena (Pisces / मीन)",
] as const;
