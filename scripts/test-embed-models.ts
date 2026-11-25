import "dotenv/config";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env" });

import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { embed } from "ai";

const googleKey = process.env.GEMINI_API_KEY || "";
const google = createGoogleGenerativeAI({ apiKey: googleKey });

async function main() {
  console.log("Testing text-embedding-004...");
  try {
    const res = await embed({
      model: google.textEmbeddingModel("text-embedding-004"),
      value: "Brihat Parashara Hora Shastra",
    });
    console.log("text-embedding-004 SUCCESS! Dimension:", res.embedding.length);
  } catch (err: any) {
    console.log("text-embedding-004 failed:", err.message);
  }

  console.log("\nTesting gemini-embedding-001...");
  try {
    const res2 = await embed({
      model: google.textEmbeddingModel("gemini-embedding-001"),
      value: "Brihat Parashara Hora Shastra",
      providerOptions: { google: { outputDimensionality: 1536 } },
    });
    console.log("gemini-embedding-001 SUCCESS! Dimension:", res2.embedding.length);
  } catch (err: any) {
    console.log("gemini-embedding-001 failed:", err.message);
  }
}

main().catch(console.error);
