import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Review } from "@/models/Review";
import { Template } from "@/models/Template";
import { auth } from "@/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please sign in to submit a review." },
        { status: 401 }
      );
    }

    const { itemId, rating, comment } = await req.json();

    if (!itemId || !rating || !comment) {
      return NextResponse.json(
        { success: false, message: "All fields (itemId, rating, comment) are required." },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, message: "Rating must be between 1 and 5." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Verify template item exists
    const templateExists = await Template.findById(itemId);
    if (!templateExists) {
      return NextResponse.json(
        { success: false, message: "Template item not found." },
        { status: 404 }
      );
    }

    // Save the review. Admin reviews get approved instantly, user reviews are marked Pending
    const isOwnerOrAdmin = session.user.role === "ADMIN";
    const review = await Review.create({
      itemId,
      rating,
      comment,
      userId: session.user.id,
      status: isOwnerOrAdmin ? "Approved" : "Pending",
    });

    // If review is instantly approved, update template's average rating
    if (review.status === "Approved") {
      const allApprovedReviews = await Review.find({ itemId, status: "Approved" });
      const avgRating = 
        allApprovedReviews.reduce((sum, r) => sum + r.rating, 0) / (allApprovedReviews.length || 1);
      
      await Template.findByIdAndUpdate(itemId, { rating: avgRating });
    }

    return NextResponse.json(
      {
        success: true,
        message: isOwnerOrAdmin 
          ? "Review posted and approved successfully!" 
          : "Review submitted. It will appear publicly once approved by an administrator.",
        data: review,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST review error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to submit review." },
      { status: 500 }
    );
  }
}
