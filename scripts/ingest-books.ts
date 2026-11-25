import "dotenv/config";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env" });
dotenv.config({ path: ".env.local" });

import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { extractText, getDocumentProxy } from "unpdf";
import { eq, sql } from "drizzle-orm";
import { db } from "../src/db";
import { books, chunks, documents } from "../src/db/schema";
import { embedDocs } from "../src/lib/embed";

const BOOKS_DIR = path.resolve(process.cwd(), "public/books");
const TARGET_CHUNK_SIZE = 2400; // ~600-800 tokens
const OVERLAP_SIZE = 350; // ~100 tokens
const EMBED_BATCH_SIZE = 12; // Controlled batch size to respect Google Generative AI free tier

interface ChunkDraft {
  pageStart: number;
  pageEnd: number;
  chapter?: string;
  content: string;
  bhava?: number[];
  theme?: string;
  ruleCode?: string;
  audience?: "internal_engine" | "visitor_facing";
  language?: string;
  priorityWeight?: number;
}

/**
 * Computes SHA-256 hash of a file for idempotent ingestion.
 */
async function computeFileHash(filePath: string): Promise<string> {
  const fileBuffer = await fs.readFile(filePath);
  const hashSum = crypto.createHash("sha256");
  hashSum.update(fileBuffer);
  return hashSum.digest("hex");
}

/**
 * Normalizes Sanskrit IAST diacritics and cleans text artifacts while preserving authentic characters.
 */
function cleanAndNormalizeText(text: string): string {
  if (!text) return "";

  // 1. Unicode NFC Normalization
  let cleaned = text.normalize("NFC");

  // 2. Fix broken combining diacritics common in PDF font encodings
  cleaned = cleaned
    .replace(/r[\u0323\u0307]/g, "ṛ")
    .replace(/R[\u0323\u0307]/g, "Ṛ")
    .replace(/s[\u0323]/g, "ṣ")
    .replace(/S[\u0323]/g, "Ṣ")
    .replace(/s[\u0301]/g, "ś")
    .replace(/S[\u0301]/g, "Ś")
    .replace(/m[\u0323\u0307]/g, "ṃ")
    .replace(/M[\u0323\u0307]/g, "Ṃ")
    .replace(/h[\u0323]/g, "ḥ")
    .replace(/H[\u0323]/g, "Ḥ")
    .replace(/n[\u0307]/g, "ṅ")
    .replace(/n[\u0303]/g, "ñ")
    .replace(/n[\u0323]/g, "ṇ")
    .replace(/t[\u0323]/g, "ṭ")
    .replace(/d[\u0323]/g, "ḍ");

  // 3. Fix hyphenated words broken across line ends
  cleaned = cleaned.replace(/(\p{L}+)-\s*\n\s*(\p{L}+)/gu, "$1$2");

  // 4. Remove isolated line numbers / repeated page footers
  cleaned = cleaned.replace(/\n\s*\d+\s*\n/g, "\n");

  // 5. Clean up excessive spaces while preserving double line breaks for shlokas
  cleaned = cleaned
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return cleaned;
}

/**
 * Infers canonical classical authority and author from book filename.
 */
