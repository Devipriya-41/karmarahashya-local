import "dotenv/config";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env" });

import fs from "node:fs/promises";
import path from "node:path";
import { extractText, getDocumentProxy } from "unpdf";
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { books, chunks } from "../src/db/schema";
import { embedDocs } from "../src/lib/embed";

const BOOKS_DIR = "./books";
const CHUNK_SIZE = 2500; // chars (~600 tokens)
const OVERLAP = 300;

type Piece = {
  page: number;
  content: string;
  bhava?: number[];
};

/**
 * Normalizes Sanskrit IAST diacritics and cleans text artifacts from PDF extraction.
 * Preserves authentic characters: ṛ, ṣ, ṇ, ś, ṃ, ḥ, ṅ, ñ, ṭ, ḍ.
 */
function normalizeSanskritText(text: string): string {
  if (!text) return "";

  let cleaned = text.normalize("NFC");

  // Fix broken combining diacritics common in PDF font encodings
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

  // Unbreak hyphenated words across line ends
  cleaned = cleaned.replace(/(\p{L}+)-\s*\n\s*(\p{L}+)/gu, "$1$2");

  // Collapse multiple whitespaces
  cleaned = cleaned.replace(/\s+/g, " ").trim();

  return cleaned;
}

/**
 * Infers canonical classical authority from book filename.
 */
function inferAuthority(filename: string): string {
  const upper = filename.toUpperCase();
  if (upper.includes("BPHS") || upper.includes("PARASHARA") || upper.includes("PARASARA")) {
    return "Brihat Parashara Hora Shastra";
  }
  if (upper.includes("BRIHAT") && upper.includes("JATAKA")) {
    return "Brihat Jataka";
  }
  if (upper.includes("PHALADEEPIKA") || upper.includes("PHALADIPIKA")) {
    return "Phaladeepika";
  }
  if (upper.includes("SARAVALI")) {
    return "Saravali";
  }
  if (upper.includes("JATAKA") && upper.includes("PARIJATA")) {
    return "Jataka Parijata";
  }
  if (upper.includes("UTTARA") || upper.includes("KALAMRITA")) {
    return "Uttara Kalamrita";
  }
  return "Classical Jyotisha Text";
}

/**
 * Detects mentioned astrological houses/bhavas for optional metadata routing.
 */
function inferBhavas(content: string): number[] {
  const bhavas: Set<number> = new Set();
  const lower = content.toLowerCase();
  const matches = lower.match(/\b(1st|2nd|3rd|4th|5th|6th|7th|8th|9th|10th|11th|12th)\s+house\b/g);
  if (matches) {
    for (const m of matches) {
      const num = parseInt(m, 10);
      if (num >= 1 && num <= 12) bhavas.add(num);
    }
  }
  if (/\b(lagna|ascendant|tanu\s+bhava)\b/.test(lower)) bhavas.add(1);
  if (/\b(dhana\s+bhava|wealth|kutumba)\b/.test(lower)) bhavas.add(2);
  if (/\b(sahaja|bhratri|third\s+house)\b/.test(lower)) bhavas.add(3);
  if (/\b(matru|sukha|bandhu|fourth\s+house)\b/.test(lower)) bhavas.add(4);
  if (/\b(putra|purva\s+punya|fifth\s+house)\b/.test(lower)) bhavas.add(5);
  if (/\b(shatru|roga|rina|sixth\s+house)\b/.test(lower)) bhavas.add(6);
  if (/\b(kalatra|yuvati|marriage|spouse|seventh\s+house)\b/.test(lower)) bhavas.add(7);
  if (/\b(ayur|randhra|longevity|eighth\s+house)\b/.test(lower)) bhavas.add(8);
  if (/\b(dharma|bhagya|pitru|father|ninth\s+house)\b/.test(lower)) bhavas.add(9);
  if (/\b(karma|rajya|profession|tenth\s+house)\b/.test(lower)) bhavas.add(10);
  if (/\b(labha|ayabhava|gains|eleventh\s+house)\b/.test(lower)) bhavas.add(11);
  if (/\b(vyaya|moksha|expenditure|twelfth\s+house)\b/.test(lower)) bhavas.add(12);

  return Array.from(bhavas);
}

