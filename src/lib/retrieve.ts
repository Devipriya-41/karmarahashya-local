import { sql } from "drizzle-orm";
import { db } from "@/db";
import { embedQuery } from "./embed";

export type Hit = {
  id: number;
  content: string;
  page: number;
  title: string;
  score: number;
  theme?: string | null;
  bhava?: number[] | null;
};

export interface RetrieveOptions {
  bhava?: number | number[];
  theme?: string;
}

/**
 * Hybrid Search: pgvector Cosine Semantic Search + PostgreSQL tsvector Keyword Search.
 * Merges results using Reciprocal Rank Fusion (RRF) with constant k=60.
 *
 * @param query Natural language astrological query or chart observation
 * @param k Number of top hits to return (default: 8)
 * @param options Optional metadata filters (Bhāva house number or theme)
 */
export async function retrieve(
  query: string,
  k = 8,
  options?: RetrieveOptions
): Promise<Hit[]> {
  try {
    const embedding = await embedQuery(query);
    const vec = JSON.stringify(embedding);

    const terms = query
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2)
      .slice(0, 12);
    const tsq = terms.length ? terms.join(" | ") : "zzzz";

    const targetBhavas = options?.bhava
      ? Array.isArray(options.bhava)
        ? options.bhava
        : [options.bhava]
      : null;

    const hasBhavaFilter = targetBhavas && targetBhavas.length > 0;
    const semFilter = hasBhavaFilter
      ? sql`WHERE bhava && ${targetBhavas}::integer[]`
      : sql``;
    const kwFilter = hasBhavaFilter
      ? sql`AND bhava && ${targetBhavas}::integer[]`
      : sql``;

    const res = await db.execute(sql`
      WITH sem AS (
        SELECT id, ROW_NUMBER() OVER (ORDER BY embedding <=> ${vec}::vector) AS rnk
        FROM chunks
        ${semFilter}
        ORDER BY embedding <=> ${vec}::vector
        LIMIT 30
      ),
      kw AS (
        SELECT id, ROW_NUMBER() OVER (ORDER BY ts_rank_cd(tsv, q) DESC) AS rnk
        FROM chunks, to_tsquery('simple', ${tsq}) q
        WHERE tsv @@ q
        ${kwFilter}
        ORDER BY ts_rank_cd(tsv, q) DESC
        LIMIT 30
      )
      SELECT c.id, c.content, c.page, b.title, c.theme, c.bhava,
             COALESCE(1.0/(60+sem.rnk),0) + COALESCE(1.0/(60+kw.rnk),0) AS score
      FROM chunks c
      JOIN books b ON b.id = c.book_id
      LEFT JOIN sem ON sem.id = c.id
      LEFT JOIN kw  ON kw.id  = c.id
      WHERE sem.id IS NOT NULL OR kw.id IS NOT NULL
      ORDER BY score DESC
      LIMIT ${k}
    `);

    return (res.rows || []).map((r: any) => ({
      id: Number(r.id),
      content: String(r.content),
      page: Number(r.page),
      title: String(r.title),
      score: Number(r.score),
      theme: r.theme ? String(r.theme) : null,
      bhava: Array.isArray(r.bhava) ? r.bhava.map(Number) : null,
    })) as Hit[];
  } catch (error) {
    console.error("[Retrieve] Hybrid search query failed:", error);
    return [];
  }
}
