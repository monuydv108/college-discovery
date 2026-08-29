import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

// =========================================
// UPDATE REVIEW
// =========================================
export async function PUT(
  request: NextRequest,
  context: RouteContext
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

    const { id } = await context.params;

    // Find review
    const existingReview = await prisma.review.findUnique({
      where: {
        id,
      },
    });

    if (!existingReview) {
      return NextResponse.json(
        {
          success: false,
          message: "Review not found",
        },
        { status: 404 }
      );
    }

    // Make sure user owns this review
    if (existingReview.userId !== userId) {
      return NextResponse.json(
        {
          success: false,
          message: "You can only edit your own review",
        },
        { status: 403 }
      );
    }

    const body = await request.json();

    const { rating, comment } = body;

    // Validate rating
    if (
      rating === undefined ||
      rating === null ||
      !Number.isInteger(Number(rating))
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Rating must be an integer",
        },
        { status: 400 }
      );
    }

    const numericRating = Number(rating);

    if (numericRating < 1 || numericRating > 5) {
      return NextResponse.json(
        {
          success: false,
          message: "Rating must be between 1 and 5",
        },
        { status: 400 }
      );
    }

    // Validate comment
    if (
      typeof comment !== "string" ||
      comment.trim().length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Comment is required",
        },
        { status: 400 }
      );
    }

    if (comment.trim().length > 1000) {
      return NextResponse.json(
        {
          success: false,
          message: "Comment cannot exceed 1000 characters",
        },
        { status: 400 }
      );
    }

    // Update review
    const updatedReview = await prisma.review.update({
      where: {
        id,
      },
      data: {
        rating: numericRating,
        comment: comment.trim(),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Review updated successfully",
      data: updatedReview,
    });
  } catch (error) {
    console.error("Update review error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update review",
      },
      { status: 500 }
    );
  }
}

// =========================================
// DELETE REVIEW
// =========================================
export async function DELETE(
  request: NextRequest,
  context: RouteContext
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

    const { id } = await context.params;

    // Find review
    const existingReview = await prisma.review.findUnique({
      where: {
        id,
      },
    });

    if (!existingReview) {
      return NextResponse.json(
        {
          success: false,
          message: "Review not found",
        },
        { status: 404 }
      );
    }

    // Make sure user owns this review
    if (existingReview.userId !== userId) {
      return NextResponse.json(
        {
          success: false,
          message: "You can only delete your own review",
        },
        { status: 403 }
      );
    }

    // Delete review
    await prisma.review.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("Delete review error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete review",
      },
      { status: 500 }
    );
  }
}