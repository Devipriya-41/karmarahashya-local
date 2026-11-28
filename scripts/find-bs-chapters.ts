import "dotenv/config";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env" });

import { sql } from "drizzle-orm";
import { db } from "../src/db";

async function main() {
  const res = await db.execute(sql`
    SELECT id, page, SUBSTRING(content, 1, 200) as snippet
    FROM chunks
    WHERE book_id = 3 AND content ~* '(Chapter|Adhyaya|CHAPTER)'
    ORDER BY page ASC
    LIMIT 10;
  `);

  console.log(`Found ${res.rows.length} chunks in Brihat Samhita with Chapter:`);
  for (const r of res.rows as any[]) {
    console.log(`[Page ${r.page}]: ${r.snippet.replace(/\n/g, ' ')}`);
  }
}

main().catch(console.error);
