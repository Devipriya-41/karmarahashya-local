import "dotenv/config";
import * as dotenv from "dotenv";
import { defineConfig } from "drizzle-kit";


dotenv.config({ path: ".env" });

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL || "postgres://postgres:12345@localhost:5432/karma-rahasya",
  },
  verbose: true,
  strict: true,
});
