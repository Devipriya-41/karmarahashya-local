/**
 * Thin fetch wrapper for /api/predict.
 * Returns the raw JSON response — callers decide how to render it.
 */

export interface NativeDetails {
  name: string;
  gender: "male" | "female" | "other";
  dob: string;      // ISO date YYYY-MM-DD
  tob: string;      // HH:mm (24-hour)
  place: string;
}

export interface PrasnaPayload {
  native: NativeDetails;
  first_query: string;
  second_query?: string;
}

export interface SourceInfo {
  chunkId: string;
  bookTitle: string;
  chapter?: string | number | null;
  page?: number | null;
  authority?: string | null;
  score?: number;
}

export interface PredictResponse {
  success?: boolean;
  halted?: boolean;
  reason?: string;
  answer: string;
  sources?: SourceInfo[];
  routedBhavas?: string[];
  sessionId?: string | null;
  validation?: {
    isValid: boolean;
    score: number;
    failures: string[];
  };
  error?: string;
}

export async function fetchPrediction(payload: PrasnaPayload): Promise<PredictResponse> {
  const body = {
    native: {
      name: payload.native.name,
      first_name: payload.native.name.split(" ")[0] ?? payload.native.name,
      gender: payload.native.gender,
      dob: payload.native.dob,
      tob: payload.native.tob,
      place: payload.native.place,
    },
    diagnostics: { pitru_dosha: { present: false } },
    user_queries: {
      first_query: payload.first_query,
      ...(payload.second_query ? { second_query: payload.second_query } : {}),
    },
    mode: "prasna",
  };

  const res = await fetch("/api/predict", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }

  return res.json() as Promise<PredictResponse>;
}
