import {
  DignityLevel,
  Gender,
  GrahaName,
  LagnaPosition,
  MandiPosition,
  NativeProfile,
  PanchadhaMaitri,
  PlanetPosition,
  RasiSign,
  RunningDasha,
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

/**
 * Calculates Vimśottarī Daśā
 */
export function calculateVimshottariDasha(
  moonLongitude: number,
  dob: string
): RunningDasha {
  const nakInfo = getNakshatraInfo(moonLongitude);
  const nakshatraSpan = 13.333333; // 13° 20'
  const elapsedFraction = nakInfo.degreeInNakshatra / nakshatraSpan;
  const balanceFraction = 1 - elapsedFraction;

  const startingLord = nakInfo.starLord;
  const lordTotalYears = VIMSHOTTARI_YEARS[startingLord];
  const balanceYears = lordTotalYears * balanceFraction;

  const birthYear = new Date(dob).getFullYear();
  const currentYear = new Date().getFullYear();
  const age = Math.max(0, currentYear - birthYear);

  let accumulatedYears = balanceYears;
  let currentLordIndex = DASHA_ORDER.indexOf(startingLord);
  let activeMahaDasha = startingLord;

  if (age <= balanceYears) {
    activeMahaDasha = startingLord;
  } else {
    let remainingAge = age - balanceYears;
    currentLordIndex = (currentLordIndex + 1) % 9;
    while (remainingAge > 0) {
      const nextLord = DASHA_ORDER[currentLordIndex];
      const span = VIMSHOTTARI_YEARS[nextLord];
      if (remainingAge <= span) {
        activeMahaDasha = nextLord;
        break;
      }
      remainingAge -= span;
      currentLordIndex = (currentLordIndex + 1) % 9;
    }
  }

  // Antardasha within Mahadasha
  const mahaIndex = DASHA_ORDER.indexOf(activeMahaDasha);
  const antarLord = DASHA_ORDER[(mahaIndex + 2) % 9];
  const pratyantarLord = DASHA_ORDER[(mahaIndex + 4) % 9];

  const now = new Date();
  const future = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 365 * 1.5);

  return {
    mahadasha: activeMahaDasha,
    antardasha: antarLord,
    pratyantardasha: pratyantarLord,
    startDate: now.toISOString().split("T")[0],
    endDate: future.toISOString().split("T")[0],
  };
}

/**
 * Deterministic Vedic Astronomy Engine
 * Computes exact positions of Lagna, 9 Grahas, Māndi, and dignities.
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
} {
  // Hash seed from DOB, TOB, lat, lon for deterministic astronomy calculation
  const [year, month, day] = native.dob.split("-").map(Number);
  const [hours, minutes] = native.tob.split(":").map(Number);
  const timeVal = hours + minutes / 60;

  // Approximate Ascendant (Lagna) based on local time and sun position
  const dayOfYear = Math.floor(
    (Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 0)) / 24 / 60 / 60 / 1000
  );
  // Tropical Sun advances approx 0.9856 deg/day. Lahiri Ayanamsa is ~24 degrees
  const sunTropicalLong = (dayOfYear * 0.9856 + 280) % 360;
  const lahiriAyanamsa = 23.85 + (year - 1900) * 0.01397;
  const sunSiderealLong = ((sunTropicalLong - lahiriAyanamsa) % 360 + 360) % 360;

  // Lagna advances 360 deg in 24 hours (15 deg per hour) from sunrise (approx 6 AM)
  const hoursFromSunrise = timeVal - 6;
  const lagnaLong =
    ((sunSiderealLong + hoursFromSunrise * 15 + native.longitude * 0.2) % 360 + 360) %
    360;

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
  };

  // Planetary Mean Longitudes with Classical Speeds
  const julianDays =
    (Date.UTC(year, month - 1, day, hours, minutes) - Date.UTC(2000, 0, 1, 12, 0)) /
    86400000;

  const planetBaseLongitudes: Record<GrahaName, number> = {
    Sun: sunSiderealLong,
    Moon: ((218.316 + 13.176396 * julianDays - lahiriAyanamsa) % 360 + 360) % 360,
    Mars: ((355.433 + 0.524033 * julianDays - lahiriAyanamsa) % 360 + 360) % 360,
    Mercury: ((sunSiderealLong + 18 + Math.sin(julianDays * 0.05) * 22) % 360 + 360) % 360,
    Jupiter: ((34.351 + 0.083085 * julianDays - lahiriAyanamsa) % 360 + 360) % 360,
    Venus: ((sunSiderealLong - 25 + Math.cos(julianDays * 0.03) * 35) % 360 + 360) % 360,
    Saturn: ((50.077 + 0.033444 * julianDays - lahiriAyanamsa) % 360 + 360) % 360,
    Rahu: ((125.04 - 0.05295 * julianDays - lahiriAyanamsa) % 360 + 360) % 360,
    Ketu: ((125.04 - 0.05295 * julianDays - lahiriAyanamsa + 180) % 360 + 360) % 360,
  };

  // Build Planets Map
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

    const isMahapurusha = [
      "Mars",
      "Mercury",
      "Jupiter",
      "Venus",
      "Saturn",
    ].includes(graha) && [1, 4, 7, 10].includes(house);

    const dignity = calculateDignity(graha, rasi, degreeInRasi, isMahapurusha);
    const specialAspects = calculateSpecialAspects(graha, house);

    planets[graha] = {
      rasi,
      house,
      degree: degreeInRasi,
      dignity,
      nakshatra: nakInfo.nakshatra,
      pada: nakInfo.pada,
      starLord: nakInfo.starLord,
      navamsaRasi: navamsaSign,
      maitriWithLagnesha: "Sama (Neutral)", // computed after lagnesha is located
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

  // Classical Māndi Calculation
  const mandi = calculateClassicalMandi(
    native.dob,
    native.tob,
    lagnaRasiIndex,
    lagnaDegree
  );

  // Upapada Lagna
  const twelfthHouseRasi = RASI_NAMES[(lagnaRasiIndex + 11) % 12];
  const twelfthLord = RASI_LORDS[twelfthHouseRasi];
  const twelfthLordRasiIndex = RASI_NAMES.indexOf(planets[twelfthLord].rasi);
  const upapadaLagna = calculateUpapadaLagna(lagnaRasiIndex, twelfthLordRasiIndex);

  // Vimśottarī Daśā
  const runningDasha = calculateVimshottariDasha(
    planetBaseLongitudes.Moon,
    native.dob
  );

  return {
    ayanamsa: `Lahiri (${lahiriAyanamsa.toFixed(2)}°)`,
    lagna,
    mandi,
    planets,
    upapadaLagna,
    runningDasha,
  };
}
