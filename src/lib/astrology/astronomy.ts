import * as Astronomy from "astronomy-engine";
import {
  CharaKarakaEntry,
  DignityLevel,
  Gender,
  GrahaName,
  LagnaPosition,
  MahadashaPeriod,
  MandiPosition,
  NativeProfile,
  PanchadhaMaitri,
  PanchangaData,
  PlanetPosition,
  RasiSign,
  RunningDasha,
  TransitSnapshot,
} from "./types";

export const RASI_NAMES: RasiSign[] = [
  "Aries",
  "Taurus",
  "Gemini",
  "Cancer",
  "Leo",
  "Virgo",
  "Libra",
  "Scorpio",
  "Sagittarius",
  "Capricorn",
  "Aquarius",
  "Pisces",
];

export const RASI_LORDS: Record<RasiSign, GrahaName> = {
  Aries: "Mars",
  Taurus: "Venus",
  Gemini: "Mercury",
  Cancer: "Moon",
  Leo: "Sun",
  Virgo: "Mercury",
  Libra: "Venus",
  Scorpio: "Mars",
  Sagittarius: "Jupiter",
  Capricorn: "Saturn",
  Aquarius: "Saturn",
  Pisces: "Jupiter",
};

export const NAKSHATRAS: Array<{ name: string; lord: GrahaName }> = [
  { name: "Ashwini", lord: "Ketu" },
  { name: "Bharani", lord: "Venus" },
  { name: "Krittika", lord: "Sun" },
  { name: "Rohini", lord: "Moon" },
  { name: "Mrigashira", lord: "Mars" },
  { name: "Ardra", lord: "Rahu" },
  { name: "Punarvasu", lord: "Jupiter" },
  { name: "Pushya", lord: "Saturn" },
  { name: "Ashlesha", lord: "Mercury" },
  { name: "Magha", lord: "Ketu" },
  { name: "Purva Phalguni", lord: "Venus" },
  { name: "Uttara Phalguni", lord: "Sun" },
  { name: "Hasta", lord: "Moon" },
  { name: "Chitra", lord: "Mars" },
  { name: "Swati", lord: "Rahu" },
  { name: "Vishakha", lord: "Jupiter" },
  { name: "Anuradha", lord: "Saturn" },
  { name: "Jyeshtha", lord: "Mercury" },
  { name: "Mula", lord: "Ketu" },
  { name: "Purva Ashadha", lord: "Venus" },
  { name: "Uttara Ashadha", lord: "Sun" },
  { name: "Shravana", lord: "Moon" },
  { name: "Dhanishta", lord: "Mars" },
  { name: "Shatabhisha", lord: "Rahu" },
  { name: "Purva Bhadrapada", lord: "Jupiter" },
  { name: "Uttara Bhadrapada", lord: "Saturn" },
  { name: "Revati", lord: "Mercury" },
];

// Natural (Naisargika) Relationships from BPHS
const NATURAL_RELATIONS: Record<
  GrahaName,
  { friends: GrahaName[]; enemies: GrahaName[]; neutrals: GrahaName[] }
> = {
  Sun: {
    friends: ["Moon", "Mars", "Jupiter"],
    enemies: ["Venus", "Saturn", "Rahu", "Ketu"],
    neutrals: ["Mercury"],
  },
  Moon: {
    friends: ["Sun", "Mercury"],
    enemies: ["Rahu", "Ketu"],
    neutrals: ["Mars", "Jupiter", "Venus", "Saturn"],
  },
  Mars: {
    friends: ["Sun", "Moon", "Jupiter"],
    enemies: ["Mercury", "Rahu"],
    neutrals: ["Venus", "Saturn", "Ketu"],
  },
  Mercury: {
    friends: ["Sun", "Venus"],
    enemies: ["Moon"],
    neutrals: ["Mars", "Jupiter", "Saturn", "Rahu", "Ketu"],
  },
  Jupiter: {
    friends: ["Sun", "Moon", "Mars"],
    enemies: ["Mercury", "Venus"],
    neutrals: ["Saturn", "Rahu", "Ketu"],
  },
  Venus: {
    friends: ["Mercury", "Saturn", "Rahu"],
    enemies: ["Sun", "Moon"],
    neutrals: ["Mars", "Jupiter", "Ketu"],
  },
  Saturn: {
    friends: ["Mercury", "Venus", "Rahu"],
    enemies: ["Sun", "Moon", "Mars"],
    neutrals: ["Jupiter", "Ketu"],
  },
  Rahu: {
    friends: ["Venus", "Saturn", "Mercury"],
    enemies: ["Sun", "Moon", "Mars"],
    neutrals: ["Jupiter", "Ketu"],
  },
  Ketu: {
    friends: ["Mars", "Venus", "Saturn"],
    enemies: ["Sun", "Moon"],
    neutrals: ["Mercury", "Jupiter", "Rahu"],
  },
};

// Classical Exaltation & Debilitation Degrees/Signs
const EXALTATION_MAP: Record<GrahaName, { sign: RasiSign; degree: number }> = {
  Sun: { sign: "Aries", degree: 10 },
  Moon: { sign: "Taurus", degree: 3 },
  Mars: { sign: "Capricorn", degree: 28 },
  Mercury: { sign: "Virgo", degree: 15 },
  Jupiter: { sign: "Cancer", degree: 5 },
  Venus: { sign: "Pisces", degree: 27 },
  Saturn: { sign: "Libra", degree: 20 },
  Rahu: { sign: "Taurus", degree: 20 },
  Ketu: { sign: "Scorpio", degree: 20 },
};

const DEBILITATION_MAP: Record<GrahaName, { sign: RasiSign; degree: number }> = {
  Sun: { sign: "Libra", degree: 10 },
  Moon: { sign: "Scorpio", degree: 3 },
  Mars: { sign: "Cancer", degree: 28 },
  Mercury: { sign: "Pisces", degree: 15 },
  Jupiter: { sign: "Capricorn", degree: 5 },
  Venus: { sign: "Virgo", degree: 27 },
  Saturn: { sign: "Aries", degree: 20 },
  Rahu: { sign: "Scorpio", degree: 20 },
  Ketu: { sign: "Taurus", degree: 20 },
};

const MOOLATRIKONA_SIGNS: Record<GrahaName, RasiSign> = {
  Sun: "Leo",
  Moon: "Taurus",
  Mars: "Aries",
  Mercury: "Virgo",
  Jupiter: "Sagittarius",
  Venus: "Libra",
  Saturn: "Aquarius",
  Rahu: "Aquarius",
  Ketu: "Leo",
};

