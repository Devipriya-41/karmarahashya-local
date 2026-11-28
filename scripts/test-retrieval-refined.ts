import * as dotenv from "dotenv";
dotenv.config({ path: ".env" });
import { db } from "../src/db";
import { sql } from "drizzle-orm";

const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
  "in", "on", "at", "by", "for", "of", "to", "with", "and", "or", "as",
  "it", "its", "from", "that", "this", "these", "those", "what", "which",
  "how", "who", "whom", "whose", "why", "where", "when", "does", "do",
  "did", "have", "has", "had", "can", "could", "will", "would", "shall",
  "should", "may", "might", "must", "their", "there", "they", "them",
  "my", "your", "his", "her", "our", "me", "you", "him", "us", "tell",
  "explain", "give", "please", "some", "such", "between", "about",
  "into", "through", "versus", "vs", "regarding", "show", "help"
]);

function buildTsQueryRefined(query: string): string {
  const normalized = query.toLowerCase().normalize("NFC");

  const terms = normalized
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w))
    .slice(0, 15);

  if (terms.length === 0) return "astrology";

  const expandedTerms: string[] = [];
  const qLower = normalized;

  for (const t of terms) {
    expandedTerms.push(t);
  }

  // Domain expansions
  if (qLower.includes("rashi") || qLower.includes("rasi") || qLower.includes("zodiac") || qLower.includes("sign")) {
    expandedTerms.push("rasi", "rāśi", "zodiac", "mesha", "vrisha", "mithuna", "karka", "simha", "kanya", "tula", "vrischika", "dhanu", "makara", "kumbha", "meena", "aries", "राशि", "राशयो", "मेष");
  }
  if (qLower.includes("nakshatra") || qLower.includes("star") || qLower.includes("dispositor") || qLower.includes("substratum") || qLower.includes("sub-stratum")) {
    expandedTerms.push("nakshatra", "nakṣatra", "dispositor", "substratum", "sub-stratum", "padam", "pada", "star", "नक्षत्र");
  }
  if (qLower.includes("marriage") || qLower.includes("upapada") || qLower.includes("spouse") || qLower.includes("wife") || qLower.includes("husband")) {
    expandedTerms.push("upapada", "kalatra", "marriage", "spouse", "sustenance", "viyoga", "7th", "विवाह", "कलत्र");
  }
  if (qLower.includes("porutham") || qLower.includes("compatibility") || qLower.includes("matching")) {
    expandedTerms.push("porutham", "kuta", "compatibility", "matching", "rajju", "vedha", "papasamya", "aswini", "magha");
  }
  if (qLower.includes("career") || qLower.includes("profession") || qLower.includes("job") || qLower.includes("10th") || qLower.includes("karma") || qLower.includes("executive") || qLower.includes("government")) {
    expandedTerms.push("karma", "career", "vocation", "profession", "karmajīva", "karmajeeva", "executive", "administration", "10th", "kendra", "कर्म", "दशम", "आजीव");
  }
  if (qLower.includes("wealth") || qLower.includes("finance") || qLower.includes("money") || qLower.includes("dhana") || qLower.includes("labha")) {
    expandedTerms.push("dhana", "lābha", "wealth", "financial", "prosperity", "2nd", "11th", "kendra-trikona", "धन", "लाभ");
  }
  if (qLower.includes("dignit") || qLower.includes("avastha") || qLower.includes("ucca") || qLower.includes("exalted") || qLower.includes("debilitat") || qLower.includes("neecha") || qLower.includes("neechabhanga")) {
    expandedTerms.push("avasthā", "avastha", "dignity", "ucca", "exalted", "nīca", "neecha", "debilitated", "neechabhanga", "mūlatrikoṇa", "sva-kṣetra", "उच्च", "नीच", "नीचभंग");
  }
  if (qLower.includes("bhava") || qLower.includes("house") || qLower.includes("drishti") || qLower.includes("trika") || qLower.includes("6th") || qLower.includes("8th")) {
    expandedTerms.push("bhāva", "house", "svāmi-dṛṣṭi", "dṛṣṭi", "trika", "6th", "8th", "12th", "roga", "randhra", "भाव", "त्रिक");
  }
  if (qLower.includes("dasha") || qLower.includes("bhukti") || qLower.includes("vimshottari") || qLower.includes("antardasha") || qLower.includes("mahadasha")) {
    expandedTerms.push("dasha", "daśā", "bhukti", "antardasha", "vimshottari", "lagneśa", "दशा", "भुक्ति");
  }
  if (qLower.includes("rahu") || qLower.includes("ketu") || qLower.includes("node") || qLower.includes("chhaya")) {
    expandedTerms.push("rahu", "ketu", "chhaya", "eclipse", "sarpa", "sovereign", "राहु", "केतु");
  }
  if (qLower.includes("transit") || qLower.includes("gochara") || qLower.includes("sade sati") || qLower.includes("shani")) {
    expandedTerms.push("transit", "gochara", "gocara", "sade", "sati", "shani", "saturn", "moon", "गोचर", "शनि");
  }
  if (qLower.includes("mandi") || qLower.includes("maandi") || qLower.includes("gulika")) {
    expandedTerms.push("māndi", "maandi", "gulika", "30-ghatika", "ghatika", "upagraha", "मान्दि", "गुलिक");
  }
  if (qLower.includes("sevvai") || qLower.includes("manglik") || qLower.includes("kuja") || qLower.includes("papasamya")) {
    expandedTerms.push("manglik", "sevvai", "kuja", "bhauma", "mars", "pāpasāmya");
  }

  const unique = Array.from(new Set(expandedTerms));
  return unique.join(" | ");
}

