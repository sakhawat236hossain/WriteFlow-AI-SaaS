import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/models/User";
import { auth } from "@/auth";

export async function GET(req: Request) {
  try {
    // 1. Enforce admin role authorization
    const session = await auth();
    if (!session || !session.user || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Forbidden. Administrative access required." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);

    await connectToDatabase();

    // 2. Build Query
    const query: any = {};

    // Search by Name or Email
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    // Run queries
    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(query),
    ]);

    // Strip passwords before returning
    const safeUsers = users.map((u: any) => {
      const { password, ...userWithoutPassword } = u;
      return userWithoutPassword;
    });

    return NextResponse.json({
      success: true,
      message: "Users loaded successfully.",
      data: safeUsers,
      meta: {
        page,
        limit,
        total,
      },
    });
  } catch (error: any) {
    console.error("GET admin users error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to retrieve user directory." },
      { status: 500 }
    );
  }
}