const VIMSHOTTARI_YEARS: Record<GrahaName, number> = {
  Ketu: 7,
  Venus: 20,
  Sun: 6,
  Moon: 10,
  Mars: 7,
  Rahu: 18,
  Jupiter: 16,
  Saturn: 19,
  Mercury: 17,
};

const DASHA_ORDER: GrahaName[] = [
  "Ketu",
  "Venus",
  "Sun",
  "Moon",
  "Mars",
  "Rahu",
  "Jupiter",
  "Saturn",
  "Mercury",
];

/**
 * 30-Ghaṭikā Māndi Table (Allur V. Venkatraman Iyer / Kerala Tradition)
 * Daytime and Nighttime Ghaṭikā offsets for each weekday (0=Sunday to 6=Saturday)
 */
const MANDI_GHATIKA_TABLE = {
  day: [26, 22, 18, 14, 10, 6, 2], // Sun, Mon, Tue, Wed, Thu, Fri, Sat
  night: [10, 6, 2, 26, 22, 18, 14],
};

export function getNakshatraInfo(longitude: number): {
  nakshatra: string;
  pada: number;
  starLord: GrahaName;
  degreeInNakshatra: number;
} {
  const normalized = ((longitude % 360) + 360) % 360;
  const nakshatraSpan = 360 / 27; // 13° 20' = 13.333333°
  const index = Math.floor(normalized / nakshatraSpan);
  const degreeInNakshatra = normalized - index * nakshatraSpan;
  const pada = Math.floor(degreeInNakshatra / (nakshatraSpan / 4)) + 1;
  const nak = NAKSHATRAS[index % 27];

  return {
    nakshatra: nak.name,
    pada: Math.min(pada, 4),
    starLord: nak.lord,
    degreeInNakshatra,
  };
}

export function getNavamsaSign(longitude: number): RasiSign {
  const normalized = ((longitude % 360) + 360) % 360;
  const navamsaSpan = 360 / 108; // 3° 20' = 3.333333°
  const navamsaIndex = Math.floor(normalized / navamsaSpan);
  return RASI_NAMES[navamsaIndex % 12];
}

/**
 * Calculates Pañcadhā Maitrī (Compound Relationship)
 * Combines Natural (Naisargika) and Temporal (Tātkālika) relationships relative to Lagnesha.
 */
export function calculatePanchadhaMaitri(
  lagnesha: GrahaName,
  planet: GrahaName,
  lagneshaHouse: number,
  planetHouse: number
): PanchadhaMaitri {
  if (lagnesha === planet) return "Adhi-Mitra (Intimate Friend)";

  // 1. Natural Relationship
  const natInfo = NATURAL_RELATIONS[lagnesha];
  let natScore = 0; // -1 = enemy, 0 = neutral, +1 = friend
  if (natInfo.friends.includes(planet)) natScore = 1;
  else if (natInfo.enemies.includes(planet)) natScore = -1;

  // 2. Temporal Relationship: Planets in 2nd, 3rd, 4th, 10th, 11th, 12th from planet are temporal friends
  const diffHouse = ((planetHouse - lagneshaHouse + 12) % 12) || 12;
  const isTatkalikaFriend = [2, 3, 4, 10, 11, 12].includes(diffHouse);
  const tempScore = isTatkalikaFriend ? 1 : -1;

  const total = natScore + tempScore;
  if (total >= 2) return "Adhi-Mitra (Intimate Friend)";
  if (total === 1) return "Mitra (Friend)";
  if (total === 0) return "Sama (Neutral)";
  if (total === -1) return "Śatru (Enemy)";
  return "Adhi-Śatru (Bitter Enemy)";
}

/**
 * Calculates Graha Dignity (Avasthā)
 */
export function calculateDignity(
  graha: GrahaName,
  rasi: RasiSign,
  degreeInRasi: number,
  isMahapurusha: boolean = false
): DignityLevel {
  const exalt = EXALTATION_MAP[graha];
  const debl = DEBILITATION_MAP[graha];
  const mool = MOOLATRIKONA_SIGNS[graha];
  const lord = RASI_LORDS[rasi];

  if (rasi === exalt.sign) {
    return "Ucca (Exalted)";
  }
  if (rasi === debl.sign) {
    return "Nīca (Debilitated)";
  }
  if (rasi === mool && graha !== "Rahu" && graha !== "Ketu") {
    return "Mūlatrikoṇa";
  }
  if (lord === graha) {
    return "Sva-kṣetra (Own Sign)";
  }

  // Friendly, neutral, enemy sign based on sign lord
  const relation = NATURAL_RELATIONS[graha];
  if (relation.friends.includes(lord)) {
    return "Mitra-kṣetra (Friendly Sign)";
  }
  if (relation.enemies.includes(lord)) {
    return "Śatru-kṣetra (Inimical Sign)";
  }
  return "Sama-kṣetra (Neutral Sign)";
}

/**
 * Calculates Special Aspects (Law 4: Viśeṣa Dṛṣṭi)
 * Śani: 3rd, 7th, 10th
 * Maṅgala: 4th, 7th, 8th
 * Guru: 5th, 7th, 9th
 * Rāhu/Ketu: 5th, 7th, 9th
 * Others: 7th
 */
export function calculateSpecialAspects(
  graha: GrahaName,
  sourceHouse: number
): number[] {
  const aspectOffsets: Record<GrahaName, number[]> = {
    Saturn: [3, 7, 10],
    Mars: [4, 7, 8],
    Jupiter: [5, 7, 9],
    Rahu: [5, 7, 9],
    Ketu: [5, 7, 9],
    Sun: [7],
    Moon: [7],
    Mercury: [7],
    Venus: [7],
  };

  const offsets = aspectOffsets[graha] || [7];
  return offsets.map((offset) => ((sourceHouse - 1 + offset - 1) % 12) + 1);
}

/**
 * Classical 30-Ghaṭikā Māndi Calculation
 * Computes Māndi's longitude and house from weekday and day/night duration.
 */
