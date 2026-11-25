import "dotenv/config";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env" });
dotenv.config({ path: ".env.local" });

import { sql } from "drizzle-orm";
import { db } from "../src/db";

async function main() {
  const res = await db.execute(sql`
    SELECT id, book_id, page, SUBSTRING(content, 1, 150) as snippet
    FROM chunks
    WHERE content ~* '(Chapter\\s+[IVXLCDM\\d]+|Adhyaya|अध्याय)'
    LIMIT 15;
  `);

  console.log(`Found ${res.rows.length} sample chunks with chapter markers:`);
  for (const r of res.rows as any[]) {
    console.log(`[Chunk #${r.id}, Book ${r.book_id}, Page ${r.page}]: ${r.snippet.replace(/\n/g, ' ')}`);
  }
}

main().catch(console.error);
