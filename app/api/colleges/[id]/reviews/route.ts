import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

// GET all reviews for a college
export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

    const college = await prisma.college.findUnique({
      where: {
        id,
      },
    });

    if (!college) {
      return NextResponse.json(
        {
          success: false,
          message: "College not found",
        },
        { status: 404 }
      );
    }

    const reviews = await prisma.review.findMany({
      where: {
        collegeId: id,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      data: reviews,
    });
  } catch (error) {
    console.error("Get reviews error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch reviews",
      },
      { status: 500 }
    );
  }
}

// POST a review for a college
export async function POST(
  request: NextRequest,
  context: RouteContext
) {
  try {
    // Get logged-in user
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

    // Check college exists
    const college = await prisma.college.findUnique({
      where: {
        id,
      },
    });

    if (!college) {
      return NextResponse.json(
        {
          success: false,
          message: "College not found",
        },
        { status: 404 }
      );
    }

    // Read request body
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

    // Create review
    const review = await prisma.review.create({
      data: {
        rating: numericRating,
        comment: comment.trim(),
        userId,
        collegeId: id,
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

    return NextResponse.json(
      {
        success: true,
        message: "Review submitted successfully",
        data: review,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create review error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create review",
      },
      { status: 500 }
    );
  }
}