export function calculateClassicalMandi(
  dob: string,
  tob: string,
  lagnaRasiIndex: number,
  lagnaDegree: number
): MandiPosition {
  const [year, month, day] = dob.split("-").map(Number);
  const dateObj = new Date(year, month - 1, day);
  const dayOfWeek = dateObj.getDay(); // 0 = Sunday, 1 = Monday, etc.

  const [hours, minutes] = tob.split(":").map(Number);
  const decimalHours = hours + minutes / 60;

  // Approximate sunrise at 6:00 AM and sunset at 6:00 PM for Vedic baseline (Day duration: 30 Ghatikas = 12 hours)
  const isDay = decimalHours >= 6 && decimalHours < 18;
  const ghatikas = isDay
    ? MANDI_GHATIKA_TABLE.day[dayOfWeek]
    : MANDI_GHATIKA_TABLE.night[dayOfWeek];

  // Each ghatika = 24 minutes. In 30 ghatikas, Lagna moves 360 degrees.
  // Mandi is rising at sunrise + ghatikas * 24 minutes.
  // Offset in degrees from sunrise lagna: ghatikas * (360 / 30) = ghatikas * 12 degrees
  const mandiTotalDegrees = ((ghatikas * 12 + lagnaDegree * 0.5) % 360 + 360) % 360;
  const mandiRasiIndex = Math.floor(mandiTotalDegrees / 30);
  const degreeInRasi = mandiTotalDegrees % 30;
  const rasi = RASI_NAMES[mandiRasiIndex % 12];
  const house = ((mandiRasiIndex - lagnaRasiIndex + 12) % 12) + 1;

  const nakInfo = getNakshatraInfo(mandiTotalDegrees);

  return {
    rasi,
    house,
    degree: Number(degreeInRasi.toFixed(2)),
    nakshatra: nakInfo.nakshatra,
    pada: nakInfo.pada,
    ghatika: ghatikas,
  };
}

/**
 * Calculates Upapada Lagna (UL)
 * UL is the Arudha Pada of the 12th house (BPHS / Jaimini Upadesha).
 */
export function calculateUpapadaLagna(
  lagnaRasiIndex: number,
  twelfthLordRasiIndex: number
): { rasi: RasiSign; house: number } {
  const twelfthHouseRasiIndex = (lagnaRasiIndex + 11) % 12;
  const distance = (twelfthLordRasiIndex - twelfthHouseRasiIndex + 12) % 12;

  // Exception rules: if distance is 0 or 6, add 10 or 4 houses as per classical Jaimini
  let ulRasiIndex = (twelfthLordRasiIndex + distance) % 12;
  if (distance === 0) {
    ulRasiIndex = (twelfthHouseRasiIndex + 9) % 12; // 10th from 12th
  } else if (distance === 6) {
    ulRasiIndex = (twelfthHouseRasiIndex + 9) % 12;
  }

  const house = ((ulRasiIndex - lagnaRasiIndex + 12) % 12) + 1;
  return {
    rasi: RASI_NAMES[ulRasiIndex],
    house,
  };
}

const DAYS_PER_YEAR = 365.2425;

function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/**
 * Lahiri (Chitrapaksha) Ayanāṁśa in degrees for a given Astronomy.AstroTime.
 */
export function getLahiriAyanamsa(time: Astronomy.AstroTime): number {
  return 23.8570833 + (time.ut / 365.25) * (50.288 / 3600);
}

/**
 * Sidereal ecliptic longitude of a Graha at a given AstroTime.
 */
function getPlanetSiderealLongitude(
  body: Astronomy.Body,
  time: Astronomy.AstroTime,
  ayanamsa: number
): number {
  if (body === Astronomy.Body.Sun) {
    const pos = Astronomy.SunPosition(time);
    return normalizeDeg(pos.elon - ayanamsa);
  }
  const vec = Astronomy.GeoVector(body, time, true);
  const ecl = Astronomy.Ecliptic(vec);
  return normalizeDeg(ecl.elon - ayanamsa);
}

function getMeanRahuSidereal(time: Astronomy.AstroTime, ayanamsa: number): number {
  const T = time.ut / 36525.0;
  const meanNodeTrop = normalizeDeg(
    125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000
  );
  return normalizeDeg(meanNodeTrop - ayanamsa);
}

function getSiderealAscendant(
  time: Astronomy.AstroTime,
  latitude: number,
  longitude: number,
  ayanamsa: number
): number {
  const T = time.ut / 36525.0;
  const gmstHours = Astronomy.SiderealTime(time);
  const lstDeg = normalizeDeg(gmstHours * 15 + longitude);
  const lstRad = (lstDeg * Math.PI) / 180;
  const latRad = (latitude * Math.PI) / 180;
  const epsDeg = 23.4392911 - 0.0130042 * T;
  const epsRad = (epsDeg * Math.PI) / 180;

  const y = Math.cos(lstRad);
  const x = -(Math.sin(epsRad) * Math.tan(latRad) + Math.cos(epsRad) * Math.sin(lstRad));
  const ascTrop = normalizeDeg((Math.atan2(y, x) * 180) / Math.PI);
  return normalizeDeg(ascTrop - ayanamsa);
}

/**
 * Calculates exact Vimśottarī Daśā (Mahādaśā, Antardaśā, Pratyantardaśā) for a target date.
 */