async function testRetrieval() {
  const testQueries = [
    { id: 1, q: "What are the characteristics of the 12 Rashis and their elemental nature in Vedic astrology?" },
    { id: 2, q: "What is the role of Nakshatra dispositor (sub-stratum lord) in judging planetary fruit?" },
    { id: 5, q: "What planetary placements in the 10th house determine executive profession and Karmajīva according to Brihat Jataka and BPHS?" },
    { id: 9, q: "What are the seven dignities (Avasthās) of planets from Ucca to Nīca in Vedic astrology?" },
    { id: 18, q: "How is transit (Gochara) of Saturn (Shani) evaluated from the natal Moon sign (Rasi)?" },
    { id: 21, q: "How is Māndi (Gulika) calculated using the 30-Ghatika day/night division and what is its effect in the 1st and 9th houses?" },
  ];

  for (const t of testQueries) {
    const tsq = buildTsQueryRefined(t.q);
    const isMandiQuery = t.q.toLowerCase().includes("mandi") || t.q.toLowerCase().includes("maandi") || t.q.toLowerCase().includes("gulika");
    
    // Maandi penalty when not asked about Maandi
    const r = await db.execute(sql`
      SELECT c.id, b.title, c.chapter, c.page,
             (
               ts_rank_cd(c.tsv, to_tsquery('simple', ${tsq})) *
               COALESCE(c.priority_weight, 1.0) *
               (CASE WHEN b.id = 9 AND NOT ${isMandiQuery} THEN 0.2 ELSE 1.0 END)
             ) AS score,
             substr(c.content, 1, 80) AS snippet
      FROM chunks c
      JOIN books b ON b.id = c.book_id
      WHERE c.tsv @@ to_tsquery('simple', ${tsq})
        AND COALESCE(c.theme, '') NOT IN ('rag_prompt_schema', 'verification', 'developer_spec')
      ORDER BY score DESC
      LIMIT 3;
    `);

    console.log(`\n============================================================`);
    console.log(`[Q${t.id}] ${t.q}`);
    console.log(`TSQ: ${tsq.slice(0, 80)}...`);
    console.log(`Top Retrieved Chunks:`);
    for (const row of r.rows) {
      console.log(`  - [Score: ${Number(row.score).toFixed(3)}] Book: "${row.title}" | Chapter: "${row.chapter}" (Page ${row.page})`);
      console.log(`    Snippet: ${String(row.snippet).replace(/\n/g, ' ')}...`);
    }
  }
}

testRetrieval().then(() => process.exit(0)).catch(console.error);
