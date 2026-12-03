import { sql } from "drizzle-orm";
import { db } from "@/db";
import { embedQueryWithMeta } from "@/lib/embed";
import { env } from "@/lib/config/env";

export interface RetrievedChunk {
  chunkId: number;
  bookId: number | null;
  bookTitle: string;
  filename?: string | null;
  author: string | null;
  authority: string | null;
  chapter: string | null;
  slokaRef?: string | null;
  page: number;
  pageStart: number | null;
  pageEnd: number | null;
  content: string;
  score: number;
  theme: string | null;
  bhava: number[] | null;
  ruleCode: string | null;
  audience: string | null;
}

export interface RetrieveOptions {
  topK?: number;
  threshold?: number;
  bhava?: number | number[];
  theme?: string;
  authority?: string;
  audience?: "visitor_facing" | "internal_engine" | "all";
  pdfOnly?: boolean;
}

const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
  "in", "on", "at", "by", "for", "of", "to", "with", "and", "or", "as",
  "it", "its", "from", "that", "this", "these", "those", "what", "which",
  "how", "who", "whom", "whose", "why", "where", "when", "does", "do",
  "did", "have", "has", "had", "can", "could", "will", "would", "shall",
  "should", "may", "might", "must", "their", "there", "they", "them",
  "my", "your", "his", "her", "our", "me", "you", "him", "us", "tell",
  "explain", "give", "please", "some", "such", "between", "about",
  "into", "through", "versus", "vs", "regarding", "show", "help", "many",
  "much", "also", "then", "more", "most", "based", "details", "generate",
  "detailed", "analysis", "prospects", "name", "date", "time", "place", "birth"
]);