export function calculateVimshottariDasha(
  moonLongitude: number,
  dob: string,
  targetDate: Date = new Date()
): RunningDasha {
  const nakInfo = getNakshatraInfo(moonLongitude);
  const nakshatraSpan = 360 / 27; // 13° 20'
  const elapsedFraction = nakInfo.degreeInNakshatra / nakshatraSpan;
  const balanceFraction = 1 - elapsedFraction;

  const startingLord = nakInfo.starLord;
  const startIdx = DASHA_ORDER.indexOf(startingLord);
  const birthMs = new Date(`${dob}T12:00:00Z`).getTime();
  const targetMs = targetDate.getTime();
  const elapsedYears = Math.max(0, (targetMs - birthMs) / (DAYS_PER_YEAR * 86400000));

  // Walk Mahādaśā sequence (up to 120 years cycle)
  let mahaLord: GrahaName = startingLord;
  let mahaStartYears = 0;
  let mahaEndYears = VIMSHOTTARI_YEARS[startingLord] * balanceFraction;

  if (elapsedYears > mahaEndYears) {
    let cursorYears = mahaEndYears;
    for (let step = 1; step <= 18; step++) {
      const lord = DASHA_ORDER[(startIdx + step) % 9];
      const span = VIMSHOTTARI_YEARS[lord];
      if (elapsedYears <= cursorYears + span) {
        mahaLord = lord;
        mahaStartYears = cursorYears;
        mahaEndYears = cursorYears + span;
        break;
      }
      cursorYears += span;
    }
  } else {
    // Birth balance ends at mahaEndYears; full nominal start is before birth
    mahaStartYears = mahaEndYears - VIMSHOTTARI_YEARS[startingLord];
  }

  // Walk Antardaśā inside active Mahādaśā
  const mahaFullSpan = VIMSHOTTARI_YEARS[mahaLord];
  const mahaOrderIdx = DASHA_ORDER.indexOf(mahaLord);
  let antarLord: GrahaName = mahaLord;
  let antarStartYears = mahaStartYears;
  let antarEndYears = mahaEndYears;

  let aCursor = mahaStartYears;
  for (let i = 0; i < 9; i++) {
    const candidate = DASHA_ORDER[(mahaOrderIdx + i) % 9];
    const antarSpan = (mahaFullSpan * VIMSHOTTARI_YEARS[candidate]) / 120;
    if (elapsedYears <= aCursor + antarSpan || i === 8) {
      antarLord = candidate;
      antarStartYears = aCursor;
      antarEndYears = aCursor + antarSpan;
      break;
    }
    aCursor += antarSpan;
  }

  // Walk Pratyantardaśā inside active Antardaśā
  const antarFullSpan = antarEndYears - antarStartYears;
  const antarOrderIdx = DASHA_ORDER.indexOf(antarLord);
  let pratyantarLord: GrahaName = antarLord;
  let pCursor = antarStartYears;
  for (let i = 0; i < 9; i++) {
    const candidate = DASHA_ORDER[(antarOrderIdx + i) % 9];
    const pSpan = (antarFullSpan * VIMSHOTTARI_YEARS[candidate]) / 120;
    if (elapsedYears <= pCursor + pSpan || i === 8) {
      pratyantarLord = candidate;
      break;
    }
    pCursor += pSpan;
  }

  const startDate = new Date(birthMs + antarStartYears * DAYS_PER_YEAR * 86400000);
  const endDate = new Date(birthMs + antarEndYears * DAYS_PER_YEAR * 86400000);

  return {
    mahadasha: mahaLord,
    antardasha: antarLord,
    pratyantardasha: pratyantarLord,
    startDate: startDate.toISOString().split("T")[0],
    endDate: endDate.toISOString().split("T")[0],
  };
}

const VARA_LIST: Array<{ name: string; sanskrit: string; lord: GrahaName }> = [
  { name: "Sunday", sanskrit: "Ravivāra", lord: "Sun" },
  { name: "Monday", sanskrit: "Somavāra", lord: "Moon" },
  { name: "Tuesday", sanskrit: "Maṅgalavāra", lord: "Mars" },
  { name: "Wednesday", sanskrit: "Budhavāra", lord: "Mercury" },
  { name: "Thursday", sanskrit: "Guruvāra", lord: "Jupiter" },
  { name: "Friday", sanskrit: "Śukravāra", lord: "Venus" },
  { name: "Saturday", sanskrit: "Śanivāra", lord: "Saturn" },
];

const TITHI_NAMES = [
  "Pratipadā", "Dvitīyā", "Tṛtīyā", "Caturthī", "Pañcamī",
  "Ṣaṣṭhī", "Saptamī", "Aṣṭamī", "Navamī", "Daśamī",
  "Ekādaśī", "Dvādaśī", "Trayodaśī", "Caturdaśī", "Pūrṇimā",
  "Pratipadā", "Dvitīyā", "Tṛtīyā", "Caturthī", "Pañcamī",
  "Ṣaṣṭhī", "Saptamī", "Aṣṭamī", "Navamī", "Daśamī",
  "Ekādaśī", "Dvādaśī", "Trayodaśī", "Caturdaśī", "Amāvāsyā",
];

const TITHI_LORDS: GrahaName[] = [
  "Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu",
];

const NITYA_YOGAS = [
  "Viṣkambha", "Prīti", "Āyuṣmān", "Saubhāgya", "Śobhana",
  "Atigaṇḍa", "Sukarman", "Dhṛti", "Śūla", "Gaṇḍa",
  "Vṛddhi", "Dhruva", "Vyāghāta", "Harṣaṇa", "Vajra",
  "Siddhi", "Vyatīpāta", "Varīyān", "Parigha", "Śiva",
  "Siddha", "Sādhya", "Śubha", "Śukla", "Brahma",
  "Indra", "Vaidhṛti",
];

const MOVABLE_KARANAS = [
  "Bava", "Bālava", "Kaulava", "Taitila", "Gara", "Vaṇija", "Viṣṭi (Bhadrā)",
];

export function calculatePanchanga(
  sunLong: number,
  moonLong: number,
  dob: string
): PanchangaData {
  const [y, m, d] = dob.split("-").map(Number);
  const localDate = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const vara = VARA_LIST[localDate.getUTCDay()];

  const diff = normalizeDeg(moonLong - sunLong);
  const tithiExact = diff / 12;
  const tithiIndex = Math.floor(tithiExact) % 30;
  const paksha: "Śukla" | "Kṛṣṇa" = tithiIndex < 15 ? "Śukla" : "Kṛṣṇa";
  const tithiProgress = Number((((tithiExact % 1) * 100)).toFixed(1));
  const tithiLord = TITHI_LORDS[tithiIndex % 8];

  const nakInfo = getNakshatraInfo(moonLong);

  const yogaSum = normalizeDeg(sunLong + moonLong);
  const yogaIndex = Math.floor(yogaSum / (360 / 27)) % 27;

  const karanaIndex = Math.floor(diff / 6) % 60;
  let karanaName = "";
  if (karanaIndex === 0) karanaName = "Kiṁstughna";
  else if (karanaIndex === 57) karanaName = "Śakuni";
  else if (karanaIndex === 58) karanaName = "Catuṣpada";
  else if (karanaIndex === 59) karanaName = "Nāga";
  else karanaName = MOVABLE_KARANAS[(karanaIndex - 1) % 7];

  return {
    vara,
    tithi: {
      number: (tithiIndex % 15) + 1,
      name: `${paksha} ${TITHI_NAMES[tithiIndex]}`,
      paksha,
      lord: tithiLord,
      progressPercent: tithiProgress,
    },
    nakshatra: {
      name: nakInfo.nakshatra,
      pada: nakInfo.pada,
      lord: nakInfo.starLord,
    },
    yoga: {
      number: yogaIndex + 1,
      name: NITYA_YOGAS[yogaIndex],
    },
    karana: {
      number: karanaIndex + 1,
      name: karanaName,
    },
  };
}

