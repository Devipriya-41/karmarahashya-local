import "dotenv/config";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env" });
dotenv.config({ path: ".env.local" });

import { retrieveContext } from "../src/lib/rag/retrieve";
import { generateRAGAnswer } from "../src/lib/rag/generator";

const TEST_QUERIES = [
  {
    category: "Career & Executive Vocation (10th Bhāva)",
    query: "What astrological combinations in the 10th house determine career success and executive vocation according to BPHS and Brihat Jataka?",
    bhava: 10,
    theme: "career",
  },
  {
    category: "Marriage & Upapada Lagna (7th Bhāva)",
    query: "How is marriage occurrence evaluated versus marital sustenance using Upapada Lagna and the second house from UL?",
    bhava: 7,
    theme: "marriage",
  },
  {
    category: "Foreign Residence & Overseas Horizons (9th & 12th Bhāva)",
    query: "What planetary combinations indicate long foreign voyages, overseas relocation, and expenditure in the 9th and 12th houses?",
    bhava: [9, 12],
    theme: "timing",
  },
  {
    category: "Health, Vitality & Trika Houses (6th & 8th Bhāva)",
    query: "What planetary placements govern physical vitality, chronic ailments, and the discrimination between 6th and 8th house root causes?",
    bhava: [1, 6, 8],
    theme: "health",
  },
  {
    category: "Pitṛ Doṣa & Ancestral Afflictions",
    query: "How is Pitru Dosha diagnosed through the 9th house, Sun, and Mandi, and what is the exact classical guidance for male natives?",
    bhava: 9,
    theme: "dosha",
  },
];

async function runBenchmark() {
  console.log("=========================================================================================");
  console.log("         KARMARAHASYA HYBRID RAG RETRIEVAL & GROUNDING BENCHMARK                         ");
  console.log("=========================================================================================\n");

  for (let i = 0; i < TEST_QUERIES.length; i++) {
    const test = TEST_QUERIES[i];
    console.log(`\n-----------------------------------------------------------------------------------------`);
    console.log(`[TEST ${i + 1}/${TEST_QUERIES.length}] CATEGORY: ${test.category}`);
    console.log(`QUERY: "${test.query}"`);
    console.log(`FILTERS: Bhāva ${Array.isArray(test.bhava) ? test.bhava.join(", ") : test.bhava} | Theme: ${test.theme}`);
    console.log(`-----------------------------------------------------------------------------------------`);

    const start = Date.now();
    const hits = await retrieveContext(test.query, {
      topK: 4,
      bhava: test.bhava,
      theme: test.theme,
    });
    const duration = Date.now() - start;

    console.log(`✔ Retrieved ${hits.length} passages in ${duration}ms:\n`);

    for (let j = 0; j < hits.length; j++) {
      const h = hits[j];
      const pageInfo = h.chapter ? `${h.chapter} (Page ${h.page})` : `Page ${h.page}`;
      console.log(`  [Hit #${j + 1}] Score: ${h.score.toFixed(5)} | Book: "${h.bookTitle}" | Authority: ${h.authority || "N/A"}`);
      console.log(`          Location: ${pageInfo} | Bhāvas: [${h.bhava?.join(", ") || "None"}]`);
      console.log(`          Excerpt: "${h.content.slice(0, 180).replace(/\n/g, " ")}..."\n`);
    }

    if (hits.length > 0) {
      console.log(`[Synthesizing Answer with Gemini/OpenAI...]`);
      try {
        const ragRes = await generateRAGAnswer(test.query, hits);
        console.log(`\n--- LLM RESPONSE (${ragRes.model}) ---`);
        console.log(ragRes.answer.slice(0, 450) + "...\n");
      } catch (genErr) {
        console.warn("  Synthesis skipped:", genErr);
      }
    } else {
      console.log(`⚠ No passages found for this query.`);
    }
  }

  console.log("=========================================================================================");
  console.log("✔ BENCHMARK COMPLETE");
  console.log("=========================================================================================\n");
  process.exit(0);
}

runBenchmark().catch((err) => {
  console.error("Benchmark failed:", err);
  process.exit(1);
});
