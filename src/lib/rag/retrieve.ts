import { sql } from "drizzle-orm";
import { db } from "@/db";
import { embedQueryWithMeta } from "@/lib/embed";
import { env } from "@/lib/config/env";

export interface RetrievedChunk {
  chunkId: number;
  bookId: number | null;
  bookTitle: string;
  author: string | null;
  authority: string | null;
  chapter: string | null;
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
  "much", "also", "then", "more", "most"
]);

/**
 * Sanitizes and generates Sanskrit/IAST/Devanagari-aware full-text search query tokens for 'simple' tsvector.
 */
function buildTsQuery(query: string): string {
  const normalized = query.toLowerCase().normalize("NFC");

  const terms = normalized
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w))
    .slice(0, 15);

  if (terms.length === 0) return "astrology";

  const expandedTerms: string[] = [];
  const qLower = normalized;

  for (const t of terms) {
    expandedTerms.push(t);
  }

  // Domain-specific bilingual / Devanagari synonym expansions
  if (qLower.includes("rashi") || qLower.includes("rasi") || qLower.includes("zodiac") || qLower.includes("sign")) {
    expandedTerms.push("rasi", "rāśi", "zodiac", "mesha", "vrisha", "mithuna", "karka", "simha", "kanya", "tula", "vrischika", "dhanu", "makara", "kumbha", "meena", "aries", "राशि", "राशयो", "मेष");
  }
  if (qLower.includes("nakshatra") || qLower.includes("star") || qLower.includes("dispositor") || qLower.includes("substratum") || qLower.includes("sub-stratum")) {
    expandedTerms.push("nakshatra", "nakṣatra", "dispositor", "substratum", "padam", "pada", "star", "नक्षत्र");
  }
  if (qLower.includes("marriage") || qLower.includes("upapada") || qLower.includes("spouse") || qLower.includes("wife") || qLower.includes("husband")) {
    expandedTerms.push("upapada", "kalatra", "marriage", "spouse", "sustenance", "viyoga", "7th", "विवाह", "कलत्र");
  }
  if (qLower.includes("porutham") || qLower.includes("compatibility") || qLower.includes("matching")) {
    expandedTerms.push("porutham", "kuta", "compatibility", "matching", "rajju", "vedha", "papasamya", "aswini", "magha");
  }
  if (qLower.includes("career") || qLower.includes("profession") || qLower.includes("job") || qLower.includes("10th") || qLower.includes("karma") || qLower.includes("executive") || qLower.includes("government")) {
    expandedTerms.push("karma", "career", "vocation", "profession", "karmajīva", "karmajeeva", "executive", "administration", "10th", "kendra", "कर्म", "दशम", "आजीव");
  }
  if (qLower.includes("wealth") || qLower.includes("finance") || qLower.includes("money") || qLower.includes("dhana") || qLower.includes("labha")) {
    expandedTerms.push("dhana", "lābha", "wealth", "financial", "prosperity", "2nd", "11th", "kendra-trikona", "धन", "लाभ");
  }
  if (qLower.includes("dignit") || qLower.includes("avastha") || qLower.includes("ucca") || qLower.includes("exalted") || qLower.includes("debilitat") || qLower.includes("neecha") || qLower.includes("neechabhanga")) {
    expandedTerms.push("avasthā", "avastha", "dignity", "ucca", "exalted", "nīca", "neecha", "debilitated", "neechabhanga", "mūlatrikoṇa", "sva-kṣetra", "उच्च", "नीच", "नीचभंग");
  }
  if (qLower.includes("bhava") || qLower.includes("house") || qLower.includes("drishti") || qLower.includes("trika") || qLower.includes("6th") || qLower.includes("8th")) {
    expandedTerms.push("bhāva", "house", "svāmi-dṛṣṭi", "dṛṣṭi", "trika", "6th", "8th", "12th", "roga", "randhra", "भाव", "त्रिक");
  }
  if (qLower.includes("dasha") || qLower.includes("bhukti") || qLower.includes("vimshottari") || qLower.includes("antardasha") || qLower.includes("mahadasha")) {
    expandedTerms.push("dasha", "daśā", "bhukti", "antardasha", "vimshottari", "lagneśa", "दशा", "भुक्ति");
  }
  if (qLower.includes("rahu") || qLower.includes("ketu") || qLower.includes("node") || qLower.includes("chhaya")) {
    expandedTerms.push("rahu", "ketu", "chhaya", "eclipse", "sarpa", "sovereign", "राहु", "केतु");
  }
  if (qLower.includes("transit") || qLower.includes("gochara") || qLower.includes("sade sati") || qLower.includes("shani")) {
    expandedTerms.push("transit", "gochara", "gocara", "sade", "sati", "shani", "saturn", "moon", "गोचर", "शनि");
  }
  if (qLower.includes("mandi") || qLower.includes("maandi") || qLower.includes("gulika")) {
    expandedTerms.push("māndi", "maandi", "gulika", "30-ghatika", "ghatika", "upagraha", "मान्दि", "गुलिक");
  }
  if (qLower.includes("sevvai") || qLower.includes("manglik") || qLower.includes("kuja") || qLower.includes("papasamya")) {
    expandedTerms.push("manglik", "sevvai", "kuja", "bhauma", "mars", "pāpasāmya");
  }

  const unique = Array.from(new Set(expandedTerms));
  return unique.join(" | ");
}