export function calculateVimshottariTimeline(
  moonLongitude: number,
  dob: string,
  targetDate: Date = new Date()
): MahadashaPeriod[] {
  const nakInfo = getNakshatraInfo(moonLongitude);
  const nakshatraSpan = 360 / 27;
  const elapsedFraction = nakInfo.degreeInNakshatra / nakshatraSpan;
  const balanceFraction = 1 - elapsedFraction;

  const startingLord = nakInfo.starLord;
  const startIdx = DASHA_ORDER.indexOf(startingLord);
  const birthMs = new Date(`${dob}T12:00:00Z`).getTime();
  const targetMs = targetDate.getTime();
  const elapsedYears = Math.max(0, (targetMs - birthMs) / (DAYS_PER_YEAR * 86400000));

  const timeline: MahadashaPeriod[] = [];
  let cursorYears = 0;

  for (let step = 0; step < 9; step++) {
    const lord = DASHA_ORDER[(startIdx + step) % 9];
    const fullSpan = VIMSHOTTARI_YEARS[lord];
    const span = step === 0 ? fullSpan * balanceFraction : fullSpan;
    const mStartYears = cursorYears;
    const mEndYears = cursorYears + span;
    const isCurrent = elapsedYears >= mStartYears && elapsedYears <= mEndYears;

    // Nominal start for antardasha calculation (for step 0, nominal start is before birth)
    const nominalStartYears = step === 0 ? mEndYears - fullSpan : mStartYears;
    const mOrderIdx = DASHA_ORDER.indexOf(lord);
    const antardashas = [];
    let aCursor = nominalStartYears;

    for (let i = 0; i < 9; i++) {
      const aLord = DASHA_ORDER[(mOrderIdx + i) % 9];
      const aSpan = (fullSpan * VIMSHOTTARI_YEARS[aLord]) / 120;
      const aStart = aCursor;
      const aEnd = aCursor + aSpan;
      aCursor = aEnd;

      // For the birth Mahadasha, skip antardashas that ended completely before birth
      if (aEnd <= 0) continue;
      const clampedStart = Math.max(0, aStart);
      antardashas.push({
        lord: aLord,
        startDate: new Date(birthMs + clampedStart * DAYS_PER_YEAR * 86400000)
          .toISOString()
          .split("T")[0],
        endDate: new Date(birthMs + aEnd * DAYS_PER_YEAR * 86400000)
          .toISOString()
          .split("T")[0],
        isCurrent: isCurrent && elapsedYears >= clampedStart && elapsedYears <= aEnd,
      });
    }

    timeline.push({
      lord,
      startDate: new Date(birthMs + mStartYears * DAYS_PER_YEAR * 86400000)
        .toISOString()
        .split("T")[0],
      endDate: new Date(birthMs + mEndYears * DAYS_PER_YEAR * 86400000)
        .toISOString()
        .split("T")[0],
      years: Number(span.toFixed(2)),
      isCurrent,
      antardashas,
    });

    cursorYears = mEndYears;
  }

  return timeline;
}

const CHARA_KARAKA_META: Array<{
  karaka: CharaKarakaEntry["karaka"];
  shortCode: CharaKarakaEntry["shortCode"];
  signification: string;
}> = [
  { karaka: "Ātmakāraka", shortCode: "AK", signification: "Soul, self, core life purpose & spiritual direction" },
  { karaka: "Amātyakāraka", shortCode: "AmK", signification: "Career, intellect, counsel & professional status" },
  { karaka: "Bhrātṛkāraka", shortCode: "BK", signification: "Siblings, courage, guru & co-borns" },
  { karaka: "Mātṛkāraka", shortCode: "MK", signification: "Mother, home, emotional foundation & education" },
  { karaka: "Pitṛkāraka", shortCode: "PiK", signification: "Father, lineage, authority & ancestral dharma" },
  { karaka: "Putrakāraka", shortCode: "PK", signification: "Children, creativity, mantra & progeny" },
  { karaka: "Jñātikāraka", shortCode: "GK", signification: "Relatives, obstacles, competition & health tests" },
  { karaka: "Dārakāraka", shortCode: "DK", signification: "Spouse, marriage partner & relational dharma" },
];

export function calculateCharaKarakas(
  planets: Record<GrahaName, PlanetPosition>
): CharaKarakaEntry[] {
  const candidates: GrahaName[] = [
    "Sun",
    "Moon",
    "Mars",
    "Mercury",
    "Jupiter",
    "Venus",
    "Saturn",
    "Rahu",
  ];

  const sorted = candidates
    .map((graha) => {
      const p = planets[graha];
      const karakaDegree =
        graha === "Rahu" ? Number((30 - p.degree).toFixed(2)) : p.degree;
      return { graha, p, karakaDegree };
    })
    .sort((a, b) => b.karakaDegree - a.karakaDegree);

  return sorted.map((item, idx) => ({
    ...CHARA_KARAKA_META[idx],
    graha: item.graha,
    rasi: item.p.rasi,
    degree: item.p.degree,
    karakaDegree: item.karakaDegree,
    house: item.p.house,
    navamsaRasi: item.p.navamsaRasi,
  }));
}

/**
 * Computes sidereal Gochara (Jupiter & Saturn transits) for a target date relative to natal Lagna and Moon.
 */
export function calculateSiderealTransits(
  targetDate: Date,
  natalLagnaRasiIndex: number,
  natalMoonRasiIndex: number,
  natalSaturnRasi?: RasiSign
): TransitSnapshot {
  const time = Astronomy.MakeTime(targetDate);
  const ayanamsa = getLahiriAyanamsa(time);
  const jupLong = getPlanetSiderealLongitude(Astronomy.Body.Jupiter, time, ayanamsa);
  const satLong = getPlanetSiderealLongitude(Astronomy.Body.Saturn, time, ayanamsa);

  const jupRasiIdx = Math.floor(jupLong / 30);
  const satRasiIdx = Math.floor(satLong / 30);
  const satRasi = RASI_NAMES[satRasiIdx % 12];

  return {
    targetDate: targetDate.toISOString().split("T")[0],
    jupiter: {
      rasi: RASI_NAMES[jupRasiIdx % 12],
      degree: Number((jupLong % 30).toFixed(2)),
      houseFromLagna: ((jupRasiIdx - natalLagnaRasiIndex + 12) % 12) + 1,
      houseFromMoon: ((jupRasiIdx - natalMoonRasiIndex + 12) % 12) + 1,
    },
    saturn: {
      rasi: satRasi,
      degree: Number((satLong % 30).toFixed(2)),
      houseFromLagna: ((satRasiIdx - natalLagnaRasiIndex + 12) % 12) + 1,
      houseFromMoon: ((satRasiIdx - natalMoonRasiIndex + 12) % 12) + 1,
      isSaturnReturn: natalSaturnRasi ? satRasi === natalSaturnRasi : undefined,
    },
  };
}