const BILINGUAL_EXPANSIONS: Array<{ triggers: string[]; terms: string[] }> = [
  {
    triggers: ["rashi", "rasi", "zodiac", "sign", "lagna", "ascendant"],
    terms: ["rasi", "rāśi", "lagna", "tanu", "मेष", "वृषभ", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुम्भ", "मीन", "लग्न", "राशि"],
  },
  {
    triggers: ["taurus", "vrishabha"],
    terms: ["taurus", "vrishabha", "vṛṣabha", "वृषभ", "वृष", "शुक्र"],
  },
  {
    triggers: ["cancer", "karka", "karkataka"],
    terms: ["cancer", "karka", "karkaṭa", "कर्क", "कर्कट", "चन्द्र"],
  },
  {
    triggers: ["virgo", "kanya"],
    terms: ["virgo", "kanya", "kanyā", "कन्या"],
  },
  {
    triggers: ["scorpio", "vrishchika"],
    terms: ["scorpio", "vrishchika", "vṛścika", "वृश्चिक"],
  },
  {
    triggers: ["sagittarius", "dhanu"],
    terms: ["sagittarius", "dhanu", "dhanus", "धनु", "धनुः"],
  },
  {
    triggers: ["capricorn", "makara"],
    terms: ["capricorn", "makara", "मकर"],
  },
  {
    triggers: ["aquarius", "kumbha"],
    terms: ["aquarius", "kumbha", "कुम्भ"],
  },
  {
    triggers: ["pisces", "meena", "mina"],
    terms: ["pisces", "meena", "mīna", "मीन"],
  },
  {
    triggers: ["sun", "surya", "ravi"],
    terms: ["sun", "surya", "sūrya", "ravi", "आदित्य", "सूर्य", "रवि"],
  },
  {
    triggers: ["moon", "chandra", "soma"],
    terms: ["moon", "chandra", "candra", "soma", "चन्द्र", "चंद्र", "शशी"],
  },
  {
    triggers: ["mars", "mangala", "kuja", "bhauma"],
    terms: ["mars", "mangala", "maṅgala", "kuja", "bhauma", "भौम", "कुज", "मंगल", "मङ्गल"],
  },
  {
    triggers: ["mercury", "budha"],
    terms: ["mercury", "budha", "ज्ञ", "बुध"],
  },
  {
    triggers: ["jupiter", "guru", "brihaspati"],
    terms: ["jupiter", "guru", "brihaspati", "bṛhaspati", "jiva", "जीव", "गुरु", "बृहस्पति"],
  },
  {
    triggers: ["venus", "shukra", "sukra"],
    terms: ["venus", "shukra", "śukra", "bhargava", "शुक्र", "भार्गव"],
  },
  {
    triggers: ["saturn", "shani", "sani", "manda"],
    terms: ["saturn", "shani", "śani", "manda", "शनि", "मन्द", "सौरि"],
  },
  {
    triggers: ["nakshatra", "ashlesha", "star", "dispositor", "substratum"],
    terms: ["nakshatra", "nakṣatra", "ashlesha", "āśleṣā", "pada", "नक्षत्र", "आश्लेषा"],
  },
  {
    triggers: ["marriage", "upapada", "spouse", "wife", "husband", "vivaha", "relationship", "partner", "7th", "kalatra"],
    terms: ["upapada", "kalatra", "vivaha", "vivāha", "marriage", "spouse", "viyoga", "7th", "saptama", "jaya", "विवाह", "कलत्र", "सप्तम", "दार", "भार्या", "पति"],
  },
  {
    triggers: ["porutham", "compatibility", "matching"],
    terms: ["porutham", "kuta", "compatibility", "matching", "rajju", "vedha", "papasamya"],
  },
  {
    triggers: ["career", "profession", "job", "10th", "karma", "executive", "vocation", "work", "karmajiva", "11th"],
    terms: ["karma", "career", "vocation", "profession", "karmajīva", "karmajiva", "ajiva", "10th", "dashama", "kendra", "labha", "कर्म", "दशम", "आजीव", "लाभ", "व्यापार"],
  },
  {
    triggers: ["wealth", "finance", "money", "dhana", "labha", "gains", "income"],
    terms: ["dhana", "lābha", "labha", "wealth", "financial", "prosperity", "2nd", "11th", "धन", "लाभ", "अर्थ"],
  },
  {
    triggers: ["dignit", "avastha", "ucca", "exalted", "debilitat", "neecha", "neechabhanga", "cancellation"],
    terms: ["avasthā", "avastha", "dignity", "ucca", "exalted", "nīca", "neecha", "debilitated", "neechabhanga", "नीच", "नीचभंग", "उच्च", "स्वक्षेत्र"],
  },
  {
    triggers: ["bhava", "house", "drishti", "aspect", "5th", "8th", "9th", "trika"],
    terms: ["bhāva", "bhava", "house", "svāmi", "dṛṣṭi", "drishti", "trika", "5th", "8th", "9th", "भाव", "दृष्टि", "पञ्चम", "अष्टम", "नवम"],
  },
  {
    triggers: ["dasha", "bhukti", "vimshottari", "antardasha", "mahadasha", "timing", "window"],
    terms: ["dasha", "daśā", "bhukti", "antardasha", "vimshottari", "दशा", "भुक्ति", "अन्तर्दशा", "विंशोत्तरी"],
  },
  {
    triggers: ["rahu", "ketu", "node", "chhaya"],
    terms: ["rahu", "rāhu", "ketu", "chhaya", "sarpa", "राहु", "केतु"],
  },
  {
    triggers: ["transit", "gochara", "gocara", "sade", "saturn return"],
    terms: ["transit", "gochara", "gocara", "गोचर", "शनि", "गुरु"],
  },
  {
    triggers: ["mandi", "maandi", "gulika"],
    terms: ["māndi", "maandi", "gulika", "30-ghatika", "ghatika", "upagraha", "मान्दि", "गुलिक"],
  },
  {
    triggers: ["sevvai", "manglik", "kuja", "papasamya"],
    terms: ["manglik", "sevvai", "kuja", "bhauma", "mars", "कुजदोष"],
  },
];

/**
 * Sanitizes and generates Sanskrit/IAST/Devanagari-aware full-text search query tokens for 'simple' tsvector.
 */
function buildTsQuery(query: string): string {
  const normalized = query.toLowerCase().normalize("NFC");

  const terms = normalized
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w))
    .slice(0, 14);

  const expandedTerms: string[] = [...terms];

  // Expand only high-signal domain terms (avoid generic all-planet spam that matches Ashtakavarga tables)
  for (const rule of BILINGUAL_EXPANSIONS) {
    if (rule.triggers.some((t) => normalized.includes(t))) {
      expandedTerms.push(...rule.terms.slice(0, 8));
    }
  }

  // Strip any character that could break PostgreSQL to_tsquery('simple', ...)
  const sanitized = expandedTerms
    .map((t) => t.replace(/[^\p{L}\p{N}]/gu, "").trim())
    .filter((t) => t.length > 1);

  if (sanitized.length === 0) return "astrology";

  return Array.from(new Set(sanitized)).slice(0, 28).join(" | ");
}

