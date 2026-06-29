import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
const body = await request.json();
    const { boardScore, gujcetScore, boardInputType = "marks", gujcetInputType = "marks" } = body;

    // ── Validate inputs ──────────────────────────────────────────────
    if (
      boardScore === undefined ||
      boardScore === null ||
      gujcetScore === undefined ||
      gujcetScore === null
    ) {
      return NextResponse.json(
        { error: "Both Board PCM score and GUJCET score are required." },
        { status: 400 }
      );
    }

    const board = Number(boardScore);
    const gujcet = Number(gujcetScore);

    if (Number.isNaN(board) || Number.isNaN(gujcet)) {
      return NextResponse.json(
        { error: "Scores must be valid numbers." },
        { status: 400 }
      );
    }

    // ── ACPC composite marks: 50% Board + 50% GUJCET ──────────────────────
    const compositeScore = board * 0.5 + gujcet * 0.5;

    // ── Look up Board Percentile ─────────────────────────────────────
    let boardPercentile = board;
    if (boardInputType === "marks") {
      const boardMatch = await prisma.percentileMapping.findFirst({
        where: {
          exam: "BOARD",
          marks: { lte: board },
        },
        orderBy: {
          marks: "desc",
        },
      });
      if (!boardMatch) {
        return NextResponse.json(
          { error: "Board score is too low or percentile data has not been seeded yet." },
          { status: 404 }
        );
      }
      boardPercentile = boardMatch.percentile;
    }

    // ── Look up GUJCET Percentile ────────────────────────────────────
    let gujcetPercentile = gujcet;
    if (gujcetInputType === "marks") {
      const gujcetMatch = await prisma.percentileMapping.findFirst({
        where: {
          exam: "GUJCET",
          marks: { lte: gujcet },
        },
        orderBy: {
          marks: "desc",
        },
      });
      if (!gujcetMatch) {
        return NextResponse.json(
          { error: "GUJCET score is too low or percentile data has not been seeded yet." },
          { status: 404 }
        );
      }
      gujcetPercentile = gujcetMatch.percentile;
    }

    // ACPC Merit Percentile is derived from Board and GUJCET percentiles
    // Often it's a 50-50 weight of the percentiles themselves.
    const compositePercentile = (boardPercentile * 0.5) + (gujcetPercentile * 0.5);

    // ── Rank Approximation Logic ──────────────────────────────────────
    // Check if we have exact rank mapping data seeded
    const rankData = await prisma.rankMapping.findFirst({
      where: { percentile: { lte: compositePercentile } },
      orderBy: { percentile: "desc" },
    });

    let estimatedRank = 0;
    let message = "";

    if (rankData) {
      estimatedRank = rankData.rank;
      message = "Rank estimated using exact historical mapping data.";
    } else {
      // Fallback: If rank mapping is not seeded, calculate mathematically.
      // Assuming approximately 42,000 students apply for ACPC engineering counseling.
      // Rank = Total Students * ((100 - Percentile) / 100)
      const TOTAL_STUDENTS = 42000;
      estimatedRank = Math.max(1, Math.round(TOTAL_STUDENTS * ((100 - compositePercentile) / 100)));
      message = "Rank estimated mathematically based on ~42,000 total candidates.";
    }

    // ── Return the prediction ────────────────────────────────────────
    return NextResponse.json({
      compositeScore,
      predictedPercentile: compositePercentile,
      estimatedRank,
      message,
    });
  } catch (error: unknown) {
    // Log full details to the terminal for debugging
    const errMsg =
      error instanceof Error ? error.message : String(error);
    const errStack =
      error instanceof Error ? error.stack : "No stack trace available";

    console.error("─── /api/predict-rank ERROR ───");
    console.error("Message:", errMsg);
    console.error("Stack:", errStack);
    console.error("───────────────────────────────");

    return NextResponse.json(
      { error: errMsg },
      { status: 500 }
    );
  }
}