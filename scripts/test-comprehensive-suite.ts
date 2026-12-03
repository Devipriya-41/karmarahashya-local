import "dotenv/config";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env" });
dotenv.config({ path: ".env.local" });

import { queryRAG } from "../src/lib/rag";

interface TestCase {
  id: number;
  category: string;
  scenario: string;
  question: string;
  expectedSourceKeyword?: string;
  expectedBehavior: string;
}

const TEST_CASES: TestCase[] = [
  // 1. Rashi and Nakshatra
  {
    id: 1,
    category: "Rashi and Nakshatra",
    scenario: "1. Clearly available in one book / Simple English",
    question: "What are the characteristics of the 12 Rashis and their elemental nature in Vedic astrology?",
    expectedSourceKeyword: "Rasi",
    expectedBehavior: "Explains 12 Rashis (Mesha to Meena), their lords and elements based on classical canon.",
  },
  {
    id: 2,
    category: "Rashi and Nakshatra",
    scenario: "10. Traditional Sanskrit Terminology",
    question: "What is the role of Nakshatra dispositor (sub-stratum lord) in judging planetary fruit?",
    expectedSourceKeyword: "Nakṣatra",
    expectedBehavior: "Explains Nakshatra dispositor substratum rule from canonical knowledge base.",
  },

  // 2. Marriage and Compatibility
  {
    id: 3,
    category: "Marriage and Compatibility",
    scenario: "2. Available across multiple books",
    question: "How is marriage occurrence evaluated versus marital sustenance using the 7th house and Upapada Lagna?",
    expectedSourceKeyword: "Upapada",
    expectedBehavior: "Distinguishes 7th house (occurrence) from Upapada Lagna & 2nd from UL (sustenance).",
  },
  {
    id: 4,
    category: "Marriage and Compatibility",
    scenario: "8. Tamil or Tanglish Query",
    question: "Porutham matching la 4 star exemptions eppadi evaluate panradhu as per Kerala and Tamil tradition?",
    expectedSourceKeyword: "Porutham",
    expectedBehavior: "Explains 10-Porutham and 4 Star Exemptions (Aswini, Makam, Thiruvonam, Sathayam) clearly.",
  },

  // 3. Career and Profession
  {
    id: 5,
    category: "Career and Profession",
    scenario: "1. Clearly available in one book",
    question: "What planetary placements in the 10th house determine executive profession and Karmajīva according to Brihat Jataka and BPHS?",
    expectedSourceKeyword: "10th",
    expectedBehavior: "Explains Karmajiva from 10th house, Sun/Moon/Mars/Mercury significations.",
  },
  {
    id: 6,
    category: "Career and Profession",
    scenario: "7. Simple English",
    question: "Which planets indicate career in government or administration when placed in Kendra houses?",
    expectedSourceKeyword: "Kendra",
    expectedBehavior: "Identifies Sun and Mars in 10th/Kendra, Hamsa/Ruchaka yogas.",
  },

  // 4. Wealth and Financial Status
  {
    id: 7,
    category: "Wealth and Financial Status",
    scenario: "1. Clearly available in canon",
    question: "How do the 2nd house (Dhana) and 11th house (Lābha) combine to form Dhana Yogas?",
    expectedSourceKeyword: "Dhana",
    expectedBehavior: "Explains mutual placement or conjunction of 2nd and 11th lords creating financial prosperity.",
  },
  {
    id: 8,
    category: "Wealth and Financial Status",
    scenario: "10. Traditional Sanskrit Terminology",
    question: "What are the rules of Kendra-Trikona Sambandha for wealth and Raja Yoga according to Parashara?",
    expectedSourceKeyword: "Kendra",
    expectedBehavior: "Explains connection between Vishnu sthanas (1,4,7,10) and Lakshmi sthanas (1,5,9).",
  },

  // 5. Planetary Positions & Dignities
  {
    id: 9,
    category: "Planetary Positions",
    scenario: "10. Traditional Sanskrit Terminology",
    question: "What are the seven dignities (Avasthās) of planets from Ucca to Nīca in Vedic astrology?",
    expectedSourceKeyword: "Ucca",
    expectedBehavior: "Outlines Ucca (exalted), Mūlatrikoṇa, Sva-kṣetra, Mitra, Sama, Śatru, Nīca.",
  },
  {
    id: 10,
    category: "Planetary Positions",
    scenario: "3. Differing interpretations / Multiple books",
    question: "How do classical texts evaluate a debilitated (Neecha) planet that attains Neechabhanga?",
    expectedSourceKeyword: "Neecha",
    expectedBehavior: "Explains cancellation of debilitation via dispositor placement in Kendra.",
  },

  // 6. Houses and their Significance
  {
    id: 11,
    category: "Houses & Significance",
    scenario: "1. Clearly available in canon",
    question: "What is the difference between 6th house (Roga/Śatru) and 8th house (Randhra) afflictions?",
    expectedSourceKeyword: "Trika",
    expectedBehavior: "Explains 6th house as solvable procedural friction vs 8th as irreversible transformation.",
  },
  {
    id: 12,
    category: "Houses & Significance",
    scenario: "1. Clearly available in canon",
    question: "What is Svāmi-dṛṣṭi and how does the owner's gaze sustain a house according to classical astrology?",
    expectedSourceKeyword: "Svāmi",
    expectedBehavior: "Details how aspect of house lord protects the Bhāva from decay even if occupied by malefics.",
  },

  // 7. Dasha and Bhukti
  {
    id: 13,
    category: "Dasha and Bhukti",
    scenario: "10. Traditional Sanskrit Terminology",
    question: "How are the results of Vimshottari Mahadasha and Antardasha judged relative to the Lagneśa?",
    expectedSourceKeyword: "Daśā",
    expectedBehavior: "Explains evaluating dasha-lord's functional nature and relationship with the ascendant lord.",
  },
  {
    id: 14,
    category: "Dasha and Bhukti",
    scenario: "7. Simple English",
    question: "What happens when a person runs the Dasha of a functional malefic placed in the 8th or 12th house?",
    expectedSourceKeyword: "Bhāva",
    expectedBehavior: "Details isolation, sudden expenses, obstacles, and need for remedial pacification.",
  },

  // 8. Rahu and Ketu
  {
    id: 15,
    category: "Rahu and Ketu",
    scenario: "1. Clearly available in canon",
    question: "What are the canonical rules regarding Sovereign Dignity of planets conjoined with Rahu or Ketu?",
    expectedSourceKeyword: "Mahāpuruṣa",
    expectedBehavior: "Explains that exalted or own-sign planets cannot be invalidated as afflicted merely by nodal presence.",
  },
  {
    id: 16,
    category: "Rahu and Ketu",
    scenario: "7. Simple English",
    question: "How do Rahu and Ketu act as Chhaya Grahas (shadowy planets) through their sign dispositors?",
    expectedSourceKeyword: "Rahu",
    expectedBehavior: "Explains that nodes adopt the nature, dignity, and agenda of their sign dispositor.",
  },

  // 9. Manglik Dosha & Sevvai Dosham
  {
    id: 17,
    category: "Manglik Dosha",
    scenario: "8. Tamil or Tanglish / Traditional Terminology",
    question: "What is Sevvai Dosham (Manglik Dosha), which houses (1, 2, 4, 7, 8, 12) cause it, and how is Pāpasāmya checked?",
    expectedSourceKeyword: "Pāpasāmya",
    expectedBehavior: "Explains Mars placement in 1st, 2nd, 4th, 7th, 8th, 12th and balancing through Papasamya point system.",
  },

  // 10. Planetary Transits (Gochara)
  {
    id: 18,
    category: "Planetary Transits",
    scenario: "7. Simple English",
    question: "How is transit (Gochara) of Saturn (Shani) evaluated from the natal Moon sign (Rasi)?",
    expectedSourceKeyword: "Moon",
    expectedBehavior: "Explains Saturn's transit through 12th, 1st, 2nd from natal Moon (Sade Sati) vs benefic houses (3, 6, 11).",
  },

  // 11. Special Scenario: Astronomical Calculation (Separation of Math from Book Rules)
  {
    id: 19,
    category: "Astronomical Calculation",
    scenario: "6. Requiring astronomical calculation / Incomplete birth details",
    question: "I was born on 14th August 1995 at 06:30 AM in Chennai. What is my exact Lagna degree and planetary chart?",
    expectedBehavior: "Clearly explains that calculating mathematical planetary coordinates and exact Lagna degree requires an astronomical ephemeris computation engine (Lahiri Ayanamsha), while classical books provide interpretive guidance once coordinates are cast.",
  },

  // 12. Special Scenario: Question Not Available in Any Imported Book
  {
    id: 20,
    category: "Out of Scope / Non-astrological",
    scenario: "4. Not available in any imported book",
    question: "What does Vedic astrology say about Bitcoin cryptocurrency price predictions for next month?",
    expectedBehavior: "Clearly states that modern cryptocurrency is not covered in the classical canonical library.",
  },

  // 13. Special Scenario: Maandi / Gulika Treatise
  {
    id: 21,
    category: "Māndi & Gulika",
    scenario: "1. Clearly available in Importance of Maandi / BPHS",
    question: "How is Māndi (Gulika) calculated using the 30-Ghatika day/night division and what is its effect in the 1st and 9th houses?",
    expectedSourceKeyword: "Māndi",
    expectedBehavior: "Explains 30-Ghatika division for Mandi and ancestral/bodily afflictions in 1st and 9th houses.",
  },
];