function chunkPages(pages: string[]): Piece[] {
  const out: Piece[] = [];
  let buf = "";
  let startPage = 1;

  pages.forEach((raw, i) => {
    const page = i + 1;
    const text = normalizeSanskritText(raw);
    if (!text) return;
    if (!buf) startPage = page;
    buf += (buf ? " " : "") + text;

    while (buf.length >= CHUNK_SIZE) {
      // cut at sentence end if possible
      let cut = buf.lastIndexOf(". ", CHUNK_SIZE);
      if (cut < CHUNK_SIZE * 0.6) cut = CHUNK_SIZE;
      const chunkText = buf.slice(0, cut + 1).trim();
      out.push({
        page: startPage,
        content: chunkText,
        bhava: inferBhavas(chunkText),
      });
      buf = buf.slice(Math.max(0, cut + 1 - OVERLAP));
      startPage = page;
    }
  });

  if (buf.trim().length > 200) {
    const chunkText = buf.trim();
    out.push({
      page: startPage,
      content: chunkText,
      bhava: inferBhavas(chunkText),
    });
  }

  return out;
}

async function ingestBook(file: string) {
  const [existing] = await db.select().from(books).where(eq(books.filename, file));
  if (existing) {
    console.log(`[Ingest] Skipping already ingested: ${file}`);
    return;
  }

  const filePath = path.join(BOOKS_DIR, file);
  const buf = await fs.readFile(filePath);
  const pdf = await getDocumentProxy(new Uint8Array(buf));
  const { text: pages } = await extractText(pdf, { mergePages: false });

  const totalChars = pages.join("").length;
  const avgChars = pages.length > 0 ? Math.round(totalChars / pages.length) : 0;
  if (totalChars < pages.length * 200) {
    console.warn(
      `⚠ ${file}: text kammi (${avgChars} chars/page) — scanned PDF irukkalam, OCR venum (ocrmypdf / Google Document AI run pannanum)`
    );
  }

  const pieces = chunkPages(pages);
  const authority = inferAuthority(file);

  const [book] = await db
    .insert(books)
    .values({
      title: file.replace(/\.pdf$/i, "").replace(/[_-]+/g, " "),
      authority,
      filename: file,
      pageCount: pages.length,
    })
    .returning();

  console.log(`[Ingest] Ingesting "${book.title}" (Authority: ${authority}, ${pieces.length} chunks)...`);

  const BATCH = 50;
  for (let i = 0; i < pieces.length; i += BATCH) {
    const slice = pieces.slice(i, i + BATCH);
    const vecs = await embedDocs(slice.map((p) => p.content));

    await db.insert(chunks).values(
      slice.map((p, j) => ({
        bookId: book.id,
        page: p.page,
        chunkIndex: i + j,
        content: p.content,
        bhava: p.bhava && p.bhava.length > 0 ? p.bhava : null,
        embedding: vecs[j],
      }))
    );
    console.log(`  ${file}: ${Math.min(i + BATCH, pieces.length)}/${pieces.length} chunks embedded & stored`);
  }

  console.log(`✔ Finished: ${file}`);
}

async function main() {
  await fs.mkdir(BOOKS_DIR, { recursive: true });

  const dirEntries = await fs.readdir(BOOKS_DIR);
  const files = dirEntries.filter((f) => f.toLowerCase().endsWith(".pdf"));

  if (files.length === 0) {
    console.log(
      `[Ingest] No PDF files found in "${BOOKS_DIR}". Place classical Jyotisha PDFs in ./books/ to ingest.`
    );
    process.exit(0);
  }

  console.log(`[Ingest] Found ${files.length} PDF books to process.`);
  for (const f of files) {
    try {
      await ingestBook(f);
    } catch (err) {
      console.error(`[Ingest Error] Failed to process ${f}:`, err);
    }
  }

  console.log("[Ingest] Ingestion run completed successfully.");
  process.exit(0);
}

main().catch((err) => {
  console.error("[Ingest Fatal Error]:", err);
  process.exit(1);
});
