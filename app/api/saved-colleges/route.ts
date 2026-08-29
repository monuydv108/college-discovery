import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// =========================================
// Save College
// =========================================
export async function POST(request: NextRequest) {
  try {
    const userId = request.cookies.get("userId")?.value;

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "You must be logged in",
        },
        { status: 401 },
      );
    }

    const body = await request.json();

    const { collegeId } = body;

    if (!collegeId) {
      return NextResponse.json(
        {
          success: false,
          message: "College ID is required",
        },
        { status: 400 },
      );
    }

    const college = await prisma.college.findUnique({
      where: {
        id: collegeId,
      },
    });

    if (!college) {
      return NextResponse.json(
        {
          success: false,
          message: "College not found",
        },
        { status: 404 },
      );
    }

    const savedCollege = await prisma.savedCollege.create({
      data: {
        userId,
        collegeId,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "College saved successfully",
        data: savedCollege,
      },
      { status: 201 },
    );
  } catch (error: any) {
    console.error("Save college error:", error);

    if (error?.code === "P2002") {
      return NextResponse.json(
        {
          success: false,
          message: "College is already saved",
        },
        { status: 409 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Failed to save college",
      },
      { status: 500 },
    );
  }
}

// =========================================
// Get Saved Colleges
// =========================================
export async function GET(request: NextRequest) {
  try {
    const userId = request.cookies.get("userId")?.value;

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "You must be logged in",
        },
        { status: 401 },
      );
    }

    const savedColleges = await prisma.savedCollege.findMany({
      where: {
        userId,
      },
      include: {
        college: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      data: savedColleges,
    });
  } catch (error) {
    console.error("Get saved colleges error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch saved colleges",
      },
      { status: 500 },
    );
  }
}

// =========================================
// Delete Saved College
// =========================================
export async function DELETE(request: NextRequest) {
  try {
    const userId = request.cookies.get("userId")?.value;

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "You must be logged in",
        },
        { status: 401 },
      );
    }

    const body = await request.json();

    const { collegeId } = body;

    if (!collegeId) {
      return NextResponse.json(
        {
          success: false,
          message: "College ID is required",
        },
        { status: 400 },
      );
    }

    const savedCollege = await prisma.savedCollege.findFirst({
      where: {
        userId,
        collegeId,
      },
    });

    if (!savedCollege) {
      return NextResponse.json(
        {
          success: false,
          message: "College is not saved",
        },
        { status: 404 },
      );
    }

    await prisma.savedCollege.delete({
      where: {
        id: savedCollege.id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "College removed successfully",
    });
  } catch (error) {
    console.error("Delete saved college error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to remove saved college",
      },
      { status: 500 },
    );
  }
}
