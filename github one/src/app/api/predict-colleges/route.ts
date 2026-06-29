import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { rank, category } = body;

    if (typeof rank !== "number" || typeof category !== "string") {
      return NextResponse.json(
        { error: "Invalid input. Rank must be a number and category must be a string." },
        { status: 400 }
      );
    }

    // Return ALL qualifying colleges (no limit) so the frontend can filter/paginate
    const colleges = await prisma.collegeCutoff.findMany({
      where: {
        category: category,
        closingRank: {
          gte: rank,
        },
      },
      orderBy: {
        closingRank: "asc",
      },
    });

    return NextResponse.json({ colleges }, { status: 200 });
  } catch (error) {
    console.error("Error in /api/predict-colleges:", error);
    return NextResponse.json(
      { error: "Internal Server Error. Please try again later." },
      { status: 500 }
    );
  }
}