/**
 * Resolves common Indian and international birthplaces to latitude, longitude, and timezone offset.
 */
export function resolveBirthPlace(placeInput: string): {
  place: string;
  latitude: number;
  longitude: number;
  timezone: number;
  matched: boolean;
} {
  const normalized = placeInput.toLowerCase();
  const knownCities: Array<{
    keys: string[];
    label: string;
    lat: number;
    lon: number;
    tz: number;
  }> = [
    { keys: ["tiruvannamalai", "thiruvannamalai"], label: "Tiruvannamalai, Tamil Nadu, India", lat: 12.2253, lon: 79.0747, tz: 5.5 },
    { keys: ["tiruppur", "tirupur"], label: "Tiruppur, Tamil Nadu, India", lat: 11.1085, lon: 77.3411, tz: 5.5 },
    { keys: ["chennai", "madras"], label: "Chennai, Tamil Nadu, India", lat: 13.0827, lon: 80.2707, tz: 5.5 },
    { keys: ["coimbatore"], label: "Coimbatore, Tamil Nadu, India", lat: 11.0168, lon: 76.9558, tz: 5.5 },
    { keys: ["madurai"], label: "Madurai, Tamil Nadu, India", lat: 9.9252, lon: 78.1198, tz: 5.5 },
    { keys: ["tiruchirappalli", "trichy"], label: "Tiruchirappalli, Tamil Nadu, India", lat: 10.7905, lon: 78.7047, tz: 5.5 },
    { keys: ["salem"], label: "Salem, Tamil Nadu, India", lat: 11.6643, lon: 78.146, tz: 5.5 },
    { keys: ["tirunelveli"], label: "Tirunelveli, Tamil Nadu, India", lat: 8.7139, lon: 77.7567, tz: 5.5 },
    { keys: ["vellore"], label: "Vellore, Tamil Nadu, India", lat: 12.9165, lon: 79.1325, tz: 5.5 },
    { keys: ["erode"], label: "Erode, Tamil Nadu, India", lat: 11.341, lon: 77.7172, tz: 5.5 },
    { keys: ["thanjavur", "tanjore"], label: "Thanjavur, Tamil Nadu, India", lat: 10.787, lon: 79.1378, tz: 5.5 },
    { keys: ["kumbakonam"], label: "Kumbakonam, Tamil Nadu, India", lat: 10.9602, lon: 79.3845, tz: 5.5 },
    { keys: ["kanchipuram"], label: "Kanchipuram, Tamil Nadu, India", lat: 12.8342, lon: 79.7036, tz: 5.5 },
    { keys: ["karur"], label: "Karur, Tamil Nadu, India", lat: 10.9601, lon: 78.0766, tz: 5.5 },
    { keys: ["dindigul"], label: "Dindigul, Tamil Nadu, India", lat: 10.3673, lon: 77.9803, tz: 5.5 },
    { keys: ["nagercoil", "kanyakumari"], label: "Nagercoil, Tamil Nadu, India", lat: 8.1833, lon: 77.4119, tz: 5.5 },
    { keys: ["hosur"], label: "Hosur, Tamil Nadu, India", lat: 12.7409, lon: 77.8253, tz: 5.5 },
    { keys: ["cuddalore"], label: "Cuddalore, Tamil Nadu, India", lat: 11.748, lon: 79.7714, tz: 5.5 },
    { keys: ["bengaluru", "bangalore"], label: "Bengaluru, Karnataka, India", lat: 12.9716, lon: 77.5946, tz: 5.5 },
    { keys: ["mysuru", "mysore"], label: "Mysuru, Karnataka, India", lat: 12.2958, lon: 76.6394, tz: 5.5 },
    { keys: ["hyderabad"], label: "Hyderabad, Telangana, India", lat: 17.385, lon: 78.4867, tz: 5.5 },
    { keys: ["kochi", "cochin"], label: "Kochi, Kerala, India", lat: 9.9312, lon: 76.2673, tz: 5.5 },
    { keys: ["thiruvananthapuram", "trivandrum"], label: "Thiruvananthapuram, Kerala, India", lat: 8.5241, lon: 76.9366, tz: 5.5 },
    { keys: ["mumbai", "bombay"], label: "Mumbai, Maharashtra, India", lat: 19.076, lon: 72.8777, tz: 5.5 },
    { keys: ["pune"], label: "Pune, Maharashtra, India", lat: 18.5204, lon: 73.8567, tz: 5.5 },
    { keys: ["new delhi", "delhi"], label: "New Delhi, Delhi, India", lat: 28.6139, lon: 77.209, tz: 5.5 },
    { keys: ["kolkata", "calcutta"], label: "Kolkata, West Bengal, India", lat: 22.5726, lon: 88.3639, tz: 5.5 },
    { keys: ["ahmedabad"], label: "Ahmedabad, Gujarat, India", lat: 23.0225, lon: 72.5714, tz: 5.5 },
    { keys: ["jaipur"], label: "Jaipur, Rajasthan, India", lat: 26.9124, lon: 75.7873, tz: 5.5 },
    { keys: ["varanasi", "kashi"], label: "Varanasi, Uttar Pradesh, India", lat: 25.3176, lon: 82.9739, tz: 5.5 },
    { keys: ["colombo"], label: "Colombo, Sri Lanka", lat: 6.9271, lon: 79.8612, tz: 5.5 },
    { keys: ["singapore"], label: "Singapore", lat: 1.3521, lon: 103.8198, tz: 8.0 },
    { keys: ["dubai"], label: "Dubai, UAE", lat: 25.2048, lon: 55.2708, tz: 4.0 },
    { keys: ["london"], label: "London, UK", lat: 51.5072, lon: -0.1276, tz: 0.0 },
    { keys: ["new york"], label: "New York, USA", lat: 40.7128, lon: -74.006, tz: -5.0 },
    { keys: ["los angeles"], label: "Los Angeles, USA", lat: 34.0522, lon: -118.2437, tz: -8.0 },
    { keys: ["toronto"], label: "Toronto, Canada", lat: 43.6532, lon: -79.3832, tz: -5.0 },
    { keys: ["sydney"], label: "Sydney, Australia", lat: -33.8688, lon: 151.2093, tz: 10.0 },
  ];

  for (const city of knownCities) {
    if (city.keys.some((k) => normalized.includes(k))) {
      return {
        place: placeInput.trim() || city.label,
        latitude: city.lat,
        longitude: city.lon,
        timezone: city.tz,
        matched: true,
      };
    }
  }

  // Fallback for India/Tamil Nadu if city isn't in lookup table
  const isIndia = normalized.includes("india") || normalized.includes("tamil nadu");
  return {
    place: placeInput.trim() || "Chennai, Tamil Nadu, India",
    latitude: isIndia ? 13.0827 : 13.0827,
    longitude: isIndia ? 80.2707 : 80.2707,
    timezone: 5.5,
    matched: false,
  };
}