/**
 * Filters out unreadable OCR symbol soup (e.g. from un-OCR'd scans).
 */
export function isReadableChunk(content: string): boolean {
  const trimmed = content.trim();
  if (trimmed.length < 40) return false;
  const nonWs = trimmed.replace(/\s+/g, "");
  if (nonWs.length === 0) return false;

  const validLetters = (
    nonWs.match(/[\p{L}\p{N}।॥]/gu) || []
  ).length;
  const ratio = validLetters / nonWs.length;
  if (ratio < 0.52) return false;

  // Detect corrupted scan gibberish with dense ^ * { } ~ noise
  const junkSymbols = (nonWs.match(/[\^*\[\]{}~€‰@#]/g) || []).length;
  if (junkSymbols / nonWs.length > 0.06) return false;

  return true;
}

const DEVANAGARI_DIGITS: Record<string, string> = {
  "०": "0", "१": "1", "२": "2", "३": "3", "४": "4",
  "५": "5", "६": "6", "७": "7", "८": "8", "९": "9",
};

function toAsciiDigits(str: string): string {
  return str.replace(/[०-९]/g, (d) => DEVANAGARI_DIGITS[d] || d);
}

/**
 * Extracts verified Chapter/Adhyāya and Śloka references directly from chunk text when DB chapter is null.
 */
export function extractChapterAndSloka(
  content: string,
  dbChapter: string | null
): { chapter: string | null; slokaRef: string | null } {
  let chapter = dbChapter;

  if (!chapter) {
    const chMatch =
      content.match(/(?:अध्यायः?|Adhy[aā]ya|Chapter)\s*[:\-–]?\s*([०-९0-9]+[^\n।]*)/i) ||
      content.match(/इति\s+([^\n।]{4,55}(?:अध्यायः|प्रकरणम्|फलम्))/);
    if (chMatch) {
      chapter = toAsciiDigits(chMatch[0]).replace(/\s+/g, " ").trim().slice(0, 80);
    }
  }

  // Extract shloka numbers like ॥१५७॥, ।।१५२।।, || 85 ||, Sloka 12
  const slokaMatches = Array.from(
    content.matchAll(/(?:॥|।।|\|\|)\s*([०-९0-9]{1,4})\s*(?:॥|।।|\|\|)|(?:Sloka|Śloka|Verse)\s+([0-9]{1,4})/gi)
  )
    .map((m) => toAsciiDigits(m[1] || m[2] || "").trim())
    .filter(Boolean);

  const uniqueSlokas = Array.from(new Set(slokaMatches)).slice(0, 4);
  const slokaRef =
    uniqueSlokas.length > 0
      ? uniqueSlokas.length === 1
        ? `Śloka ${uniqueSlokas[0]}`
        : `Ślokas ${uniqueSlokas.join(", ")}`
      : null;

  return { chapter, slokaRef };
}

/**
 * Production Hybrid Search:
 * pgvector Cosine Semantic Similarity (<=>) + PostgreSQL tsvector Simple Keyword Search (ts_rank_cd),
 * merged via Reciprocal Rank Fusion (RRF k=60) with soft Bhāva boosting so Sanskrit chunks are never hidden.
 */
export async function retrieveContext(
  query: string,
  options?: RetrieveOptions
): Promise<RetrievedChunk[]> {
  try {
    const k = options?.topK ?? env.RAG_TOP_K ?? 8;
    const { embedding: queryEmbedding, isFallback } = await embedQueryWithMeta(query);
    const vecStr = `[${queryEmbedding.join(",")}]`;
    const tsq = buildTsQuery(query);
    const qLower = query.toLowerCase();
    const isMandiQuery =
      qLower.includes("mandi") || qLower.includes("maandi") || qLower.includes("gulika");

    const targetBhavas = options?.bhava
      ? Array.isArray(options.bhava)
        ? options.bhava
        : [options.bhava]
      : null;

    const hasBhava = !!(targetBhavas && targetBhavas.length > 0);
    const bhavaSqlList = hasBhava
      ? sql.join(targetBhavas!.map((b) => sql`${b}`), sql`, `)
      : sql``;

    const semWhereClauses = [];
    const kwWhereClauses = [];

    // Include chunks with matching bhava OR untagged Sanskrit chunks (c.bhava IS NULL)
    if (hasBhava) {
      semWhereClauses.push(
        sql`(c.bhava && ARRAY[${bhavaSqlList}]::integer[] OR c.bhava IS NULL)`
      );
      kwWhereClauses.push(
        sql`(c.bhava && ARRAY[${bhavaSqlList}]::integer[] OR c.bhava IS NULL)`
      );
    }

    if (options?.theme) {
      semWhereClauses.push(sql`(c.theme = ${options.theme} OR c.theme IS NULL OR c.language = 'sa-en')`);
      kwWhereClauses.push(sql`(c.theme = ${options.theme} OR c.theme IS NULL OR c.language = 'sa-en')`);
    }

    if (options?.authority) {
      semWhereClauses.push(sql`c.authority = ${options.authority}`);
      kwWhereClauses.push(sql`c.authority = ${options.authority}`);
    }

    if (options?.audience && options.audience !== "all") {
      semWhereClauses.push(sql`c.audience = ${options.audience}`);
      kwWhereClauses.push(sql`c.audience = ${options.audience}`);
    }

    if (options?.pdfOnly) {
      semWhereClauses.push(
        sql`c.book_id IN (SELECT id FROM books WHERE format = 'pdf')`
      );
      kwWhereClauses.push(
        sql`c.book_id IN (SELECT id FROM books WHERE format = 'pdf')`
      );
    }

    // Exclude developer architecture schemas and testing gates from seeker retrieval
    semWhereClauses.push(
      sql`COALESCE(c.theme, '') NOT IN ('rag_prompt_schema', 'verification', 'developer_spec')`
    );
    kwWhereClauses.push(
      sql`COALESCE(c.theme, '') NOT IN ('rag_prompt_schema', 'verification', 'developer_spec')`
    );

    const semFilter =
      semWhereClauses.length > 0
        ? sql`WHERE ${sql.join(semWhereClauses, sql` AND `)}`
        : sql``;

    const kwFilter =
      kwWhereClauses.length > 0
        ? sql`AND ${sql.join(kwWhereClauses, sql` AND `)}`
        : sql``;

    const bhavaBoostSql = hasBhava
      ? sql`(CASE WHEN c.bhava && ARRAY[${bhavaSqlList}]::integer[] THEN 1.35 ELSE 1.0 END)`
      : sql`1.0`;

    // Fetch extra candidates so OCR-garbage filtering still yields k clean passages
    const candidateLimit = Math.max(k * 3, 24);

    const querySql = sql`
      WITH sem AS (
        SELECT c.id, ROW_NUMBER() OVER (ORDER BY c.embedding <=> ${vecStr}::vector) AS rnk
        FROM chunks c
        ${semFilter}
        ORDER BY c.embedding <=> ${vecStr}::vector
        LIMIT 50
      ),
      kw AS (
        SELECT c.id, ROW_NUMBER() OVER (ORDER BY ts_rank_cd(c.tsv, q) DESC) AS rnk
        FROM chunks c, to_tsquery('simple', ${tsq}) q
        WHERE c.tsv @@ q
        ${kwFilter}
        ORDER BY ts_rank_cd(c.tsv, q) DESC
        LIMIT 50
      )
      SELECT c.id,
             c.book_id,
             COALESCE(b.title, 'Canonical Knowledge Base') AS title,
             b.filename,
             c.author,
             c.authority,
             c.chapter,
             c.page,
             c.page_start,
             c.page_end,
             c.content,
             c.theme,
             c.bhava,
             c.rule_code,
             c.audience,
             (
               (
                 CASE
                   WHEN ${isFallback} THEN COALESCE(2.0 / (60 + kw.rnk), 0)
                   ELSE (COALESCE(1.0 / (60 + sem.rnk), 0) + COALESCE(1.0 / (60 + kw.rnk), 0))
                 END
               ) *
               COALESCE(c.priority_weight, 1.0) *
               ${bhavaBoostSql} *
               (CASE WHEN b.id = 9 AND NOT ${isMandiQuery} THEN 0.2 ELSE 1.0 END) *
               (CASE WHEN b.id = 9 AND ${isMandiQuery} THEN 2.2 ELSE 1.0 END)
             ) AS score
      FROM chunks c
      LEFT JOIN books b ON b.id = c.book_id
      LEFT JOIN sem ON sem.id = c.id
      LEFT JOIN kw  ON kw.id  = c.id
      WHERE (CASE WHEN ${isFallback} THEN kw.id IS NOT NULL ELSE (sem.id IS NOT NULL OR kw.id IS NOT NULL) END)
      ORDER BY score DESC
      LIMIT ${candidateLimit};
    `;

    const res = await db.execute(querySql);

    let hits: RetrievedChunk[] = (res.rows || [])
      .map((r: Record<string, unknown>) => {
        const content = String(r.content);
        const { chapter, slokaRef } = extractChapterAndSloka(
          content,
          r.chapter ? String(r.chapter) : null
        );
        return {
          chunkId: Number(r.id),
          bookId: r.book_id ? Number(r.book_id) : null,
          bookTitle: String(r.title || "Classical Jyotisha Text"),
          filename: r.filename ? String(r.filename) : null,
          author: r.author ? String(r.author) : null,
          authority: r.authority ? String(r.authority) : null,
          chapter,
          slokaRef,
          page: Number(r.page || 1),
          pageStart: r.page_start ? Number(r.page_start) : null,
          pageEnd: r.page_end ? Number(r.page_end) : null,
          content,
          score: Number(Number(r.score).toFixed(5)),
          theme: r.theme ? String(r.theme) : null,
          bhava: Array.isArray(r.bhava) ? r.bhava.map(Number) : null,
          ruleCode: r.rule_code ? String(r.rule_code) : null,
          audience: r.audience ? String(r.audience) : null,
        };
      })
      .filter((h) => isReadableChunk(h.content));

    // Backfill with broader unconstrained search if needed
    if (hits.length < k && (hasBhava || options?.theme || options?.authority)) {
      const broaderHits = await retrieveContext(query, {
        topK: k,
        audience: options?.audience,
        pdfOnly: options?.pdfOnly,
      });
      for (const bh of broaderHits) {
        if (!hits.some((h) => h.chunkId === bh.chunkId) && hits.length < k) {
          hits.push(bh);
        }
      }
    }

    // Deduplicate chunks that have >90% identical leading content
    const seenPreviews = new Set<string>();
    hits = hits.filter((h) => {
      const preview = h.content.slice(0, 80).toLowerCase().trim();
      if (seenPreviews.has(preview)) return false;
      seenPreviews.add(preview);
      return true;
    });

    return hits.slice(0, k);
  } catch (err: unknown) {
    console.error("[Retrieve] Hybrid search failed:", err);
    return [];
  }
}
