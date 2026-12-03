import "dotenv/config";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env" });

import { sql } from "drizzle-orm";
import { db } from "../src/db";

async function main() {
  const res = await db.execute(sql`
    SELECT id, page, content
    FROM chunks
    WHERE book_id = 10
    ORDER BY page ASC
    LIMIT 3;
  `);

  for (const r of res.rows as any[]) {
    console.log(`\n=== CHUNK ${r.id} (Page ${r.page}) ===\n${r.content.slice(0, 300)}...`);
  }
}

main().catch(console.error);