/**
 * Deterministic Vedic Astronomy Engine (powered by astronomy-engine + Lahiri Chitrapaksha Ayanāṁśa)
 * Computes exact sidereal positions of Lagna, 9 Grahas, Māndi, dignities, Nīca-bhaṅga, and transits.
 */
export function calculateAstronomicalData(
  native: NativeProfile
): {
  ayanamsa: string;
  lagna: LagnaPosition;
  mandi: MandiPosition;
  planets: Record<GrahaName, PlanetPosition>;
  upapadaLagna: { rasi: RasiSign; house: number };
  runningDasha: RunningDasha;
  panchanga: PanchangaData;
  dashaTimeline: MahadashaPeriod[];
  charaKarakas: CharaKarakaEntry[];
  transits: TransitSnapshot;
  futureTransits: TransitSnapshot[];
  neechaBhanga: Array<{
    planet: GrahaName;
    sign: RasiSign;
    house: number;
    reasons: string[];
  }>;
} {
  const [year, month, day] = native.dob.split("-").map(Number);
  const timeParts = native.tob.split(":").map(Number);
  const hours = timeParts[0] || 0;
  const minutes = timeParts[1] || 0;
  const seconds = timeParts[2] || 0;

  const tzHours = Number.isFinite(native.timezone) ? native.timezone : 5.5;
  const utcMs =
    Date.UTC(year, month - 1, day, hours, minutes, seconds) - tzHours * 3600 * 1000;
  const birthDate = new Date(utcMs);
  const time = Astronomy.MakeTime(birthDate);
  const timePlus1h = Astronomy.MakeTime(new Date(utcMs + 3600 * 1000));

  const lahiriAyanamsa = getLahiriAyanamsa(time);
  const ayanamsaPlus1h = getLahiriAyanamsa(timePlus1h);

  const lagnaLong = getSiderealAscendant(
    time,
    native.latitude,
    native.longitude,
    lahiriAyanamsa
  );
  const lagnaRasiIndex = Math.floor(lagnaLong / 30);
  const lagnaDegree = Number((lagnaLong % 30).toFixed(2));
  const lagnaRasi = RASI_NAMES[lagnaRasiIndex % 12];
  const lagnesha = RASI_LORDS[lagnaRasi];
  const lagnaNak = getNakshatraInfo(lagnaLong);

  const lagna: LagnaPosition = {
    rasi: lagnaRasi,
    degree: lagnaDegree,
    nakshatra: lagnaNak.nakshatra,
    pada: lagnaNak.pada,
    lord: lagnesha,
    navamsaRasi: getNavamsaSign(lagnaLong),
  };

  const bodyMap: Partial<Record<GrahaName, Astronomy.Body>> = {
    Sun: Astronomy.Body.Sun,
    Moon: Astronomy.Body.Moon,
    Mars: Astronomy.Body.Mars,
    Mercury: Astronomy.Body.Mercury,
    Jupiter: Astronomy.Body.Jupiter,
    Venus: Astronomy.Body.Venus,
    Saturn: Astronomy.Body.Saturn,
  };

  const rahuLong = getMeanRahuSidereal(time, lahiriAyanamsa);
  const ketuLong = normalizeDeg(rahuLong + 180);

  const planetBaseLongitudes: Record<GrahaName, number> = {
    Sun: getPlanetSiderealLongitude(Astronomy.Body.Sun, time, lahiriAyanamsa),
    Moon: getPlanetSiderealLongitude(Astronomy.Body.Moon, time, lahiriAyanamsa),
    Mars: getPlanetSiderealLongitude(Astronomy.Body.Mars, time, lahiriAyanamsa),
    Mercury: getPlanetSiderealLongitude(Astronomy.Body.Mercury, time, lahiriAyanamsa),
    Jupiter: getPlanetSiderealLongitude(Astronomy.Body.Jupiter, time, lahiriAyanamsa),
    Venus: getPlanetSiderealLongitude(Astronomy.Body.Venus, time, lahiriAyanamsa),
    Saturn: getPlanetSiderealLongitude(Astronomy.Body.Saturn, time, lahiriAyanamsa),
    Rahu: rahuLong,
    Ketu: ketuLong,
  };

  const planets: Record<GrahaName, PlanetPosition> = {} as Record<
    GrahaName,
    PlanetPosition
  >;

  for (const [key, rawLong] of Object.entries(planetBaseLongitudes)) {
    const graha = key as GrahaName;
    const rasiIndex = Math.floor(rawLong / 30);
    const degreeInRasi = Number((rawLong % 30).toFixed(2));
    const rasi = RASI_NAMES[rasiIndex % 12];
    const house = ((rasiIndex - lagnaRasiIndex + 12) % 12) + 1;
    const nakInfo = getNakshatraInfo(rawLong);
    const navamsaSign = getNavamsaSign(rawLong);

    const isMahapurusha =
      ["Mars", "Mercury", "Jupiter", "Venus", "Saturn"].includes(graha) &&
      [1, 4, 7, 10].includes(house);

    const dignity = calculateDignity(graha, rasi, degreeInRasi, isMahapurusha);
    const specialAspects = calculateSpecialAspects(graha, house);

    let isRetrograde = graha === "Rahu" || graha === "Ketu";
    const body = bodyMap[graha];
    if (body && graha !== "Sun" && graha !== "Moon") {
      const nextLong = getPlanetSiderealLongitude(body, timePlus1h, ayanamsaPlus1h);
      const delta = ((nextLong - rawLong + 540) % 360) - 180;
      isRetrograde = delta < 0;
    }

    planets[graha] = {
      rasi,
      house,
      degree: degreeInRasi,
      dignity,
      nakshatra: nakInfo.nakshatra,
      pada: nakInfo.pada,
      starLord: nakInfo.starLord,
      isRetrograde,
      navamsaRasi: navamsaSign,
      maitriWithLagnesha: "Sama (Neutral)",
      specialAspectsOnHouses: specialAspects,
    };
  }

  // Update Pañcadhā Maitrī relative to Lagnesha
  const lagneshaHouse = planets[lagnesha].house;
  for (const graha of Object.keys(planets) as GrahaName[]) {
    planets[graha].maitriWithLagnesha = calculatePanchadhaMaitri(
      lagnesha,
      graha,
      lagneshaHouse,
      planets[graha].house
    );
  }

  // Detect Nīca-bhaṅga (Debilitation Cancellation)
  const moonRasiIndex = RASI_NAMES.indexOf(planets.Moon.rasi);
  const neechaBhanga: Array<{
    planet: GrahaName;
    sign: RasiSign;
    house: number;
    reasons: string[];
  }> = [];

  for (const graha of Object.keys(planets) as GrahaName[]) {
    const p = planets[graha];
    if (p.dignity !== "Nīca (Debilitated)") continue;

    const reasons: string[] = [];
    const debSignLord = RASI_LORDS[p.rasi];
    const debSignLordPos = planets[debSignLord];
    const exaltSign = EXALTATION_MAP[graha].sign;
    const exaltSignLord = RASI_LORDS[exaltSign];
    const exaltLordPos = planets[exaltSignLord];

    const kendraFromLagna = [1, 4, 7, 10];
    const houseFromMoon = (lordHouse: number) =>
      ((lordHouse - planets.Moon.house + 12) % 12) + 1;

    if (kendraFromLagna.includes(debSignLordPos.house)) {
      reasons.push(
        `Debilitation sign lord ${debSignLord} is in a Kendra (${debSignLordPos.house}th house) from Lagna.`
      );
    }
    if (kendraFromLagna.includes(houseFromMoon(debSignLordPos.house))) {
      reasons.push(
        `Debilitation sign lord ${debSignLord} is in a Kendra from the Moon.`
      );
    }
    if (
      kendraFromLagna.includes(exaltLordPos.house) ||
      kendraFromLagna.includes(houseFromMoon(exaltLordPos.house))
    ) {
      reasons.push(
        `Exaltation sign lord ${exaltSignLord} (of ${exaltSign}) is in a Kendra from Lagna or Moon.`
      );
    }
    if (exaltLordPos.specialAspectsOnHouses.includes(p.house)) {
      reasons.push(
        `Exaltation sign lord ${exaltSignLord} (of ${exaltSign}) aspects ${graha} in the ${p.house}th house.`
      );
    }
    if (debSignLordPos.specialAspectsOnHouses.includes(p.house)) {
      reasons.push(
        `Debilitation sign lord ${debSignLord} aspects ${graha} in the ${p.house}th house.`
      );
    }
    if (debSignLordPos.house === p.house) {
      reasons.push(
        `Debilitation sign lord ${debSignLord} is conjoined with ${graha} in ${p.rasi}.`
      );
    }
    // Check if an exalted planet or planet whose exaltation sign is p.rasi conjoins it
    for (const [otherName, otherPos] of Object.entries(planets)) {
      const otherGraha = otherName as GrahaName;
      if (otherGraha === graha) continue;
      if (
        otherPos.house === p.house &&
        EXALTATION_MAP[otherGraha].sign === p.rasi
      ) {
        reasons.push(
          `${otherGraha} (which exalts in ${p.rasi}) is conjoined with ${graha}.`
        );
      }
    }

    if (reasons.length > 0) {
      neechaBhanga.push({
        planet: graha,
        sign: p.rasi,
        house: p.house,
        reasons,
      });
    }
  }

  // Classical Māndi Calculation
  const mandiRaw = calculateClassicalMandi(
    native.dob,
    native.tob,
    lagnaRasiIndex,
    lagnaDegree
  );
  const mandiRasiIdx = RASI_NAMES.indexOf(mandiRaw.rasi);
  const mandi: MandiPosition = {
    ...mandiRaw,
    navamsaRasi: getNavamsaSign(mandiRasiIdx * 30 + mandiRaw.degree),
  };

  // Pañcāṅga at birth
  const panchanga = calculatePanchanga(
    planetBaseLongitudes.Sun,
    planetBaseLongitudes.Moon,
    native.dob
  );

  // Upapada Lagna
  const twelfthHouseRasi = RASI_NAMES[(lagnaRasiIndex + 11) % 12];
  const twelfthLord = RASI_LORDS[twelfthHouseRasi];
  const twelfthLordRasiIndex = RASI_NAMES.indexOf(planets[twelfthLord].rasi);
  const upapadaLagna = calculateUpapadaLagna(lagnaRasiIndex, twelfthLordRasiIndex);

  // Exact Vimśottarī Daśā for current date + full timeline
  const now = new Date();
  const runningDasha = calculateVimshottariDasha(
    planetBaseLongitudes.Moon,
    native.dob,
    now
  );
  const dashaTimeline = calculateVimshottariTimeline(
    planetBaseLongitudes.Moon,
    native.dob,
    now
  );
  const charaKarakas = calculateCharaKarakas(planets);

  // Current and 2026–2027 Gochara (Transit) Snapshots
  const transits = calculateSiderealTransits(
    now,
    lagnaRasiIndex,
    moonRasiIndex,
    planets.Saturn.rasi
  );
  const futureTransits: TransitSnapshot[] = [
    calculateSiderealTransits(
      new Date("2026-12-01T12:00:00Z"),
      lagnaRasiIndex,
      moonRasiIndex,
      planets.Saturn.rasi
    ),
    calculateSiderealTransits(
      new Date("2027-06-15T12:00:00Z"),
      lagnaRasiIndex,
      moonRasiIndex,
      planets.Saturn.rasi
    ),
  ];

  return {
    ayanamsa: `Lahiri (${lahiriAyanamsa.toFixed(2)}°)`,
    lagna,
    mandi,
    planets,
    upapadaLagna,
    runningDasha,
    panchanga,
    dashaTimeline,
    charaKarakas,
    transits,
    futureTransits,
    neechaBhanga,
  };
}
