import * as dotenv from "dotenv";
dotenv.config({ path: ".env" });

import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  pool: Pool | undefined;
  db: NodePgDatabase<typeof schema> | undefined;
};

const connectionString =
  process.env.DATABASE_URL ||
  "postgres://postgres:12345@localhost:5432/karma-rahasya";

export const pool =
  globalForDb.pool ??
  new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 3000,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.pool = pool;
}

export const db =
  globalForDb.db ??
  drizzle(pool, {
    schema,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.db = db;
}

/**
 * Runs Drizzle migrations programmatically (matches Zopa RFP structure).
 */
export async function runMigrations() {
  try {
    console.log("Running migrations...");
    await migrate(db, { migrationsFolder: "drizzle/migrations" });
    console.log("Migrations completed successfully");
  } catch (error) {
    console.error("Error running migrations:", error);
    throw error;
  }
}

/**
 * Checks connectivity to PostgreSQL and ensures pgvector extension exists.
 */
export async function checkDatabaseConnection(): Promise<{
  connected: boolean;
  hasVectorExtension: boolean;
  error?: string;
}> {
  try {
    const client = await pool.connect();
    try {
      // Check pgvector extension
      const extResult = await client.query(`
        SELECT EXISTS (
          SELECT 1 FROM pg_extension WHERE extname = 'vector'
        ) AS has_vector;
      `);
      const hasVector = extResult.rows[0]?.has_vector === true;

      // Automatically attempt to create extension if permissions allow
      if (!hasVector) {
        try {
          await client.query(`CREATE EXTENSION IF NOT EXISTS vector;`);
          return { connected: true, hasVectorExtension: true };
        } catch {
          return { connected: true, hasVectorExtension: false };
        }
      }

      return { connected: true, hasVectorExtension: true };
    } finally {
      client.release();
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      connected: false,
      hasVectorExtension: false,
      error: message,
    };
  }
}

export * from "./schema";
