export interface ValidationResult {
  isValid: boolean;
  failures: string[];
  cleanText?: string;
}

/**
 * Code-checkable validator for Module VII (31-Point Quality Pipeline).
 */
export function validatePrediction(
  text: string,
  nativeFirstName?: string
): ValidationResult {
  const failures: string[] = [];
  const trimmed = text.trim();

  // 1. Check Opening Invocation (Rule 2.6)
  if (!trimmed.includes("॥ ॐ गं गणपतये नमः ॥")) {
    failures.push("Missing sacred opening invocation: '॥ ॐ गं गणपतये नमः ॥'");
  }

  // 2. Check Closing Blessing (Rule 2.7)
  if (!trimmed.includes("May Kālikā bless you!")) {
    failures.push(
      "Missing closing blessing: 'We wish you all the best, May Kālikā bless you!'"
    );
  }

  // 3. Check Greeting Uses First Name (Rule 1.1)
  const targetGreeting = nativeFirstName && nativeFirstName.trim()
    ? `Dear ${nativeFirstName.trim()},`
    : "Dear Seeker,";
  if (!trimmed.includes(targetGreeting) && !trimmed.toLowerCase().includes("dear ")) {
    failures.push(`Greeting must address native as '${targetGreeting}'`);
  }

  // 4. Zero Machine Jargon / Bracketed Tags (Rule 1.1, Rule 2.5)
  // Must not contain [BPHS], [Rule 1], [PD], [Source 1], etc. in final prediction
  const bracketMatches = trimmed.match(/\[(BPHS|Rule\s*\d+|PD|Source\s*\d+|Brihat|Phaladipika)[^\]]*\]/gi);
  if (bracketMatches && bracketMatches.length > 0) {
    failures.push(
      `Machine tags detected in prediction output: ${bracketMatches.slice(0, 3).join(", ")}`
    );
  }

  // 5. Shloka Block Anonymous Check (Rule 1.2)
  if (trimmed.includes("॥ संस्कृत श्लोकः ॥")) {
    const shlokaSection = trimmed.slice(trimmed.indexOf("॥ संस्कृत श्लोकः ॥"), trimmed.indexOf("॥ संस्कृत श्लोकः ॥") + 400);
    const citeMatch = shlokaSection.match(/(Brihat\s+Jataka|BPHS|Chapter\s+\d+|Verse\s+\d+|Phaladipika)/i);
    if (citeMatch) {
      failures.push(
        `Shloka block must not include source citations: found '${citeMatch[0]}'`
      );
    }
  }

  return {
    isValid: failures.length === 0,
    failures,
  };
}

/**
 * Automatically patches minor formatting issues (e.g. missing invocation or trailing tag).
 */
export function sanitizePredictionOutput(
  rawText: string,
  nativeFirstName?: string
): string {
  let cleaned = rawText.trim();

  // 1. Strip bracketed citation tags like [BPHS], [Rule 1], [Source 1: ...]
  cleaned = cleaned.replace(/\[(BPHS|Rule\s*\d+|PD|Source\s*\d+|Brihat|Phaladipika)[^\]]*\]/gi, "");

  // 2. Ensure opening invocation
  if (!cleaned.includes("॥ ॐ गं गणपतये नमः ॥")) {
    cleaned = `॥ ॐ गं गणपतये नमः ॥\n\n` + cleaned;
  }

  // 3. Ensure proper greeting
  const expectedGreeting = nativeFirstName && nativeFirstName.trim()
    ? `Dear ${nativeFirstName.trim()},`
    : "Dear Seeker,";

  if (!cleaned.includes(expectedGreeting) && !cleaned.includes("Dear ")) {
    cleaned = cleaned.replace(
      "॥ ॐ गं गणपतये नमः ॥\n\n",
      `॥ ॐ गं गणपतये नमः ॥\n\n${expectedGreeting}\n\n`
    );
  }

  // 4. Ensure closing blessing
  if (!cleaned.includes("May Kālikā bless you!")) {
    cleaned += `\n\nWe wish you all the best, May Kālikā bless you!`;
  }

  return cleaned.replace(/\n{3,}/g, "\n\n").trim();
}
