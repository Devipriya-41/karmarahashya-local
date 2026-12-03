import "dotenv/config";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env" });

import { sql } from "drizzle-orm";
import { db } from "../src/db";

async function main() {
  console.log("Calibrating chunk priority weights based on textual authority and layer quality...");

  // Book 1: Canonical Knowledge Base (highest precision rules & citations)
  await db.execute(sql`UPDATE chunks SET priority_weight = 2.0 WHERE book_id = 1;`);
  
  // High authority native Sanskrit/English texts
  await db.execute(sql`UPDATE chunks SET priority_weight = 1.6 WHERE book_id IN (2, 9, 10);`);
  await db.execute(sql`UPDATE chunks SET priority_weight = 1.4 WHERE book_id IN (4, 5, 6, 8);`);

  // OCR legacy scans with glyph artifacts
  await db.execute(sql`UPDATE chunks SET priority_weight = 0.6 WHERE book_id IN (3, 7);`);

  console.log("✔ Priority weights calibrated successfully.");
  process.exit(0);
}

main().catch(console.error);