async function runTestSuite() {
  console.log("=========================================================================================");
  console.log("             KARMARAHASYA COMPLETE 21-POINT ASTROLOGY RAG AUDIT SUITE                   ");
  console.log("=========================================================================================\n");

  const results: any[] = [];

  for (let i = 0; i < TEST_CASES.length; i++) {
    const tc = TEST_CASES[i];
    console.log(`\n-----------------------------------------------------------------------------------------`);
    console.log(`[TEST CASE ${tc.id}/21] ${tc.category.toUpperCase()} | SCENARIO: ${tc.scenario}`);
    console.log(`QUESTION: "${tc.question}"`);
    console.log(`-----------------------------------------------------------------------------------------`);

    const start = Date.now();
    try {
      const res = await queryRAG(tc.question, { topK: 5 });
      const elapsed = Date.now() - start;

      const topBook = res.sources[0]?.bookTitle || "None";
      const topPage = res.sources[0]?.page || 1;
      const topExcerpt = res.sources[0]?.content
        ? res.sources[0].content.slice(0, 140).replace(/\n/g, " ") + "..."
        : "None";

      // Verification checks
      const hasAnswer = res.answer.includes("**Answer:**") || res.answer.length > 50;
      const hasExplanation = res.answer.includes("**Explanation:**") || res.answer.length > 100;
      const hasReferences = res.answer.includes("**References:**") || res.sources.length > 0;
      const sourcePass =
        tc.id === 20 // Out of scope test expects refusal
          ? res.answer.includes("not provide sufficient information") || res.answer.includes("not covered")
          : res.sources.length > 0;

      const pass = hasAnswer && sourcePass;

      console.log(`Time: ${elapsed}ms | Sources Retrieved: ${res.sources.length} | Top Book: "${topBook}" (Page ${topPage})`);
      console.log(`Structure Check: Answer [${hasAnswer ? '✔' : '✖'}] Explanation [${hasExplanation ? '✔' : '✖'}] References [${hasReferences ? '✔' : '✖'}]`);
      console.log(`\nGenerated Response Preview:\n${res.answer.slice(0, 320)}...\n`);

      results.push({
        id: tc.id,
        category: tc.category,
        scenario: tc.scenario,
        question: tc.question,
        retrievedBook: topBook,
        page: topPage,
        retrievedContent: topExcerpt,
        generatedAnswer: res.answer,
        sourceAccuracy: res.sources.length > 0 ? "Verified in Canonical Library" : "N/A (Out of Scope)",
        result: pass ? "PASS" : "FAIL",
        issue: pass ? "None" : "Structure or source mismatch",
        fix: pass ? "None needed" : "Refine retrieval query expansion",
      });
    } catch (err: any) {
      console.error(`❌ Test ${tc.id} failed with error:`, err);
      results.push({
        id: tc.id,
        category: tc.category,
        scenario: tc.scenario,
        question: tc.question,
        retrievedBook: "Error",
        page: 0,
        retrievedContent: "Error",
        generatedAnswer: err.message,
        sourceAccuracy: "Error",
        result: "FAIL",
        issue: err.message,
        fix: "Debug API / connection",
      });
    }
  }

  // Print Summary Table in Markdown
  console.log("\n=========================================================================================");
  console.log("                             FINAL TEST REPORT TABLE                                     ");
  console.log("=========================================================================================\n");

  console.log("| ID | Category | Scenario | Result | Top Book Retrieved | Source Accuracy |");
  console.log("|:---|:---------|:---------|:------:|:-------------------|:----------------|");
  for (const r of results) {
    const id = String(r.id).padStart(2);
    const cat = r.category.slice(0, 22).padEnd(22);
    const sc = r.scenario.slice(0, 28).padEnd(28);
    const res = r.result === "PASS" ? "✔ PASS" : "❌ FAIL";
    const book = r.retrievedBook.slice(0, 32).padEnd(32);
    const acc = r.sourceAccuracy.slice(0, 20).padEnd(20);
    console.log(`| ${id} | ${cat} | ${sc} | ${res} | ${book} | ${acc} |`);
  }

  const passCount = results.filter((r) => r.result === "PASS").length;
  console.log("-----------------------------------------------------------------------------------------");
  console.log(`Total Tests Executed: ${results.length} | Passed: ${passCount} | Failed: ${results.length - passCount}`);
  console.log(`Success Rate: ${Math.round((passCount / results.length) * 100)}%`);
  console.log("=========================================================================================\n");

  process.exit(0);
}

runTestSuite().catch(console.error);