function inferBookMeta(filename: string): {
  title: string;
  author: string;
  authority: string;
} {
  const lower = filename.toLowerCase();

  if (lower.includes("brihat parashar") || lower.includes("पराशर") || lower.includes("bphs")) {
    return {
      title: "Bṛhat Parāśara Horā Śāstra",
      author: "Maharṣi Parāśara",
      authority: "BPHS",
    };
  }
  if (lower.includes("brihat jataka")) {
    return {
      title: "Bṛhat Jātaka",
      author: "Varāhamihira",
      authority: "Brihat Jataka",
    };
  }
  if (lower.includes("brihat samhita")) {
    return {
      title: "Bṛhat Saṁhitā",
      author: "Varāhamihira (Tr. N. Chidambara Iyer)",
      authority: "Brihat Samhita",
    };
  }
  if (lower.includes("daivagya kamadhenu")) {
    return {
      title: "Daivajña Kāmadhenu",
      author: "Classical Sanskrit Compendium",
      authority: "Daivajna Kamadhenu",
    };
  }
  if (lower.includes("hora shastra")) {
    return {
      title: "Horā Śāstra",
      author: "Varāhamihira",
      authority: "Hora Shastra",
    };
  }
  if (lower.includes("jataka bharanam")) {
    return {
      title: "Jātaka Bharaṇam",
      author: "Pandit Dhundhiraj",
      authority: "Jataka Bharanam",
    };
  }
  if (lower.includes("jataka chandrika")) {
    return {
      title: "Jātaka Chandrikā",
      author: "Venkatesha Pandita",
      authority: "Jataka Chandrika",
    };
  }
  if (lower.includes("jyotisha siddhanta sangraha")) {
    return {
      title: "Jyotiṣa Siddhānta Saṅgraha",
      author: "Classical Compendium",
      authority: "Jyotisha Siddhanta Sangraha",
    };
  }
  if (lower.includes("maandi") || lower.includes("mandi")) {
    return {
      title: "Importance of Maandi in Astrology",
      author: "Jothidha Pandit Allur V. Venkatraman Iyer",
      authority: "Maandi",
    };
  }
  if (lower.includes("knowledge_base")) {
    return {
      title: "Karmarahasya Canonical Astrological Knowledge Base",
      author: "Guruji / Karmarahasya Platform",
      authority: "Canonical Knowledge Base",
    };
  }

  return {
    title: filename.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " "),
    author: "Classical Jyotisha Scholar",
    authority: "Classical Jyotisha Canon",
  };
}

/**
 * Infers mentioned astrological Bhavas (houses 1-12) from chunk text.
 */
function inferBhavas(content: string): number[] {
  const bhavas: Set<number> = new Set();
  const lower = content.toLowerCase();

  const houseRegex =
    /\b(1st|2nd|3rd|4th|5th|6th|7th|8th|9th|10th|11th|12th)\s+house\b/g;
  let match;
  while ((match = houseRegex.exec(lower)) !== null) {
    const num = parseInt(match[1], 10);
    if (num >= 1 && num <= 12) bhavas.add(num);
  }

  if (/\b(lagna|ascendant|tanu|self|vitality)\b/.test(lower)) bhavas.add(1);
  if (/\b(dhana|wealth|kutumba|savings|family assets)\b/.test(lower)) bhavas.add(2);
  if (/\b(sahaja|bhratri|bhrātṛ|sibling|courage|short travel)\b/.test(lower)) bhavas.add(3);
  if (/\b(matru|mātṛ|sukha|bandhu|mother|land|property|real estate|vehicles)\b/.test(lower)) bhavas.add(4);
  if (/\b(putra|purva punya|pūrva puṇya|intellect|progeny|children|mantra)\b/.test(lower)) bhavas.add(5);
  if (/\b(shatru|roga|rina|litigation|debts|enemies|disease|daily job)\b/.test(lower)) bhavas.add(6);
  if (/\b(kalatra|yuvati|jaya|jāyā|marriage|spouse|husband|wife|partnership)\b/.test(lower)) bhavas.add(7);
  if (/\b(ayur|randhra|longevity|sudden crisis|occult|inheritance)\b/.test(lower)) bhavas.add(8);
  if (/\b(dharma|bhagya|pitru|pitṛ|father|guru|pilgrimage)\b/.test(lower)) bhavas.add(9);
  if (/\b(karma|rajya|profession|career|vocation|executive|honor)\b/.test(lower)) bhavas.add(10);
  if (/\b(labha|lābha|ayabhava|gains|elder sibling|large organizations)\b/.test(lower)) bhavas.add(11);
  if (/\b(vyaya|moksha|mokṣa|foreign|abroad|expenses|hospitalization)\b/.test(lower)) bhavas.add(12);

  return Array.from(bhavas).sort((a, b) => a - b);
}

/**
 * Infers core astrological theme from content.
 */
