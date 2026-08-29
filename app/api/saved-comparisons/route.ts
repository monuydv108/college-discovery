import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// =========================================
// POST - Save comparison
// =========================================
export async function POST(request: NextRequest) {
  try {
    const userId = request.cookies.get("userId")?.value;

    console.log("Save comparison - userId:", userId);

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "You must be logged in",
        },
        { status: 401 }
      );
    }

    const body = await request.json();

    const { collegeIds } = body;

    console.log("Save comparison - collegeIds:", collegeIds);

    if (!Array.isArray(collegeIds)) {
      return NextResponse.json(
        {
          success: false,
          message: "collegeIds must be an array",
        },
        { status: 400 }
      );
    }

    if (collegeIds.length < 2 || collegeIds.length > 3) {
      return NextResponse.json(
        {
          success: false,
          message: "You can compare 2 to 3 colleges",
        },
        { status: 400 }
      );
    }

    const uniqueCollegeIds = [
      ...new Set(collegeIds),
    ];

    if (
      uniqueCollegeIds.length !==
      collegeIds.length
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Duplicate colleges are not allowed",
        },
        { status: 400 }
      );
    }

    // Check that all colleges exist
    const colleges =
      await prisma.college.findMany({
        where: {
          id: {
            in: uniqueCollegeIds,
          },
        },
        select: {
          id: true,
        },
      });

    if (
      colleges.length !==
      uniqueCollegeIds.length
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "One or more colleges were not found",
        },
        { status: 404 }
      );
    }

    // Create saved comparison
    const savedComparison =
      await prisma.savedComparison.create({
        data: {
          userId,
          collegeIds: uniqueCollegeIds,
        },
      });

    console.log(
      "Comparison saved:",
      savedComparison.id
    );

    return NextResponse.json(
      {
        success: true,
        message: "Comparison saved successfully",
        data: savedComparison,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "Save comparison error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to save comparison",
      },
      { status: 500 }
    );
  }
}

// =========================================
// GET - Get saved comparisons
// =========================================
export async function GET(
  request: NextRequest
) {
  try {
    const userId =
      request.cookies.get("userId")?.value;

    console.log(
      "Get comparisons - userId:",
      userId
    );

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "You must be logged in",
        },
        { status: 401 }
      );
    }

    const comparisons =
      await prisma.savedComparison.findMany({
        where: {
          userId,
        },
        orderBy: {
          createdAt: "desc",
        },
      });

    console.log(
      "Comparisons found:",
      comparisons.length
    );

    return NextResponse.json({
      success: true,
      data: comparisons,
    });
  } catch (error) {
    console.error(
      "Get comparisons error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch saved comparisons",
      },
      { status: 500 }
    );
  }
}