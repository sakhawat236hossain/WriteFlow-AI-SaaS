import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Review } from "@/models/Review";
import "@/models/User"; // Trigger schema register to avoid Mongoose compilation errors in populate

export async function GET(
  req: Request,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const { itemId } = await params;
    await connectToDatabase();

    // Query all reviews with "Approved" status and join User records to show names & avatars
    const reviews = await Review.find({ 
      itemId: itemId, 
      status: "Approved" 
    })
      .populate("userId", "name avatar")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      message: "Item reviews fetched successfully.",
      data: reviews,
    });
  } catch (error: any) {
    console.error("GET item reviews error:", error);
    return NextResponse.json(
      { success: false, message: "Something went wrong fetching reviews." },
      { status: 500 }
    );
  }
}