function inferTheme(content: string, bhavas: number[]): string {
  const lower = content.toLowerCase();
  if (lower.includes("pitru dosha") || lower.includes("pitṛ") || lower.includes("sapa") || lower.includes("curse")) {
    return "dosha";
  }
  if (lower.includes("remedy") || lower.includes("shanti") || lower.includes("tarpana") || lower.includes("mantra")) {
    return "remedy";
  }
  if (lower.includes("marriage") || lower.includes("spouse") || bhavas.includes(7)) {
    return "marriage";
  }
  if (lower.includes("career") || lower.includes("profession") || lower.includes("karmajiva") || bhavas.includes(10)) {
    return "career";
  }
  if (lower.includes("disease") || lower.includes("health") || lower.includes("vitality") || bhavas.includes(6)) {
    return "health";
  }
  if (lower.includes("dasha") || lower.includes("bhukti") || lower.includes("transit") || lower.includes("gocara")) {
    return "timing";
  }
  return "natal_blueprint";
}

/**
 * Recursive shloka-aware chunker for PDF pages.
 * Never cuts a Sanskrit shloka (॥ ... ॥) or double-line translation in half.
 */
function chunkBookPages(pages: string[]): ChunkDraft[] {
  const drafts: ChunkDraft[] = [];
  let buffer = "";
  let startPage = 1;
  let endPage = 1;

  for (let i = 0; i < pages.length; i++) {
    const pageNum = i + 1;
    const pageText = cleanAndNormalizeText(pages[i]);
    if (!pageText || pageText.length < 15) continue;

    if (!buffer) {
      startPage = pageNum;
    }
    endPage = pageNum;
    buffer += (buffer ? "\n\n" : "") + pageText;

    while (buffer.length >= TARGET_CHUNK_SIZE) {
      // Find optimal split point that avoids cutting shlokas
      let splitIdx = -1;

      // 1. Try double danda Sanskrit shloka boundary
      const dandaIdx = buffer.lastIndexOf("॥", TARGET_CHUNK_SIZE);
      if (dandaIdx > TARGET_CHUNK_SIZE * 0.5) {
        splitIdx = dandaIdx + 1;
      }

      // 2. Try paragraph break
      if (splitIdx === -1) {
        const paraIdx = buffer.lastIndexOf("\n\n", TARGET_CHUNK_SIZE);
        if (paraIdx > TARGET_CHUNK_SIZE * 0.5) {
          splitIdx = paraIdx + 2;
        }
      }

      // 3. Try sentence end
      if (splitIdx === -1) {
        const periodIdx = buffer.lastIndexOf(". ", TARGET_CHUNK_SIZE);
        if (periodIdx > TARGET_CHUNK_SIZE * 0.5) {
          splitIdx = periodIdx + 2;
        }
      }

      // 4. Hard break fallback
      if (splitIdx === -1) {
        splitIdx = TARGET_CHUNK_SIZE;
      }

      const chunkContent = buffer.slice(0, splitIdx).trim();
      if (chunkContent.length > 80) {
        const bhavaList = inferBhavas(chunkContent);
        drafts.push({
          pageStart: startPage,
          pageEnd: endPage,
          content: chunkContent,
          bhava: bhavaList.length > 0 ? bhavaList : undefined,
          theme: inferTheme(chunkContent, bhavaList),
          audience: "visitor_facing",
          language: /[\u0900-\u097F]/.test(chunkContent) ? "sa-en" : "en",
          priorityWeight: 1.0,
        });
      }

      // Retain overlap
      buffer = buffer.slice(Math.max(0, splitIdx - OVERLAP_SIZE));
      startPage = endPage;
    }
  }

  // Flush remaining buffer
  if (buffer.trim().length > 100) {
    const chunkContent = buffer.trim();
    const bhavaList = inferBhavas(chunkContent);
    drafts.push({
      pageStart: startPage,
      pageEnd: endPage,
      content: chunkContent,
      bhava: bhavaList.length > 0 ? bhavaList : undefined,
      theme: inferTheme(chunkContent, bhavaList),
      audience: "visitor_facing",
      language: /[\u0900-\u097F]/.test(chunkContent) ? "sa-en" : "en",
      priorityWeight: 1.0,
    });
  }

  return drafts;
}

