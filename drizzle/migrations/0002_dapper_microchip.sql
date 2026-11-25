ALTER TABLE "chunks" ALTER COLUMN "book_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "chunks" ALTER COLUMN "page" SET DEFAULT 1;--> statement-breakpoint
ALTER TABLE "books" ADD COLUMN "author" text;--> statement-breakpoint
ALTER TABLE "books" ADD COLUMN "file_hash" text;--> statement-breakpoint
ALTER TABLE "books" ADD COLUMN "format" text DEFAULT 'pdf';--> statement-breakpoint
ALTER TABLE "books" ADD COLUMN "total_chars" integer;--> statement-breakpoint
ALTER TABLE "books" ADD COLUMN "created_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "books" ADD COLUMN "updated_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN "document_id" uuid;--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN "chapter" text;--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN "page_start" integer;--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN "page_end" integer;--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN "author" text;--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN "authority" text;--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN "rule_code" text;--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN "audience" text DEFAULT 'visitor_facing';--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN "language" text DEFAULT 'sa-en';--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN "priority_weight" real DEFAULT 1;--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN "metadata" jsonb DEFAULT '{}'::jsonb;--> statement-breakpoint
ALTER TABLE "chunks" ADD COLUMN "created_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "chunks" ADD CONSTRAINT "chunks_document_id_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "chunks_bhava_idx" ON "chunks" USING gin ("bhava");--> statement-breakpoint
CREATE INDEX "chunks_authority_idx" ON "chunks" USING btree ("authority");--> statement-breakpoint
CREATE INDEX "chunks_theme_idx" ON "chunks" USING btree ("theme");--> statement-breakpoint
CREATE INDEX "chunks_book_id_idx" ON "chunks" USING btree ("book_id");