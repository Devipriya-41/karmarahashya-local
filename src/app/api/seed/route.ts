import { NextResponse } from "next/server";
import { runSeed, SAMPLE_DOCUMENTS } from "@/db/seed";

export async function POST() {
  try {
    await runSeed();
    return NextResponse.json({
      success: true,
      message: `Successfully seeded ${SAMPLE_DOCUMENTS.length} technical documents into the knowledge base!`,
      count: SAMPLE_DOCUMENTS.length,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Seeding failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
