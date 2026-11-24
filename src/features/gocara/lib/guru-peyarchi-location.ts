const TIMEZONE_BY_COUNTRY: Record<string, string> = {
  India: "Asia/Kolkata",
  "Sri Lanka": "Asia/Colombo",
  "United Kingdom": "Europe/London",
  Singapore: "Asia/Singapore",
  Malaysia: "Asia/Kuala_Lumpur",
  "United Arab Emirates": "Asia/Dubai",
  Nepal: "Asia/Kathmandu",
};

const TIMEZONE_BY_STATE: Record<string, string> = {
  California: "America/Los_Angeles",
  "New York": "America/New_York",
  Texas: "America/Chicago",
  Illinois: "America/Chicago",
  "New Jersey": "America/New_York",
  Washington: "America/Los_Angeles",
  Massachusetts: "America/New_York",
  Florida: "America/New_York",
  Ontario: "America/Toronto",
  "British Columbia": "America/Vancouver",
  Quebec: "America/Toronto",
  Alberta: "America/Edmonton",
  "New South Wales": "Australia/Sydney",
  Victoria: "Australia/Melbourne",
  Queensland: "Australia/Brisbane",
  "Western Australia": "Australia/Perth",
};

export interface SelectedPlace {
  country: string;
  state: string;
  city: string;
}

export function getTimeZoneForPlace(place: SelectedPlace): string {
  return (
    TIMEZONE_BY_STATE[place.state] ??
    TIMEZONE_BY_COUNTRY[place.country] ??
    "Asia/Kolkata"
  );
}

function getOffsetMinutes(timeZone: string, date: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    timeZoneName: "shortOffset",
  }).formatToParts(date);
  const value = parts.find((part) => part.type === "timeZoneName")?.value ?? "GMT";

  if (value === "GMT") return 0;

  const match = /^GMT([+-])(\d{1,2})(?::(\d{2}))?$/.exec(value);
  if (!match) return 0;

  const sign = match[1] === "-" ? -1 : 1;
  const hours = Number(match[2]);
  const minutes = Number(match[3] ?? 0);

  return sign * (hours * 60 + minutes);
}

export function getUtcOffsetLabel(timeZone: string, date: Date): string {
  const totalMinutes = getOffsetMinutes(timeZone, date);
  const sign = totalMinutes < 0 ? "-" : "+";
  const absoluteMinutes = Math.abs(totalMinutes);
  const hours = Math.floor(absoluteMinutes / 60);
  const minutes = absoluteMinutes % 60;

  return `UTC${sign}${hours}:${minutes.toString().padStart(2, "0")}`;
}

export function usesDaylightSaving(timeZone: string, date: Date): boolean {
  const year = date.getUTCFullYear();
  const winter = new Date(year, 0, 15, 12, 0, 0);
  const summer = new Date(year, 6, 15, 12, 0, 0);

  return getOffsetMinutes(timeZone, winter) !== getOffsetMinutes(timeZone, summer);
}
