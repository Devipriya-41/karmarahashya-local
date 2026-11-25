-- Migration: 0001_rag_chunks_unified.sql
-- Enriches books and chunks tables for full-fledged Classical Vedic Astrology RAG

-- 1. Books table enhancements
ALTER TABLE "books" ADD COLUMN IF NOT EXISTS "author" text;
--> statement-breakpoint
ALTER TABLE "books" ADD COLUMN IF NOT EXISTS "file_hash" text;
--> statement-breakpoint
ALTER TABLE "books" ADD COLUMN IF NOT EXISTS "format" text DEFAULT 'pdf';
--> statement-breakpoint
ALTER TABLE "books" ADD COLUMN IF NOT EXISTS "total_chars" integer;
--> statement-breakpoint
ALTER TABLE "books" ADD COLUMN IF NOT EXISTS "created_at" timestamp with time zone DEFAULT now() NOT NULL;
--> statement-breakpoint
ALTER TABLE "books" ADD COLUMN IF NOT EXISTS "updated_at" timestamp with time zone DEFAULT now() NOT NULL;
--> statement-breakpoint

-- 2. Chunks table enhancements
ALTER TABLE "chunks" ALTER COLUMN "book_id" DROP NOT NULL;
--> statement-breakpoint
ALTER TABLE "chunks" ALTER COLUMN "page" SET DEFAULT 1;
--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN IF NOT EXISTS "document_id" uuid;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "chunks" ADD CONSTRAINT "chunks_document_id_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN IF NOT EXISTS "chapter" text;
--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN IF NOT EXISTS "page_start" integer;
--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN IF NOT EXISTS "page_end" integer;
--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN IF NOT EXISTS "author" text;
--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN IF NOT EXISTS "authority" text;
--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN IF NOT EXISTS "rule_code" text;
--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN IF NOT EXISTS "audience" text DEFAULT 'visitor_facing';
--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN IF NOT EXISTS "language" text DEFAULT 'sa-en';
--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN IF NOT EXISTS "priority_weight" real DEFAULT 1.0;
--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN IF NOT EXISTS "metadata" jsonb DEFAULT '{}'::jsonb;
--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN IF NOT EXISTS "created_at" timestamp with time zone DEFAULT now() NOT NULL;
--> statement-breakpoint

-- 3. Dedicated indexes for hybrid retrieval and metadata pre-filtering
CREATE INDEX IF NOT EXISTS "chunks_bhava_idx" ON "chunks" USING gin ("bhava");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "chunks_authority_idx" ON "chunks" USING btree ("authority");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "chunks_theme_idx" ON "chunks" USING btree ("theme");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "chunks_book_id_idx" ON "chunks" USING btree ("book_id");
