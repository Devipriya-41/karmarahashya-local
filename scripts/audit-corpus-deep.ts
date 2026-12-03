import "dotenv/config";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env" });
dotenv.config({ path: ".env.local" });

import fs from "node:fs/promises";
import path from "node:path";
import { sql } from "drizzle-orm";
import { db } from "../src/db";

const BOOKS_DIR = path.resolve(process.cwd(), "public/books");

async function main() {
  console.log("=========================================================================================");
  console.log("            DEEP DATABASE & CORPUS AUDIT FOR KARMARAHASYA ASTROLOGY RAG                 ");
  console.log("=========================================================================================\n");

  // 1. Files in directory
  const files = await fs.readdir(BOOKS_DIR);
  const nonReadmeFiles = files.filter((f) => f !== "README.md");
  console.log(`Directory: ${BOOKS_DIR}`);
  console.log(`Total files in public/books: ${nonReadmeFiles.length}`);

  // 2. Query books table
  const booksRes = await db.execute(sql`
    SELECT b.id,
           b.title,
           b.filename,
           b.author,
           b.authority,
           b.page_count,
           b.file_hash,
           COUNT(c.id) AS chunk_count,
           COUNT(DISTINCT c.page) AS distinct_pages_with_chunks,
           COUNT(DISTINCT c.chapter) AS distinct_chapters
    FROM books b
    LEFT JOIN chunks c ON c.book_id = b.id
    GROUP BY b.id, b.title, b.filename, b.author, b.authority, b.page_count, b.file_hash
    ORDER BY b.id ASC;
  `);

  console.log("\n--- REGISTERED BOOKS IN DATABASE ---");
  console.log(
    "| ID | Title                                               | Author                         | Pages | Chunks | Chapters | Status     |"
  );
  console.log(
    "|:---|:----------------------------------------------------|:-------------------------------|------:|-------:|---------:|:-----------|"
  );

  for (const row of booksRes.rows as any[]) {
    const id = String(row.id).padEnd(2);
    const title = String(row.title || "").slice(0, 50).padEnd(51);
    const author = String(row.author || "Unknown").slice(0, 30).padEnd(30);
    const pages = String(row.page_count || 1).padStart(5);
    const chunksCount = String(row.chunk_count || 0).padStart(6);
    const chapters = String(row.distinct_chapters || 0).padStart(8);
    const status = row.file_hash ? "✔ SEALED   " : "⏳ UNSEALED ";
    console.log(`| ${id} | ${title} | ${author} | ${pages} | ${chunksCount} | ${chapters} | ${status} |`);
  }

  // 3. Duplicate Chunks Check
  const dupesRes = await db.execute(sql`
    SELECT book_id, chunk_index, COUNT(*) as cnt
    FROM chunks
    GROUP BY book_id, chunk_index
    HAVING COUNT(*) > 1;
  `);

  console.log("\n--- INTEGRITY CHECKS ---");
  console.log(`- Duplicate (book_id, chunk_index) pairs: ${dupesRes.rows.length}`);

  // Check duplicate content
  const dupContentRes = await db.execute(sql`
    SELECT LEFT(content, 100) as snippet, COUNT(*) as cnt
    FROM chunks
    GROUP BY LEFT(content, 100)
    HAVING COUNT(*) > 1;
  `);
  console.log(`- Chunks with identical 100-char content prefix: ${dupContentRes.rows.length} (expected for repeated chapter headers/commentaries)`);

  // Check null or corrupt embeddings
  const nullEmbeds = await db.execute(sql`
    SELECT COUNT(*) as cnt FROM chunks WHERE embedding IS NULL;
  `);
  console.log(`- Chunks with NULL embeddings: ${(nullEmbeds.rows[0] as any)?.cnt || 0}`);

  // Total Chunks
  const totalChunksRes = await db.execute(sql`SELECT COUNT(*) as total FROM chunks;`);
  console.log(`- Total Chunks vectorized in pgvector: ${(totalChunksRes.rows[0] as any)?.total || 0}`);

  // 4. Sample vector dimensions from multiple books
  const sampleBooks = await db.execute(sql`
    SELECT DISTINCT ON (b.id) b.id, b.title, c.id as chunk_id, c.chapter, c.page, c.embedding
    FROM books b
    JOIN chunks c ON c.book_id = b.id
    ORDER BY b.id, c.id ASC;
  `);

  console.log("\n--- SAMPLE CHUNKS PER BOOK ---");
  for (const s of sampleBooks.rows as any[]) {
    let vecLen = 0;
    if (typeof s.embedding === "string") {
      vecLen = JSON.parse(s.embedding).length;
    } else if (Array.isArray(s.embedding)) {
      vecLen = s.embedding.length;
    }
    console.log(`Book ${s.id} ("${s.title}"): Chunk #${s.chunk_id}, Page: ${s.page}, Chapter: "${s.chapter || 'N/A'}", Embedding Dim: ${vecLen}`);
  }

  console.log("\n=========================================================================================\n");
  process.exit(0);
}

main().catch((err) => {
  console.error("Deep audit error:", err);
  process.exit(1);
});
