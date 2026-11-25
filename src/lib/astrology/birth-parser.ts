import { Gender, NativeProfile } from "./types";
import { resolveBirthPlace } from "./astronomy";

export interface ParsedBirthPrompt {
  hasBirthDetails: boolean;
  native?: NativeProfile;
  firstQuery: string;
  secondQuery?: string;
  topics: string[];
  rawPrompt: string;
}

const MONTHS: Record<string, number> = {
  jan: 1, january: 1,
  feb: 2, february: 2,
  mar: 3, march: 3,
  apr: 4, april: 4,
  may: 5,
  jun: 6, june: 6,
  jul: 7, july: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10,
  nov: 11, november: 11,
  dec: 12, december: 12,
};

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function parseDateString(text: string): string | null {
  // 1. YYYY-MM-DD
  const isoMatch = text.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
  if (isoMatch) {
    return `${isoMatch[1]}-${pad2(Number(isoMatch[2]))}-${pad2(Number(isoMatch[3]))}`;
  }

  // 2. DD Month YYYY (e.g. 24 January 1997)
  const dmyWord = text.match(
    /\b(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+),?\s+(\d{4})\b/i
  );
  if (dmyWord) {
    const m = MONTHS[dmyWord[2].toLowerCase()];
    if (m) {
      return `${dmyWord[3]}-${pad2(m)}-${pad2(Number(dmyWord[1]))}`;
    }
  }

  // 3. Month DD, YYYY (e.g. January 24, 1997)
  const mdyWord = text.match(
    /\b([A-Za-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})\b/i
  );
  if (mdyWord) {
    const m = MONTHS[mdyWord[1].toLowerCase()];
    if (m) {
      return `${mdyWord[3]}-${pad2(m)}-${pad2(Number(mdyWord[2]))}`;
    }
  }

  // 4. DD/MM/YYYY or DD-MM-YYYY
  const dmyNum = text.match(/\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})\b/);
  if (dmyNum) {
    return `${dmyNum[3]}-${pad2(Number(dmyNum[2]))}-${pad2(Number(dmyNum[1]))}`;
  }

  return null;
}

function parseTimeString(text: string): string | null {
  // 12-hour format: 1:55 PM, 01:55:00 p.m.
  const ampm = text.match(
    /\b(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)\b/i
  );
  if (ampm) {
    let h = Number(ampm[1]);
    const m = Number(ampm[2]);
    const s = ampm[3] ? Number(ampm[3]) : 0;
    const period = ampm[4].toLowerCase().replace(/\./g, "");
    if (period === "pm" && h < 12) h += 12;
    if (period === "am" && h === 12) h = 0;
    return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
  }

  // 24-hour format near Time of Birth or standalone HH:MM
  const h24 = text.match(/\b([01]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?\b/);
  if (h24) {
    const h = Number(h24[1]);
    const m = Number(h24[2]);
    const s = h24[3] ? Number(h24[3]) : 0;
    return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
  }

  return null;
}

/**
 * Parses natural language astrology prompts containing birth details (Name, DOB, TOB, Place)
 * and seeker questions (e.g. Marriage & Career predictions).
 */
export function parseBirthPrompt(prompt: string): ParsedBirthPrompt {
  const clean = prompt.trim();

  // Extract labeled fields first if present
  const nameMatch = clean.match(/(?:^|\n)\s*[-*]?\s*name\s*:\s*([^\n\r]+)/i);
  const dobMatch = clean.match(
    /(?:^|\n)\s*[-*]?\s*(?:date\s+of\s+birth|dob|birth\s*date)\s*:\s*([^\n\r]+)/i
  );
  const tobMatch = clean.match(
    /(?:^|\n)\s*[-*]?\s*(?:time\s+of\s+birth|tob|birth\s*time)\s*:\s*([^\n\r]+)/i
  );
  const placeMatch = clean.match(
    /(?:^|\n)\s*[-*]?\s*(?:place\s+of\s+birth|pob|birth\s*place|location)\s*:\s*([^\n\r]+)/i
  );
  const genderMatch = clean.match(
    /(?:^|\n)\s*[-*]?\s*gender\s*:\s*(male|female|other)/i
  );

  const dob =
    (dobMatch ? parseDateString(dobMatch[1]) : null) || parseDateString(clean);
  const tob =
    (tobMatch ? parseTimeString(tobMatch[1]) : null) || parseTimeString(clean);

  if (!dob || !tob) {
    return {
      hasBirthDetails: false,
      firstQuery: clean,
      topics: [],
      rawPrompt: clean,
    };
  }

  const rawName = (nameMatch?.[1] || "Seeker").trim();
  const firstName = rawName.split(/\s+/)[0] || "Seeker";
  const rawPlace = (placeMatch?.[1] || "Chennai, Tamil Nadu, India").trim();
  const resolvedPlace = resolveBirthPlace(rawPlace);

  let gender: Gender = "other";
  if (genderMatch) {
    gender = genderMatch[1].toLowerCase() as Gender;
  } else if (/\bfemale\b|\bbride\b|\bwoman\b|\bgirl\b/i.test(clean)) {
    gender = "female";
  } else if (/\bmale\b|\bgroom\b|\bman\b|\bboy\b/i.test(clean)) {
    gender = "male";
  }

  // Identify asked topics / questions
  const lower = clean.toLowerCase();
  const topics: string[] = [];
  if (/(marriage|spouse|husband|wife|relationship|wedding|marital|partner)/i.test(lower)) {
    topics.push("marriage");
  }
  if (/(career|job|profession|vocation|work|business|promotion|income|karmajiva)/i.test(lower)) {
    topics.push("career");
  }
  if (/(wealth|finance|money|dhana|property)/i.test(lower)) {
    topics.push("wealth");
  }
  if (/(health|disease|illness|vitality|longevity)/i.test(lower)) {
    topics.push("health");
  }
  if (/(foreign|abroad|overseas|travel|visa)/i.test(lower)) {
    topics.push("foreign");
  }

  let firstQuery = clean;
  let secondQuery: string | undefined;

  if (topics.includes("marriage") && topics.includes("career")) {
    firstQuery =
      "Detailed Career Predictions: core strengths, suitable fields, work style, growth, and upcoming 2026-2027 outlook";
    secondQuery =
      "Detailed Marriage & Relationship Predictions: partner profile, nature of relationship, timing and favorable windows";
  } else if (topics.includes("marriage")) {
    firstQuery =
      "Detailed Marriage & Relationship Predictions: partner profile, 7th house, Upapada Lagna, timing and favorable windows";
  } else if (topics.includes("career")) {
    firstQuery =
      "Detailed Career Predictions: 10th house, Karmajiva, core strengths, suitable fields, work style, and 2026-2027 outlook";
  }

  return {
    hasBirthDetails: true,
    native: {
      name: rawName,
      firstName,
      gender,
      dob,
      tob,
      place: resolvedPlace.place,
      latitude: resolvedPlace.latitude,
      longitude: resolvedPlace.longitude,
      timezone: resolvedPlace.timezone,
    },
    firstQuery,
    secondQuery,
    topics,
    rawPrompt: clean,
  };
}
