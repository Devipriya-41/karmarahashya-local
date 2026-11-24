export interface SubhaMuhurtaPayload {
  name: string;
  purpose: string;
  purposeLabel: string;
  janmaNakshatra: string;
  janmaRashi: string;
  searchStartDate: string;
  timeFrameDays: number;
  location: string;
}

export interface SubhaMuhurtaResult {
  message: string;
}

/**
 * Integration boundary for the Subha Muhūrta calculation service.
 *
 * This build intentionally has no ephemeris or Muhūrta calculation engine, so
 * the function rejects instead of fabricating dates. The form handles that
 * rejection as an explicit "calculation unavailable" state.
 */
export async function calculateSubhaMuhurta(
  payload: SubhaMuhurtaPayload
): Promise<SubhaMuhurtaResult> {
  void payload;
  throw new Error(
    "The Subha Muhūrta calculation service is not connected in this build yet."
  );
}
