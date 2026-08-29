import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// =========================================
// DELETE - Delete one saved comparison
// =========================================
export async function DELETE(
  request: NextRequest,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    const userId =
      request.cookies.get("userId")?.value;

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "You must be logged in",
        },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: "Comparison ID is required",
        },
        { status: 400 }
      );
    }

    // Make sure this comparison belongs
    // to the logged-in user
    const comparison =
      await prisma.savedComparison.findFirst({
        where: {
          id,
          userId,
        },
      });

    if (!comparison) {
      return NextResponse.json(
        {
          success: false,
          message: "Saved comparison not found",
        },
        { status: 404 }
      );
    }

    await prisma.savedComparison.delete({
      where: {
        id: comparison.id,
      },
    });

    return NextResponse.json({
      success: true,
      message:
        "Saved comparison deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete comparison error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to delete comparison",
      },
      { status: 500 }
    );
  }
}