import "dotenv/config";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env" });

import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText } from "ai";

const googleKey = process.env.GEMINI_API_KEY || "";
const google = createGoogleGenerativeAI({ apiKey: googleKey });

const candidates = [
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-2.5-pro",
];

async function main() {
  console.log("Testing recommended Gemini chat models...");
  for (const model of candidates) {
    try {
      const res = await generateText({
        model: google(model),
        prompt: "Respond with 'OK' and the model name.",
      });
      console.log(`✔ [${model}] SUCCESS: ${res.text.trim()}`);
    } catch (err: any) {
      console.log(`✖ [${model}] FAILED: ${err.message?.slice(0, 140)}`);
    }
  }
}

main().catch(console.error);
