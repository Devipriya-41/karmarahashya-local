import {
  JANMA_RASIS,
  SURYA_GOCARA_READINGS,
  type RasiId,
  type SuryaGocaraReading,
} from "@/features/gocara/data/surya-sankranti-data";

/** Counts houses from the natal Candra sign to the sign Surya occupies. */
export function getTransitHouse(
  janmaRasiId: RasiId,
  transitSignIndex: number
): number {
  const janmaIndex = JANMA_RASIS.findIndex((rasi) => rasi.id === janmaRasiId);
  if (janmaIndex < 0) return 1;

  return ((transitSignIndex - janmaIndex + 12) % 12) + 1;
}

export function getSuryaGocaraReading(id: RasiId): SuryaGocaraReading {
  return SURYA_GOCARA_READINGS[id];
}

const ORDINALS = [
  "1st",
  "2nd",
  "3rd",
  "4th",
  "5th",
  "6th",
  "7th",
  "8th",
  "9th",
  "10th",
  "11th",
  "12th",
] as const;

export function getOrdinal(value: number): string {
  return ORDINALS[value - 1] ?? String(value);
}
