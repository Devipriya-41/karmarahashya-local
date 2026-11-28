import { GrahaName, RasiSign } from "@/lib/astrology/types";

export const RASI_IAST: Record<RasiSign, string> = {
  Aries: "Meṣa",
  Taurus: "Vṛṣabha",
  Gemini: "Mithuna",
  Cancer: "Karka",
  Leo: "Siṃha",
  Virgo: "Kanyā",
  Libra: "Tulā",
  Scorpio: "Vṛścika",
  Sagittarius: "Dhanu",
  Capricorn: "Makara",
  Aquarius: "Kumbha",
  Pisces: "Mīna",
};

export const GRAHA_IAST: Record<GrahaName, string> = {
  Sun: "Sūrya",
  Moon: "Candra",
  Mars: "Maṅgala",
  Mercury: "Budha",
  Jupiter: "Guru",
  Venus: "Śukra",
  Saturn: "Śani",
  Rahu: "Rāhu",
  Ketu: "Ketu",
};

export const GRAHA_SHORT: Record<GrahaName, string> = {
  Sun: "Su",
  Moon: "Mo",
  Mars: "Ma",
  Mercury: "Me",
  Jupiter: "Ju",
  Venus: "Ve",
  Saturn: "Sa",
  Rahu: "Ra",
  Ketu: "Ke",
};

export const NAKSHATRA_IAST: Record<string, string> = {
  Ashwini: "Aśvinī",
  Bharani: "Bharaṇī",
  Krittika: "Kṛttikā",
  Rohini: "Rohiṇī",
  Mrigashira: "Mṛgaśīrṣa",
  Ardra: "Ārdrā",
  Punarvasu: "Punarvasu",
  Pushya: "Puṣya",
  Ashlesha: "Āśleṣā",
  Magha: "Maghā",
  "Purva Phalguni": "Pūrva Phalgunī",
  "Uttara Phalguni": "Uttara Phalgunī",
  Hasta: "Hasta",
  Chitra: "Citrā",
  Swati: "Svātī",
  Vishakha: "Viśākhā",
  Anuradha: "Anurādhā",
  Jyeshtha: "Jyeṣṭhā",
  Mula: "Mūla",
  "Purva Ashadha": "Pūrvāṣāḍhā",
  "Uttara Ashadha": "Uttarāṣāḍhā",
  Shravana: "Śravaṇa",
  Dhanishta: "Dhaniṣṭhā",
  Shatabhisha: "Śatabhiṣā",
  "Purva Bhadrapada": "Pūrva Bhādrapadā",
  "Uttara Bhadrapada": "Uttara Bhādrapadā",
  Revati: "Revatī",
};

export function toRasiIast(rasi: RasiSign): string {
  return RASI_IAST[rasi] || rasi;
}

export function toGrahaIast(graha: GrahaName): string {
  return GRAHA_IAST[graha] || graha;
}

export function toNakshatraIast(nak: string): string {
  return NAKSHATRA_IAST[nak] || nak;
}

export function formatDms(decimalDeg: number): string {
  const totalSeconds = Math.round(decimalDeg * 3600);
  const d = Math.floor(totalSeconds / 3600);
  const rem = totalSeconds % 3600;
  const m = Math.floor(rem / 60);
  const s = rem % 60;
  return `${d}° ${String(m).padStart(2, "0")}′ ${String(s).padStart(2, "0")}″`;
}

export function formatDisplayDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${d} ${months[m - 1] || ""} ${y}`;
}
