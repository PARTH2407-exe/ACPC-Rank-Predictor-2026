import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const rows = await prisma.collegeCutoff.findMany({
      select: { institute: true, branch: true },
      distinct: ["institute", "branch"],
      orderBy: [{ institute: "asc" }, { branch: "asc" }],
    });

    // Build a map of institute → sorted list of unique branches
    const map: Record<string, Set<string>> = {};
    for (const { institute, branch } of rows) {
      if (!map[institute]) map[institute] = new Set();
      map[institute].add(branch);
    }

    const result = Object.entries(map).map(([institute, branches]) => ({
      institute,
      branches: Array.from(branches).sort(),
    }));

    return NextResponse.json({ colleges: result });
  } catch (error) {
    console.error("Failed to load round2 options:", error);
    return NextResponse.json({ colleges: [] }, { status: 500 });
  }
}