/**
 * Production Hybrid Search:
 * pgvector Cosine Semantic Similarity (<=>) + PostgreSQL tsvector Simple Keyword Search (ts_rank_cd),
 * merged via Reciprocal Rank Fusion (RRF k=60) with metadata pre-filtering.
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
    const isMandiQuery = qLower.includes("mandi") || qLower.includes("maandi") || qLower.includes("gulika");

    // Build metadata pre-filters
    const targetBhavas = options?.bhava
      ? Array.isArray(options.bhava)
        ? options.bhava
        : [options.bhava]
      : null;

    const hasBhava = !!(targetBhavas && targetBhavas.length > 0);
    const bhavaSqlList = hasBhava ? sql.join(targetBhavas!.map((b) => sql`${b}`), sql`, `) : sql``;

    const semWhereClauses = [];
    const kwWhereClauses = [];

    if (hasBhava) {
      semWhereClauses.push(sql`c.bhava && ARRAY[${bhavaSqlList}]::integer[]`);
      kwWhereClauses.push(sql`c.bhava && ARRAY[${bhavaSqlList}]::integer[]`);
    }

    if (options?.theme) {
      semWhereClauses.push(sql`c.theme = ${options.theme}`);
      kwWhereClauses.push(sql`c.theme = ${options.theme}`);
    }

    if (options?.authority) {
      semWhereClauses.push(sql`c.authority = ${options.authority}`);
      kwWhereClauses.push(sql`c.authority = ${options.authority}`);
    }

    if (options?.audience && options.audience !== "all") {
      semWhereClauses.push(sql`c.audience = ${options.audience}`);
      kwWhereClauses.push(sql`c.audience = ${options.audience}`);
    }

    // Inviolable: Exclude technical developer architecture schemas and testing gates from seeker retrieval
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

    const querySql = sql`
      WITH sem AS (
        SELECT c.id, ROW_NUMBER() OVER (ORDER BY c.embedding <=> ${vecStr}::vector) AS rnk
        FROM chunks c
        ${semFilter}
        ORDER BY c.embedding <=> ${vecStr}::vector
        LIMIT 40
      ),
      kw AS (
        SELECT c.id, ROW_NUMBER() OVER (ORDER BY ts_rank_cd(c.tsv, q) DESC) AS rnk
        FROM chunks c, to_tsquery('simple', ${tsq}) q
        WHERE c.tsv @@ q
        ${kwFilter}
        ORDER BY ts_rank_cd(c.tsv, q) DESC
        LIMIT 40
      )
      SELECT c.id,
             c.book_id,
             COALESCE(b.title, 'Canonical Knowledge Base') AS title,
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
               (CASE WHEN b.id = 9 AND NOT ${isMandiQuery} THEN 0.2 ELSE 1.0 END) *
               (CASE WHEN b.id = 9 AND ${isMandiQuery} THEN 2.2 ELSE 1.0 END)
             ) AS score
      FROM chunks c
      LEFT JOIN books b ON b.id = c.book_id
      LEFT JOIN sem ON sem.id = c.id
      LEFT JOIN kw  ON kw.id  = c.id
      WHERE (CASE WHEN ${isFallback} THEN kw.id IS NOT NULL ELSE (sem.id IS NOT NULL OR kw.id IS NOT NULL) END)
      ORDER BY score DESC
      LIMIT ${k};
    `;

    const res = await db.execute(querySql);

    let hits: RetrievedChunk[] = (res.rows || []).map((r: any) => ({
      chunkId: Number(r.id),
      bookId: r.book_id ? Number(r.book_id) : null,
      bookTitle: String(r.title || "Classical Jyotisha Text"),
      author: r.author ? String(r.author) : null,
      authority: r.authority ? String(r.authority) : null,
      chapter: r.chapter ? String(r.chapter) : null,
      page: Number(r.page || 1),
      pageStart: r.page_start ? Number(r.page_start) : null,
      pageEnd: r.page_end ? Number(r.page_end) : null,
      content: String(r.content),
      score: Number(Number(r.score).toFixed(5)),
      theme: r.theme ? String(r.theme) : null,
      bhava: Array.isArray(r.bhava) ? r.bhava.map(Number) : null,
      ruleCode: r.rule_code ? String(r.rule_code) : null,
      audience: r.audience ? String(r.audience) : null,
    }));

    // If pre-filtered search returned fewer than topK results, backfill with broader unconstrained search
    if (hits.length < k && (hasBhava || options?.theme || options?.authority)) {
      const broaderHits = await retrieveContext(query, {
        topK: k,
        audience: options?.audience,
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

    return hits;
  } catch (err: unknown) {
    console.error("[Retrieve] Hybrid search failed:", err);
    return [];
  }
}
