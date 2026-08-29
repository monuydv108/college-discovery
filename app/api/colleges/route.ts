import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim();
    const location = searchParams.get("location")?.trim();

    const minFeesParam = searchParams.get("minFees");
    const maxFeesParam = searchParams.get("maxFees");
    const minRatingParam = searchParams.get("minRating");

    const pageParam = searchParams.get("page");
    const limitParam = searchParams.get("limit");

    const page = Math.max(Number(pageParam) || 1, 1);
    const limit = Math.min(Math.max(Number(limitParam) || 6, 1), 50);

    const minFees = minFeesParam ? Number(minFeesParam) : undefined;
    const maxFees = maxFeesParam ? Number(maxFeesParam) : undefined;
    const minRating = minRatingParam ? Number(minRatingParam) : undefined;

    const where = {
      ...(search && {
        name: {
          contains: search,
          mode: "insensitive" as const,
        },
      }),

      ...(location && {
        location: {
          contains: location,
          mode: "insensitive" as const,
        },
      }),

      ...((minFees !== undefined || maxFees !== undefined) && {
        fees: {
          ...(minFees !== undefined && { gte: minFees }),
          ...(maxFees !== undefined && { lte: maxFees }),
        },
      }),

      ...(minRating !== undefined && {
        rating: {
          gte: minRating,
        },
      }),
    };

    const skip = (page - 1) * limit;

    const [colleges, total] = await Promise.all([
      prisma.college.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          rating: "desc",
        },
      }),

      prisma.college.count({
        where,
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,
      data: colleges,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Failed to fetch colleges:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch colleges",
      },
      { status: 500 }
    );
  }
}