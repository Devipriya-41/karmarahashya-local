import { getStates, type StateLocations } from "./locations";

/**
 * Complete India list for the Doṣa Analysis state/provider field.
 * Tamil Nadu stays first because it is the form's default selection.
 * Curated cities are reused from the shared location dataset where available.
 */
const INDIAN_STATE_NAMES = [
  "Tamil Nadu",
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

const CURATED_LOCATIONS = new Map(
  getStates("India").map((entry) => [entry.name, entry.cities])
);

export const DOSHA_INDIAN_STATES: StateLocations[] = INDIAN_STATE_NAMES.map(
  (name) => ({
    name,
    cities: CURATED_LOCATIONS.get(name) ?? [],
  })
);
