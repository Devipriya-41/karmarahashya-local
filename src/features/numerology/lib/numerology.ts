import { getNumberMeaning } from "@/features/numerology/data/number-meanings";

export interface BirthDateParts {
  year: number;
  month: number;
  day: number;
  timestamp: number;
}

export type BirthDateValidation =
  | { ok: true; value: BirthDateParts }
  | { ok: false; message: string };

export interface NumberRelationship {
  tone: "harmonious" | "supportive" | "balanced" | "needs-adjustment";
  title: string;
  description: string;
}

export interface NumerologyReading {
  birthNumber: number;
  lifePathNumber: number;
  nameNumber: number | null;
  personalYearNumber: number;
  personalYear: number;
  strongerMonths: string[];
  presentNumbers: number[];
  missingNumbers: number[];
  relationship: NumberRelationship;
  interpretations: Array<{
    label: string;
    number: number;
    meaning: ReturnType<typeof getNumberMeaning>;
  }>;
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/** Master numbers are preserved once; all other totals are reduced to 1–9. */
export function reduceNumber(value: number): number {
  let current = Math.abs(Math.trunc(value));

  if (current === 0) return 1;

  while (current > 9 && current !== 11 && current !== 22) {
    current = String(current)
      .split("")
      .reduce((sum, digit) => sum + Number(digit), 0);
  }

  return current;
}

function sumDigits(value: string): number {
  return value
    .split("")
    .reduce((sum, character) => sum + (Number(character) || 0), 0);
}

function pad(value: number, length = 2): string {
  return String(value).padStart(length, "0");
}

/** Builds a local-midnight date so an ISO date never shifts by the viewer's timezone. */
function makeLocalDate(year: number, month: number, day: number): Date {
  const date = new Date(0);
  date.setHours(0, 0, 0, 0);
  date.setFullYear(year, month, day);
  return date;
}

export function validateBirthDate(input: string): BirthDateValidation {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.trim());
  if (!match) {
    return { ok: false, message: "Please enter a valid date of birth." };
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = makeLocalDate(year, month - 1, day);

  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return { ok: false, message: "Please enter a valid date of birth." };
  }

  const now = new Date();
  const today = makeLocalDate(now.getFullYear(), now.getMonth(), now.getDate());
  if (parsed.getTime() > today.getTime()) {
    return { ok: false, message: "Date of birth cannot be in the future." };
  }

  return {
    ok: true,
    value: { year, month, day, timestamp: parsed.getTime() },
  };
}

function getDateDigits(parts: BirthDateParts): string {
  return `${pad(parts.day)}${pad(parts.month)}${parts.year}`;
}

export function getBirthNumber(parts: BirthDateParts): number {
  return reduceNumber(parts.day);
}

export function getLifePathNumber(parts: BirthDateParts): number {
  return reduceNumber(sumDigits(getDateDigits(parts)));
}

export function getNameNumber(name: string): number | null {
  const normalized = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
  const letters = normalized.match(/[A-Z]/g);
  if (!letters || letters.length === 0) return null;

  const total = letters.reduce((sum, letter) => {
    const position = letter.charCodeAt(0) - 64;
    return sum + (((position - 1) % 9) + 1);
  }, 0);

  return reduceNumber(total);
}

export function getPersonalYearNumber(
  parts: BirthDateParts,
  currentYear: number
): number {
  return reduceNumber(parts.day + parts.month + currentYear);
}

export function getStrongerMonths(personalYearNumber: number): string[] {
  return MONTH_NAMES.filter((_, index) =>
    reduceNumber(index + 1) === personalYearNumber
  );
}

export function getBirthDateDigits(
  parts: BirthDateParts
): { present: number[]; missing: number[] } {
  const digits = getDateDigits(parts).split("").map(Number);
  const present = Array.from(new Set(digits.filter((digit) => digit >= 1))).sort(
    (a, b) => a - b
  );
  const missing = Array.from({ length: 9 }, (_, index) => index + 1).filter(
    (digit) => !present.includes(digit)
  );

  return { present, missing };
}

function coreValue(value: number): number {
  if (value === 11) return 2;
  if (value === 22) return 4;
  return value;
}

export function getNumberRelationship(
  numbers: number[]
): NumberRelationship {
  const cores = numbers.map(coreValue);
  const differences: number[] = [];

  for (let index = 0; index < cores.length; index += 1) {
    for (let next = index + 1; next < cores.length; next += 1) {
      differences.push(Math.abs(cores[index] - cores[next]));
    }
  }

  const largest = differences.length > 0 ? Math.max(...differences) : 0;

  if (largest === 0) {
    return {
      tone: "harmonious",
      title: "A single, focused emphasis",
      description:
        "The available numbers point in the same direction. Traditions describe this as a concentrated and consistent set of influences.",
    };
  }

  if (largest <= 2) {
    return {
      tone: "supportive",
      title: "Closely allied numbers",
      description:
        "The available numbers sit near one another in the traditional cycle. They are read as broadly supportive, with themes that reinforce each other.",
    };
  }

  if (largest <= 4) {
    return {
      tone: "balanced",
      title: "A balanced interplay",
      description:
        "The available numbers include both neighbouring and more distant themes. Traditions describe this as an interplay that can balance distinct strengths against one another.",
    };
  }

  return {
    tone: "needs-adjustment",
    title: "A wider span of themes",
    description:
      "The available numbers reach across contrasting themes. Traditions describe this as requiring conscious adjustment so that different influences can work together.",
  };
}

export function calculateNumerologyReading(
  parts: BirthDateParts,
  name: string,
  currentYear: number
): NumerologyReading {
  const birthNumber = getBirthNumber(parts);
  const lifePathNumber = getLifePathNumber(parts);
  const nameNumber = name.trim() ? getNameNumber(name) : null;
  const personalYearNumber = getPersonalYearNumber(parts, currentYear);
  const { present, missing } = getBirthDateDigits(parts);
  const comparedNumbers = [birthNumber, lifePathNumber];

  if (nameNumber !== null) comparedNumbers.push(nameNumber);

  const interpretations: NumerologyReading["interpretations"] = [
    { label: "Birth Number", number: birthNumber, meaning: getNumberMeaning(birthNumber) },
    { label: "Life Path Number", number: lifePathNumber, meaning: getNumberMeaning(lifePathNumber) },
  ];

  if (nameNumber !== null) {
    interpretations.push({
      label: "Name Number",
      number: nameNumber,
      meaning: getNumberMeaning(nameNumber),
    });
  }

  interpretations.push({
    label: "Personal Year Number",
    number: personalYearNumber,
    meaning: getNumberMeaning(personalYearNumber),
  });

  return {
    birthNumber,
    lifePathNumber,
    nameNumber,
    personalYearNumber,
    personalYear: currentYear,
    strongerMonths: getStrongerMonths(personalYearNumber),
    presentNumbers: present,
    missingNumbers: missing,
    relationship: getNumberRelationship(comparedNumbers),
    interpretations,
  };
}
