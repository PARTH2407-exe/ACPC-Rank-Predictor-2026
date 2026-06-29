import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const dataPath = path.join(process.cwd(), "rank_mapping.json");
    const data: Array<{ percentile: number; rank: number }> = JSON.parse(fs.readFileSync(dataPath, "utf8"));

    await prisma.rankMapping.deleteMany({});
    
    const batchSize = 500;
    for (let i = 0; i < data.length; i += batchSize) {
      const batch: Array<{ percentile: number; rank: number }> = data.slice(i, i + batchSize);
      await prisma.rankMapping.createMany({
        data: batch,
        skipDuplicates: true
      });
    }

    return NextResponse.json({ success: true, count: data.length });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error during seeding.";
    console.error("Error in /api/seed-rank:", e);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