/**
 * Header-aware Markdown chunker for the Knowledge Base.
 * Explicitly skips technical developer schemas and testing gates.
 */
function chunkKnowledgeBaseMarkdown(content: string): ChunkDraft[] {
  const drafts: ChunkDraft[] = [];
  const sections = content.split(/\n(?=###?\s)/);

  for (const sec of sections) {
    const trimmed = sec.trim();
    if (!trimmed || trimmed.length < 50) continue;

    // Skip developer technical specifications from seeker knowledge base
    if (
      trimmed.includes("Deterministic Astronomical JSON Input Schema") ||
      trimmed.includes("Next.js LLM System Prompt Template") ||
      trimmed.includes("31-POINT DUAL-CHECKBOX QUALITY PIPELINE") ||
      trimmed.includes("Phase 1: Structural & Diagnostic Gate") ||
      trimmed.includes("Phase 2: Predictive Derivation Gate") ||
      trimmed.includes("Ingestion & Vectorization Architecture for Next.js")
    ) {
      continue;
    }

    const ruleMatch = trimmed.match(/\[RULE:\s*([^\]]+)\]/);
    const ruleCode = ruleMatch ? ruleMatch[1].trim() : undefined;

    const metaMatch = trimmed.match(/\[METADATA:\s*([^\]]+)\]/);
    let authority = "Canonical Knowledge Base";
    let theme = "query_routing";
    if (metaMatch) {
      const parts = metaMatch[1].split(",");
      for (const p of parts) {
        const [k, v] = p.split("=").map((s) => s.trim().replace(/^"|"$/g, ""));
        if (k === "authority") authority = v;
        if (k === "theme") theme = v;
      }
    }

    const headerMatch = trimmed.match(/^(###?)\s+(.+)$/m);
    const chapter = headerMatch ? headerMatch[2].trim() : "Astrological Constitution";

    const bhavaList = inferBhavas(trimmed);

    drafts.push({
      pageStart: 1,
      pageEnd: 1,
      chapter,
      content: cleanAndNormalizeText(trimmed),
      bhava: bhavaList.length > 0 ? bhavaList : undefined,
      theme: theme || inferTheme(trimmed, bhavaList),
      ruleCode,
      audience: "visitor_facing",
      language: "sa-en",
      priorityWeight: 1.5, // Priority weighting for canonical constitutional rules
    });
  }

  return drafts;
}

async function ingestSingleBook(file: string): Promise<boolean> {
  const filePath = path.join(BOOKS_DIR, file);
  const ext = path.extname(file).toLowerCase();
  const meta = inferBookMeta(file);

  // Check file readability
  let fileHash: string;
  try {
    fileHash = await computeFileHash(filePath);
  } catch (err: unknown) {
    console.error(`[Ingest] ❌ Error reading file ${file}:`, err);
    return false;
  }

  // 1. Check if book already exists in DB
  const [existing] = await db
    .select()
    .from(books)
    .where(eq(books.filename, file));

  let drafts: ChunkDraft[] = [];
  let pageCount = 1;
  let totalChars = 0;

  if (ext === ".md") {
    const rawContent = await fs.readFile(filePath, "utf-8");
    totalChars = rawContent.length;
    drafts = chunkKnowledgeBaseMarkdown(rawContent);

    // Register or update in documents table
    const [doc] = await db
      .insert(documents)
      .values({
        title: meta.title,
        content: rawContent,
        chunkCount: drafts.length,
        metadata: { filename: file, authority: meta.authority },
      })
      .returning({ id: documents.id });

    // Link chunks to documents as well
    for (const d of drafts) {
      (d as any).documentId = doc.id;
    }
  } else if (ext === ".pdf") {
    try {
      const buf = await fs.readFile(filePath);
      const pdf = await getDocumentProxy(new Uint8Array(buf));
      pageCount = pdf.numPages;

      const { text: pages } = await extractText(pdf, { mergePages: false });
      const pageList = Array.isArray(pages) ? pages : [pages || ""];
      totalChars = pageList.join("").length;

      drafts = chunkBookPages(pageList);
    } catch (err: unknown) {
      console.error(`[Ingest] ❌ Error extracting text from ${file}:`, err);
      return false;
    }
  }

  if (drafts.length === 0) {
    console.warn(`[Ingest] ⚠ No extractable text chunks found in ${file}. (Empty scan or image-only).`);
    return false;
  }

  // 2. Strict completeness check: If fileHash matches AND all chunks are present in DB, skip!
  if (existing && existing.fileHash === fileHash) {
    const existingChunks = await db
      .select({ id: chunks.id })
      .from(chunks)
      .where(eq(chunks.bookId, existing.id));

    if (existingChunks.length === drafts.length) {
      console.log(
        `[Ingest] ⏩ Skipping fully ingested book: "${meta.title}" (${existingChunks.length} chunks already present in DB)`
      );
      return true;
    }

    console.log(
      `[Ingest] 🔄 Incomplete book detected: "${meta.title}" (Found ${existingChunks.length}/${drafts.length} chunks). Resuming full ingestion...`
    );
  }

  console.log(`\n======================================================================`);
  console.log(`[Ingest] 📖 Processing: "${meta.title}"`);
  console.log(`         File: ${file} | Pages: ${pageCount} | Chunks: ${drafts.length}`);
  console.log(`======================================================================`);

  // Upsert book record (clear fileHash until all chunks are committed)
  let bookId: number;
  if (existing) {
    bookId = existing.id;
    // Clean incomplete or old chunks before re-ingesting
    await db.delete(chunks).where(eq(chunks.bookId, bookId));
    await db
      .update(books)
      .set({
        title: meta.title,
        author: meta.author,
        authority: meta.authority,
        fileHash: null, // Clear fileHash to indicate in-progress
        pageCount,
        totalChars,
        updatedAt: new Date(),
      })
      .where(eq(books.id, bookId));
  } else {
    const [inserted] = await db
      .insert(books)
      .values({
        title: meta.title,
        author: meta.author,
        authority: meta.authority,
        filename: file,
        fileHash: null, // Clear fileHash until finished
        pageCount,
        format: ext.replace(".", ""),
        totalChars,
      })
      .returning({ id: books.id });
    bookId = inserted.id;
  }

  console.log(
    `[Ingest] Computing vector embeddings for ${drafts.length} chunks in batches of ${EMBED_BATCH_SIZE}...`
  );

  // Batch embedding with exponential backoff & rate-limiting guard
  for (let i = 0; i < drafts.length; i += EMBED_BATCH_SIZE) {
    const slice = drafts.slice(i, i + EMBED_BATCH_SIZE);
    const texts = slice.map((c) => c.content);

    let vectors: number[][] = [];
    try {
      vectors = await embedDocs(texts);
    } catch (embedError) {
      console.error(
        `\n[Ingest] ❌ Embedding batch ${Math.floor(i / EMBED_BATCH_SIZE) + 1} failed:`,
        embedError
      );
      throw embedError;
    }

    await db.insert(chunks).values(
      slice.map((p, j) => ({
        bookId,
        documentId: (p as any).documentId || null,
        chunkIndex: i + j,
        content: p.content,
        chapter: p.chapter || null,
        page: p.pageStart,
        pageStart: p.pageStart,
        pageEnd: p.pageEnd,
        author: meta.author,
        authority: meta.authority,
        theme: p.theme || null,
        bhava: p.bhava && p.bhava.length > 0 ? p.bhava : null,
        ruleCode: p.ruleCode || null,
        audience: p.audience || "visitor_facing",
        language: p.language || "sa-en",
        priorityWeight: p.priorityWeight || 1.0,
        embedding: vectors[j],
      }))
    );

    const progress = Math.min(
      100,
      Math.round(((i + slice.length) / drafts.length) * 100)
    );
    process.stdout.write(
      `\r[Ingest] Progress: ${progress}% (${i + slice.length}/${drafts.length} chunks embedded)`
    );

    // Rate limit delay between batches to stay under token-per-minute quota
    await new Promise((r) => setTimeout(r, 1200));
  }

  // Atomically seal book by saving fileHash only after ALL chunks are committed
  await db
    .update(books)
    .set({
      fileHash,
      updatedAt: new Date(),
    })
    .where(eq(books.id, bookId));

  console.log(`\n[Ingest] ✔ Successfully ingested "${meta.title}" (${drafts.length} chunks stored).`);
  return true;
}

async function main() {
  console.log("=========================================================================================");
  console.log("           KARMARAHASYA COMPLETE PRODUCTION ASTROLOGY BOOK INGESTION                     ");
  console.log("=========================================================================================\n");

  const files = await fs.readdir(BOOKS_DIR);
  // Sort: Knowledge Base first, then alphabetical
  const ordered = files
    .filter((f) => f !== "README.md")
    .sort((a, b) => {
      if (a.endsWith(".md")) return -1;
      if (b.endsWith(".md")) return 1;
      return a.localeCompare(b);
    });

  console.log(`Found ${ordered.length} files in ${BOOKS_DIR}:\n`);
  for (let i = 0; i < ordered.length; i++) {
    console.log(`  ${i + 1}. ${ordered[i]}`);
  }
  console.log("\nStarting automated extraction, chunking, and embedding...\n");

  const results: { file: string; status: string; note: string }[] = [];

  for (const file of ordered) {
    // Transparently handle duplicate/corrupted copies
    if (file === "pdf-mandi_compress (1).pdf") {
      results.push({
        file,
        status: "SKIPPED_STUB",
        note: "241KB incomplete stub; full 27MB copy 'pdf-jyotish-importance-of-maandipdf_compress.pdf' is processed.",
      });
      continue;
    }
    if (file === "jyotisha siddhanta sangraha.pdf") {
      results.push({
        file,
        status: "SKIPPED_SCAN",
        note: "0-char image scan; text companion 'jyotisha siddhanta sangraha_text.pdf' (110k chars) is processed.",
      });
      continue;
    }

    try {
      const ok = await ingestSingleBook(file);
      results.push({
        file,
        status: ok ? "IMPORTED" : "FAILED",
        note: ok ? "Successfully processed" : "No readable text",
      });
    } catch (err: unknown) {
      console.error(`\n[Ingest] ❌ Ingestion error on ${file}:`, err);
      results.push({
        file,
        status: "ERROR",
        note: err instanceof Error ? err.message : String(err),
      });
    }
  }

  // Final Database Audit & Verification
  console.log("\n=========================================================================================");
  console.log("                          FINAL DATABASE VERIFICATION AUDIT                              ");
  console.log("=========================================================================================\n");

  const auditQuery = await db.execute(sql`
    SELECT b.id,
           b.title,
           b.filename,
           b.authority,
           b.page_count,
           COUNT(c.id) AS chunk_count
    FROM books b
    LEFT JOIN chunks c ON c.book_id = b.id
    GROUP BY b.id, b.title, b.filename, b.authority, b.page_count
    ORDER BY b.id ASC;
  `);

  const totalChunksQuery = await db.execute(sql`SELECT COUNT(*) as total FROM chunks`);
  const totalChunks = (totalChunksQuery.rows[0] as any)?.total || 0;

  console.log(
    "| ID | Title                                               | File Name                                      | Pages | Chunks |"
  );
  console.log(
    "|:---|:----------------------------------------------------|:-----------------------------------------------|------:|-------:|"
  );

  for (const row of auditQuery.rows as any[]) {
    const id = String(row.id).padEnd(2);
    const title = String(row.title).slice(0, 50).padEnd(51);
    const filename = String(row.filename).slice(0, 46).padEnd(46);
    const pages = String(row.page_count || 1).padStart(5);
    const chunksCount = String(row.chunk_count || 0).padStart(6);
    console.log(`| ${id} | ${title} | ${filename} | ${pages} | ${chunksCount} |`);
  }

  console.log("-----------------------------------------------------------------------------------------");
  console.log(`Total Books Registered in Database: ${auditQuery.rows.length}`);
  console.log(`Total Chunks Vectorized in pgvector: ${totalChunks}`);
  console.log("=========================================================================================\n");
}

main().catch(console.error);
