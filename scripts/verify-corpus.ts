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
  console.log("                  KARMARAHASYA POSTGRESQL + PGVECTOR AUDIT VERIFIER                      ");
  console.log("=========================================================================================\n");

  // 1. Files in directory
  const files = await fs.readdir(BOOKS_DIR);
  const validFiles = files.filter((f) => f !== "README.md");
  console.log(`Directory: ${BOOKS_DIR}`);
  console.log(`Total files in public/books: ${validFiles.length}\n`);

  // 2. Query books table
  const booksRes = await db.execute(sql`
    SELECT b.id,
           b.title,
           b.filename,
           b.authority,
           b.page_count,
           b.file_hash,
           b.created_at,
           b.updated_at,
           COUNT(c.id) AS chunk_count
    FROM books b
    LEFT JOIN chunks c ON c.book_id = b.id
    GROUP BY b.id, b.title, b.filename, b.authority, b.page_count, b.file_hash, b.created_at, b.updated_at
    ORDER BY b.id ASC;
  `);

  // 3. Query total chunks and sample vector
  const totalChunksRes = await db.execute(sql`SELECT COUNT(*) as total FROM chunks`);
  const totalChunks = (totalChunksRes.rows[0] as any)?.total || 0;

  const sampleChunkRes = await db.execute(sql`
    SELECT c.id, c.book_id, c.chunk_index, b.title, c.embedding
    FROM chunks c
    JOIN books b ON b.id = c.book_id
    ORDER BY c.id DESC
    LIMIT 2;
  `);

  console.log(
    "| ID | Title                                               | File Name                                      | Pages | Chunks | Status     |"
  );
  console.log(
    "|:---|:----------------------------------------------------|:-----------------------------------------------|------:|-------:|:-----------|"
  );

  for (const row of booksRes.rows as any[]) {
    const id = String(row.id).padEnd(2);
    const title = String(row.title || "").slice(0, 50).padEnd(51);
    const filename = String(row.filename || "").slice(0, 46).padEnd(46);
    const pages = String(row.page_count || 1).padStart(5);
    const chunksCount = String(row.chunk_count || 0).padStart(6);
    const status = row.file_hash ? "✔ COMPLETED " : "⏳ IN_PROGRESS";
    console.log(`| ${id} | ${title} | ${filename} | ${pages} | ${chunksCount} | ${status} |`);
  }

  console.log("-----------------------------------------------------------------------------------------");
  console.log(`Total Books Registered in Database: ${booksRes.rows.length}`);
  console.log(`Total Chunks Vectorized in pgvector: ${totalChunks}`);
  console.log("-----------------------------------------------------------------------------------------\n");

  console.log("Vector Dimension & Integrity Check:");
  for (const row of sampleChunkRes.rows as any[]) {
    // pgvector returns string "[0.0123,-0.0456,...]" or array
    let vec: number[] = [];
    if (typeof row.embedding === "string") {
      vec = JSON.parse(row.embedding);
    } else if (Array.isArray(row.embedding)) {
      vec = row.embedding;
    }
    console.log(`- Chunk ID ${row.id} ("${row.title}"): Length = ${vec.length} dims, Sample: [${vec.slice(0, 4).map((n: number) => n.toFixed(4)).join(", ")}...]`);
  }
  console.log("=========================================================================================\n");

  process.exit(0);
}

main().catch((err) => {
  console.error("Audit error:", err);
  process.exit(1);
});
