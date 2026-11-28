import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import { extractText, getDocumentProxy } from "unpdf";

const BOOKS_DIR = path.resolve(process.cwd(), "public/books");

interface InspectionResult {
  file: string;
  format: string;
  pages: number;
  totalChars: number;
  avgCharsPerPage: number;
  lowCharPagePercent: number;
  hasDevanagari: boolean;
  hasIAST: boolean;
  status: "READY" | "SCANNED_WARN" | "CORRUPTED" | "EMPTY_SCAN";
  notes: string;
}

const DEVANAGARI_REGEX = /[\u0900-\u097F]/;
const IAST_REGEX = /[ṛṣṇśṃḥṅñṭḍṚṢṆŚṂḤṄÑṬḌāīū]/;

async function inspectFile(file: string): Promise<InspectionResult | null> {
  const filePath = path.join(BOOKS_DIR, file);
  const ext = path.extname(file).toLowerCase();

  if (ext === ".md") {
    const content = await fs.readFile(filePath, "utf-8");
    return {
      file,
      format: "Markdown",
      pages: 1,
      totalChars: content.length,
      avgCharsPerPage: content.length,
      lowCharPagePercent: 0,
      hasDevanagari: DEVANAGARI_REGEX.test(content),
      hasIAST: IAST_REGEX.test(content),
      status: "READY",
      notes: "Canonical Master Knowledge Base",
    };
  }

  if (ext !== ".pdf") {
    return null;
  }

  try {
    const buf = await fs.readFile(filePath);
    const pdf = await getDocumentProxy(new Uint8Array(buf));
    const pageCount = pdf.numPages;

    const { text: pages } = await extractText(pdf, { mergePages: false });
    const pageList = Array.isArray(pages) ? pages : [pages || ""];

    let lowCharPages = 0;
    let totalChars = 0;
    let hasDevanagari = false;
    let hasIAST = false;

    for (const pageText of pageList) {
      const clean = (pageText || "").trim();
      totalChars += clean.length;
      if (clean.length < 50) {
        lowCharPages++;
      }
      if (!hasDevanagari && DEVANAGARI_REGEX.test(clean)) hasDevanagari = true;
      if (!hasIAST && IAST_REGEX.test(clean)) hasIAST = true;
    }

    const avgChars = pageCount > 0 ? Math.round(totalChars / pageCount) : 0;
    const lowPercent =
      pageCount > 0 ? Math.round((lowCharPages / pageCount) * 100) : 0;

    let status: InspectionResult["status"] = "READY";
    let notes = "Verified high-quality text layer";

    if (totalChars === 0) {
      status = "EMPTY_SCAN";
      notes = "Image-only scan (0 text chars). OCR needed or use text companion";
    } else if (lowPercent > 80 || avgChars < 120) {
      status = "SCANNED_WARN";
      notes = `High image ratio (${avgChars} avg chars/page, ${lowPercent}% low-text pages)`;
    }

    return {
      file,
      format: "PDF",
      pages: pageCount,
      totalChars,
      avgCharsPerPage: avgChars,
      lowCharPagePercent: lowPercent,
      hasDevanagari,
      hasIAST,
      status,
      notes,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      file,
      format: "PDF",
      pages: 0,
      totalChars: 0,
      avgCharsPerPage: 0,
      lowCharPagePercent: 100,
      hasDevanagari: false,
      hasIAST: false,
      status: "CORRUPTED",
      notes: `Corrupted file structure: ${message}`,
    };
  }
}

async function main() {
  console.log("=========================================================================================");
  console.log("          KARMARAHASYA CLASSICAL ASTROLOGY BOOK CORPUS PREFLIGHT INSPECTION              ");
  console.log("=========================================================================================\n");
  console.log(`Directory: ${BOOKS_DIR}\n`);

  const files = await fs.readdir(BOOKS_DIR);
  const results: InspectionResult[] = [];

  for (const file of files) {
    if (file === "README.md") continue;
    const res = await inspectFile(file);
    if (res) results.push(res);
  }

  // Print Summary Table
  console.log(
    "| Status       | Pages | Total Chars | Avg/Page | <50ch % | Deva | IAST | File Name"
  );
  console.log(
    "|:-------------|------:|------------:|---------:|--------:|:----:|:----:|:-------------------------------------------"
  );

  for (const r of results) {
    const statusIcon =
      r.status === "READY"
        ? "✔ READY    "
        : r.status === "SCANNED_WARN"
        ? "⚠ SCAN_WARN"
        : r.status === "EMPTY_SCAN"
        ? "✖ NO_TEXT  "
        : "❌ CORRUPT  ";

    console.log(
      `| ${statusIcon} | ${String(r.pages).padStart(5)} | ${String(
        r.totalChars
      ).padStart(11)} | ${String(r.avgCharsPerPage).padStart(8)} | ${String(
        r.lowCharPagePercent + "%"
      ).padStart(7)} | ${r.hasDevanagari ? "Yes " : "No  "} | ${
        r.hasIAST ? "Yes " : "No  "
      } | ${r.file}`
    );
  }

  console.log("\n-----------------------------------------------------------------------------------------");
  console.log("ANALYSIS & RECOMMENDATIONS:");
  for (const r of results) {
    if (r.status !== "READY") {
      console.log(`- ${r.file}: [${r.status}] ${r.notes}`);
    }
  }
  console.log("-----------------------------------------------------------------------------------------\n");
}

main().catch(console.error);
