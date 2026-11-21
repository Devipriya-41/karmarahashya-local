import {
  AstrologicalDiagnostics,
  Gender,
  GrahaName,
  LagnaPosition,
  MandiPosition,
  PlanetPosition,
  RasiSign,
} from "./types";
import { RASI_LORDS, RASI_NAMES } from "./astronomy";

export const ANATOMICAL_SIGN_MAP: Record<RasiSign, string> = {
  Aries: "Head / Face / Cranium",
  Taurus: "Neck / Throat / Vocal cords",
  Gemini: "Shoulders / Arms / Upper Respiratory",
  Cancer: "Chest / Lungs / Heart Region",
  Leo: "Heart / Upper Abdomen / Spine",
  Virgo: "Navel / Digestive Intestines / Lumbar",
  Libra: "Lower Abdomen / Kidneys / Pelvic Basin",
  Scorpio: "Private Organs / Sacrum / Colon",
  Sagittarius: "Thighs / Hips / Arterial System",
  Capricorn: "Knees / Skeletal Joints / Patella",
  Aquarius: "Calves / Ankles / Shin bones",
  Pisces: "Feet / Soles / Lymphatic System",
};

export const GURUJI_PITRU_DOSHA_MESSAGE = `As per Guruji's guidance — Pitṛ and Kula Devatā are the very foundation of one's life. Since you have Pitṛ Doṣa, Kula Devatā also will stop its blessings towards you. Now, if your Jātaka is a 12-storeyed building, it lacks the very foundation of it. So, instead of following the internet guidance or temple priests' guidance or the internet tantrikas' / aghoris' guidance — trace back the practice of how your Kula (clan / caste) worships Pitṛ and exactly without changing even 1 degree, do Pitṛ Tarpaṇa / offer Bali. Then, after a year — you shall approach our Guruji with this history for Praśna Jyotiṣam for all your questions. Until then — no answer will remain certain for your questions and so, we don't do.

Kind note: If your father is alive, it is he who has to do and not you.`;

