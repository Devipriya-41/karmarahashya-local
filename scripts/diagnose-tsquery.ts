import * as dotenv from "dotenv";
dotenv.config({ path: ".env" });
import { db } from "../src/db";
import { sql } from "drizzle-orm";
import { retrieveContext } from "../src/lib/rag/retrieve";

async function diagnose() {
  const testQueries = [
    { id: 1, q: "What are the characteristics of the 12 Rashis and their elemental nature in Vedic astrology?" },
    { id: 2, q: "What is the role of Nakshatra dispositor (sub-stratum lord) in judging planetary fruit?" },
    { id: 5, q: "What planetary placements in the 10th house determine executive profession and Karmajīva according to Brihat Jataka and BPHS?" },
    { id: 9, q: "What are the seven dignities (Avasthās) of planets from Ucca to Nīca in Vedic astrology?" },
    { id: 18, q: "How is transit (Gochara) of Saturn (Shani) evaluated from the natal Moon sign (Rasi)?" },
    { id: 21, q: "How is Māndi (Gulika) calculated using the 30-Ghatika day/night division and what is its effect in the 1st and 9th houses?" },
  ];

  for (const t of testQueries) {
    const hits = await retrieveContext(t.q, { topK: 3 });
    console.log(`\n============================================================`);
    console.log(`[Q${t.id}] ${t.q}`);
    for (const h of hits) {
      console.log(`  - [Score: ${h.score}] Book: "${h.bookTitle}" | Chapter: "${h.chapter}" (Page ${h.page})`);
      console.log(`    Snippet: ${h.content.slice(0, 80).replace(/\n/g, ' ')}...`);
    }
  }
}

diagnose().then(() => process.exit(0)).catch(console.error);
