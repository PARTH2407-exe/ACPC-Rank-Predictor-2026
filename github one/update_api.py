import sys

filepath = r"C:\Users\pandy\.gemini\antigravity\scratch\acpc-helper\src\app\api\predict-rank\route.ts"
with open(filepath, "r", encoding="utf-8") as f:
    content = f.read()

# Replace validation logic
new_validation = """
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
"""

start_str = "    const body = await request.json();\n    const { boardScore, gujcetScore } = body;"
end_str = "    const gujcetPercentile = gujcetMatch.percentile;\n"

content = content.replace(content[content.find(start_str):content.find(end_str) + len(end_str)], new_validation.strip() + "\n")

with open(filepath, "w", encoding="utf-8") as f:
    f.write(content)
print("Updated route.ts")