export function runDeepDiagnostics(
  gender: Gender,
  lagna: LagnaPosition,
  mandi: MandiPosition,
  planets: Record<GrahaName, PlanetPosition>,
  upapadaLagna: { rasi: RasiSign; house: number }
): AstrologicalDiagnostics {
  const lagnaRasiIndex = RASI_NAMES.indexOf(lagna.rasi);

  // 1. Pitṛ Doṣa & Kula Devatā Śāpa Audit (Praśna Mārga & BPHS Rule 8)
  const ninthHouseRasi = RASI_NAMES[(lagnaRasiIndex + 8) % 12];
  const ninthLord = RASI_LORDS[ninthHouseRasi];
  const ninthLordPlanet = planets[ninthLord];
  const sunPlanet = planets.Sun;
  const saturnPlanet = planets.Saturn;
  const rahuPlanet = planets.Rahu;

  const pitruReasons: string[] = [];
  let isPitruPresent = false;

  // Affliction 1: Māndi in 9th house or aspecting 9th lord / Sun
  if (mandi.house === 9) {
    isPitruPresent = true;
    pitruReasons.push("Māndi occupies the sacred 9th house (Pitṛ Sthāna).");
  }
  if (saturnPlanet.house === 9 || rahuPlanet.house === 9) {
    isPitruPresent = true;
    pitruReasons.push("Natural malefics (Saturn/Rāhu) occupy the 9th house.");
  }
  if (
    saturnPlanet.specialAspectsOnHouses.includes(9) ||
    rahuPlanet.specialAspectsOnHouses.includes(9)
  ) {
    isPitruPresent = true;
    pitruReasons.push("9th house receives direct malefic aspect from Saturn or Rāhu.");
  }
  if (sunPlanet.house === 9 && sunPlanet.dignity === "Nīca (Debilitated)") {
    isPitruPresent = true;
    pitruReasons.push("Pitṛkāraka Sun is debilitated in the 9th house.");
  }
  if (
    [saturnPlanet.house, rahuPlanet.house].includes(sunPlanet.house) &&
    sunPlanet.house !== 1
  ) {
    isPitruPresent = true;
    pitruReasons.push("Pitṛkāraka Sun is eclipsed/conjoined by Saturn or Rāhu.");
  }

  // Mandatory Gender Gateway Rule
  const haltForMale = gender === "male" && isPitruPresent;

  // 2. Kula Devatā Śāpa (Praśna Mārga Ch 15 / BPHS Adhyāya 83)
  const fifthHouseRasi = RASI_NAMES[(lagnaRasiIndex + 4) % 12];
  const fifthLord = RASI_LORDS[fifthHouseRasi];
  const kulaReasons: string[] = [];
  let isKulaSapaPresent = false;

  if (planets[fifthLord].house === 8 || planets[fifthLord].house === 12) {
    isKulaSapaPresent = true;
    kulaReasons.push("5th lord (Devatā Upāsanā) is relegated to Trika dusthānas (8th/12th).");
  }
  if (rahuPlanet.house === 5 || mandi.house === 5) {
    isKulaSapaPresent = true;
    kulaReasons.push("5th house is corrupted by Rāhu or Māndi presence.");
  }

  // 3. Two-Tier Marital Evaluation (Rule 25: Occurrence vs. Sustenance)
  // Upapada Lagna (UL) and 2nd from UL
  const ulRasiIndex = RASI_NAMES.indexOf(upapadaLagna.rasi);
  const secondFromULRasi = RASI_NAMES[(ulRasiIndex + 1) % 12];
  const afflictingGrahas: GrahaName[] = [];

  for (const [name, p] of Object.entries(planets)) {
    const graha = name as GrahaName;
    if (["Saturn", "Mars", "Rahu", "Ketu"].includes(graha) && p.rasi === secondFromULRasi) {
      afflictingGrahas.push(graha);
    }
  }

  const isSeparationRisk = afflictingGrahas.length > 0;

  // 4. Kuja Doṣa (Maṅgala Doṣa)
  const marsHouse = planets.Mars.house;
  const kujaDoshaHouses = [1, 4, 7, 8, 12];
  const isKujaDosha = kujaDoshaHouses.includes(marsHouse);
  const kujaExemptions: string[] = [];
  if (planets.Mars.rasi === "Aries" || planets.Mars.rasi === "Scorpio") {
    kujaExemptions.push("Mars is in own sign (Sva-kṣetra), neutralizing affliction.");
  }
  if (planets.Mars.rasi === "Capricorn") {
    kujaExemptions.push("Mars is exalted (Ucca), creating Ruchaka Mahāpuruṣa Yoga.");
  }

  // 5. Bodily Markings & Anatomical Scars (Jyothisha Gurunathan / Rule 28)
  const anatomicalScars: AstrologicalDiagnostics["anatomicalScars"] = [];
  const maleficGrahas: GrahaName[] = ["Mars", "Saturn", "Rahu", "Ketu"];

  for (const sign of RASI_NAMES) {
    const afflicting: string[] = [];
    for (const graha of maleficGrahas) {
      if (planets[graha].rasi === sign) {
        afflicting.push(graha);
      }
    }
    if (mandi.rasi === sign) {
      afflicting.push("Māndi");
    }

    if (afflicting.length > 0) {
      anatomicalScars.push({
        sign,
        bodyPart: ANATOMICAL_SIGN_MAP[sign],
        afflictingGrahas: afflicting,
      });
    }
  }

  // 6. House Sustenance Audit (Law 5: Jyothisha Brahmarahasyam)
  const houseSustenance: AstrologicalDiagnostics["houseSustenance"] = [];
  for (let h = 1; h <= 12; h++) {
    const houseRasi = RASI_NAMES[(lagnaRasiIndex + h - 1) % 12];
    const houseLord = RASI_LORDS[houseRasi];
    const lordPlanet = planets[houseLord];

    const isOccupiedByLord = lordPlanet.house === h;
    const isAspectedByLord = lordPlanet.specialAspectsOnHouses.includes(h);
    const hasBenefic = [planets.Jupiter, planets.Venus].some(
      (p) => p.house === h || p.specialAspectsOnHouses.includes(h)
    );
    const hasMalefic = [planets.Saturn, planets.Mars, planets.Rahu].some(
      (p) => p.house === h || p.specialAspectsOnHouses.includes(h)
    );

    if (isOccupiedByLord || isAspectedByLord || hasBenefic) {
      houseSustenance.push({
        house: h,
        status: "Flourishing (Puṣṭi)",
        reasons: `Protected by ${houseLord} (${isOccupiedByLord ? "seated" : "aspected"}) and benefic grace.`,
      });
    } else if (hasMalefic && !isAspectedByLord) {
      houseSustenance.push({
        house: h,
        status: "Decaying (Hāni)",
        reasons: "Afflicted by enemy malefic aspect without the protective gaze of its ruler.",
      });
    } else {
      houseSustenance.push({
        house: h,
        status: "Balanced",
        reasons: "Neutral distribution of planetary aspects.",
      });
    }
  }

  return {
    pitruDosha: {
      present: isPitruPresent,
      reasons: pitruReasons,
      haltForMale,
      guidanceMessage: haltForMale ? GURUJI_PITRU_DOSHA_MESSAGE : undefined,
    },
    kulaDevataSapa: {
      present: isKulaSapaPresent,
      reasons: kulaReasons,
    },
    upapadaViyoga: {
      present: isSeparationRisk,
      upapadaRasi: upapadaLagna.rasi,
      secondFromULRasi,
      afflictingGrahas,
      isSeparationRisk,
    },
    kujaDosha: {
      present: isKujaDosha,
      house: marsHouse,
      exemptions: kujaExemptions,
    },
    anatomicalScars,
    houseSustenance,
  };
}
