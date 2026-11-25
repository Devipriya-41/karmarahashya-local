import type { RasiId } from "@/features/gocara/data/surya-sankranti-data";

export interface RahuKetuTransitDetails {
  available: boolean;
  rahuHouse?: number;
  ketuHouse?: number;
  note?: string;
}

export const RAHU_KETU_GOCARA_INTRO =
  "Rāhu–Ketu Gocara (Rāhu–Ketu Gocara) is the major 18-month karmic transit of the lunar nodes across the zodiac. Moving in perpetual retrograde (*Vakra*) motion, Rāhu signifies worldly ambition, material expansion, and future karmic impulses, while Ketu (stationed exactly 180° opposite) represents spiritual release, detachment, and purification. Their effects are evaluated strictly from your natal Candra sign (*Janma Rāśi*) rooted in ancient Sanskrit astrological wisdom.";

export const RAHU_KETU_TRANSIT_UNAVAILABLE_MESSAGE =
  "The Rāhu–Ketu transit details for the selected Janma Rāśi are currently unavailable. Verified astrological information will be provided once the required transit data is available.";

function unavailableTransitDetails(): RahuKetuTransitDetails {
  return { available: false };
}

/**
 * No verified Rāhu/Ketu house-position data is available in this build.
 * Replace individual entries here when a trusted source is connected; the page
 * will render the details automatically without any layout changes.
 */
export const RAHU_KETU_TRANSIT_DETAILS: Record<
  RasiId,
  RahuKetuTransitDetails
> = {
  mesa: unavailableTransitDetails(),
  vrishabha: unavailableTransitDetails(),
  mithuna: unavailableTransitDetails(),
  karka: unavailableTransitDetails(),
  simha: unavailableTransitDetails(),
  kanya: unavailableTransitDetails(),
  tula: unavailableTransitDetails(),
  vrishchika: unavailableTransitDetails(),
  dhanus: unavailableTransitDetails(),
  makara: unavailableTransitDetails(),
  kumbha: unavailableTransitDetails(),
  mina: unavailableTransitDetails(),
};
