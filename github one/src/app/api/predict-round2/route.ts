import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const { rank, category, currentBranch } = await request.json();

    if (!rank || typeof rank !== "number" || rank <= 0 || rank > 40000) {
      return NextResponse.json(
        { error: "Invalid rank provided." },
        { status: 400 }
      );
    }
    if (!category) {
      return NextResponse.json(
        { error: "Category is required." },
        { status: 400 }
      );
    }

    // Step 1: Query the DB for colleges the student missed in Round 1
    // Filter conditions:
    // - category matches
    // - closingRank < rank (the student's rank is worse than the cutoff, so they missed it)
    // - closingRank >= rank * 0.85 (it's within a 15% sliding upgrade window for Round 2)
    const possibleUpgrades = await prisma.collegeCutoff.findMany({
      where: {
        category,
        closingRank: {
          lt: rank,
          gte: rank * 0.70, // Relaxed to 30% window
        },
      },
    });

    // Step 2: Sort the results
    // We want to prioritize branches that match what the user already has (affinity).
    // We'll extract a "core" branch string from their free-text input.
    const normalizedInput = (currentBranch || "").toLowerCase();
    
    // Simple heuristic: extract common keywords
    const keywords = ["computer", "it", "mechanical", "civil", "electrical", "ec", "chemical", "ai", "artificial intelligence", "robotics", "automobile", "information technology"];
    const matchedKeyword = keywords.find((k) => normalizedInput.includes(k));

    const sortedUpgrades = possibleUpgrades.sort((a, b) => {
      // Branch affinity logic
      const aBranch = a.branch.toLowerCase();
      const bBranch = b.branch.toLowerCase();

      let aMatches = 0;
      let bMatches = 0;

      if (matchedKeyword) {
        if (aBranch.includes(matchedKeyword)) aMatches = 1;
        if (bBranch.includes(matchedKeyword)) bMatches = 1;
      }

      // If one matches the preferred branch and the other doesn't, prioritize the match
      if (aMatches !== bMatches) {
        return bMatches - aMatches;
      }

      // If both match (or neither match), sort by closingRank descending (closest to student's rank first)
      return b.closingRank - a.closingRank;
    });

    // Step 3: Return top 20
    const top20 = sortedUpgrades.slice(0, 20);

    return NextResponse.json({ results: top20 });
  } catch (error) {
    console.error("Error predicting Round 2 upgrades:", error);
    return NextResponse.json(
      { error: "Failed to fetch predictions." },
      { status: 500 }
    );
  }
}
