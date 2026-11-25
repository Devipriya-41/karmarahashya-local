import { relations, sql } from "drizzle-orm";
import {
  pgTable,
  text,
  timestamp,
  uuid,
  integer,
  jsonb,
  vector,
  index,
  serial,
  customType,
  real,
} from "drizzle-orm/pg-core";

export const tsvector = customType<{ data: string }>({
  dataType() {
    return "tsvector";
  },
});

export const books = pgTable("books", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  author: text("author"),
  authority: text("authority"), // BPHS, Brihat Jataka, Phaladipika, etc.
  filename: text("filename").notNull().unique(),
  fileHash: text("file_hash"),
  pageCount: integer("page_count"),
  format: text("format").default("pdf"),
  totalChars: integer("total_chars"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const documents = pgTable("documents", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
  chunkCount: integer("chunk_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const chunks = pgTable(
  "chunks",
  {
    id: serial("id").primaryKey(),
    bookId: integer("book_id").references(() => books.id, {
      onDelete: "cascade",
    }),
    documentId: uuid("document_id").references(() => documents.id, {
      onDelete: "cascade",
    }),
    chunkIndex: integer("chunk_index").notNull(),
    content: text("content").notNull(),
    chapter: text("chapter"),
    page: integer("page").notNull().default(1),
    pageStart: integer("page_start"),
    pageEnd: integer("page_end"),
    author: text("author"),
    authority: text("authority"),
    theme: text("theme"),
    bhava: integer("bhava").array(),
    ruleCode: text("rule_code"),
    audience: text("audience").default("visitor_facing"),
    language: text("language").default("sa-en"),
    priorityWeight: real("priority_weight").default(1.0),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
    embedding: vector("embedding", { dimensions: 1536 }).notNull(),
    tsv: tsvector("tsv").generatedAlwaysAs(sql`to_tsvector('simple', content)`),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("chunks_embedding_idx").using(
      "hnsw",
      t.embedding.op("vector_cosine_ops")
    ),
    index("chunks_tsv_idx").using("gin", t.tsv),
    index("chunks_bhava_idx").using("gin", t.bhava),
    index("chunks_authority_idx").on(t.authority),
    index("chunks_theme_idx").on(t.theme),
    index("chunks_book_id_idx").on(t.bookId),
  ]
);

export const documentChunks = pgTable(
  "document_chunks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    documentId: uuid("document_id")
      .references(() => documents.id, { onDelete: "cascade" })
      .notNull(),
    chunkIndex: integer("chunk_index").notNull(),
    content: text("content").notNull(),
    embedding: vector("embedding", { dimensions: 1536 }),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("chunk_embedding_hnsw_idx").using(
      "hnsw",
      table.embedding.op("vector_cosine_ops")
    ),
    index("chunk_document_id_idx").on(table.documentId),
  ]
);

export const chatSessions = pgTable("chat_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull().default("New Conversation"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const chatMessages = pgTable(
  "chat_messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sessionId: uuid("session_id")
      .references(() => chatSessions.id, { onDelete: "cascade" })
      .notNull(),
    role: text("role").notNull(), // 'user' | 'assistant' | 'system'
    content: text("content").notNull(),
    sources: jsonb("sources").$type<
      Array<{
        documentId?: string | null;
        documentTitle?: string | null;
        bookId?: number | null;
        bookTitle?: string | null;
        author?: string | null;
        authority?: string | null;
        chapter?: string | null;
        page?: number | null;
        chunkId?: string | number | null;
        chunkIndex?: number | null;
        content: string;
        score: number;
      }>
    >(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("chat_messages_session_id_idx").on(table.sessionId)]
);

export const booksRelations = relations(books, ({ many }) => ({
  chunks: many(chunks),
}));

export const documentsRelations = relations(documents, ({ many }) => ({
  chunks: many(chunks),
  documentChunks: many(documentChunks),
}));

export const chunksRelations = relations(chunks, ({ one }) => ({
  book: one(books, {
    fields: [chunks.bookId],
    references: [books.id],
  }),
  document: one(documents, {
    fields: [chunks.documentId],
    references: [documents.id],
  }),
}));

export const documentChunksRelations = relations(documentChunks, ({ one }) => ({
  document: one(documents, {
    fields: [documentChunks.documentId],
    references: [documents.id],
  }),
}));

export const chatSessionsRelations = relations(chatSessions, ({ many }) => ({
  messages: many(chatMessages),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  session: one(chatSessions, {
    fields: [chatMessages.sessionId],
    references: [chatSessions.id],
  }),
}));

export type Book = typeof books.$inferSelect;
export type NewBook = typeof books.$inferInsert;
export type Chunk = typeof chunks.$inferSelect;
export type NewChunk = typeof chunks.$inferInsert;
export type Document = typeof documents.$inferSelect;
export type NewDocument = typeof documents.$inferInsert;
export type DocumentChunk = typeof documentChunks.$inferSelect;
export type NewDocumentChunk = typeof documentChunks.$inferInsert;
export type ChatSession = typeof chatSessions.$inferSelect;
export type ChatMessage = typeof chatMessages.$inferSelect;
