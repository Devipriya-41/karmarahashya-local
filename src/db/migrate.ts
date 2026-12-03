import * as dotenv from "dotenv";
dotenv.config({ path: ".env" });
dotenv.config({ path: ".env.local" });

import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db, pool } from "./index";

async function main() {
  console.log("[Migration] Connecting to PostgreSQL database...");

  // 1. Verify or automatically create pgvector extension
  try {
    await pool.query("CREATE EXTENSION IF NOT EXISTS vector;");
    console.log("[Migration] ✔ pgvector extension verified / enabled");
  } catch (extError: any) {
    if (
      extError.message?.includes("vector") ||
      extError.code === "0A000" ||
      extError.detail?.includes("vector.control")
    ) {
      console.error("\n❌ pgvector extension is not installed in C:\\Program Files\\PostgreSQL\\17.");
      console.error("\n👉 Run this single command in your PowerShell terminal to install pgvector:\n");
      console.error(
        'Start-Process powershell -Verb RunAs -ArgumentList "-Command", "Copy-Item \'$env:TEMP\\pgvector\\lib\\vector.dll\' \'C:\\Program Files\\PostgreSQL\\17\\lib\\\' -Force; Copy-Item \'$env:TEMP\\pgvector\\share\\extension\\*\' \'C:\\Program Files\\PostgreSQL\\17\\share\\extension\\\' -Force"\n'
      );
      console.error("After clicking Yes on the prompt, re-run: pnpm db:migrate\n");
      process.exit(1);
    }
  }

  // 2. Apply all migration SQL files
  console.log("[Migration] Applying migrations from drizzle/migrations...");
  await migrate(db, { migrationsFolder: "drizzle/migrations" });
  console.log("[Migration] ✔ Migrations applied successfully!");

  // 3. Verify created public tables
  const res = await pool.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;"
  );
  console.log(
    "[Migration] Tables now active in database:",
    res.rows.map((r) => r.table_name)
  );

  await pool.end();
  process.exit(0);
}

main().catch(async (err) => {
  console.error("[Migration Failed]:", err);
  await pool.end();
  process.exit(1);
});
