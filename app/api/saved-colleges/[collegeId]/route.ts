import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  request: NextRequest,
  context: {
    params: Promise<{ collegeId: string }>;
  }
) {
  try {
    const userId = request.cookies.get("userId")?.value;

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "You must be logged in",
        },
        { status: 401 }
      );
    }

    const { collegeId } = await context.params;

    if (!collegeId) {
      return NextResponse.json(
        {
          success: false,
          message: "College ID is required",
        },
        { status: 400 }
      );
    }

    const deleted = await prisma.savedCollege.deleteMany({
      where: {
        userId,
        collegeId,
      },
    });

    if (deleted.count === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "College is not saved",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "College removed from saved list",
    });
  } catch (error) {
    console.error("Delete saved college error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to remove college",
      },
      { status: 500 }
    );
  }
}