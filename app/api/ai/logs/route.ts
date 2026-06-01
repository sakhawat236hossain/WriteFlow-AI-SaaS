import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { UsageLog } from "@/models/UsageLog";
import { auth } from "@/auth";

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const agent = searchParams.get("agent") || "All";
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);

    await connectToDatabase();

    // User-scoped query
    const query: any = { userId: session.user.id };

    // Filter by agent used
    if (agent && agent !== "All") {
      query.agentUsed = agent;
    }

    const skip = (page - 1) * limit;

    // Fetch logs and total count
    const [logs, total] = await Promise.all([
      UsageLog.find(query).sort({ date: -1 }).skip(skip).limit(limit).lean(),
      UsageLog.countDocuments(query),
    ]);

    return NextResponse.json({
      success: true,
      message: "AI usage logs retrieved successfully.",
      data: logs,
      meta: {
        page,
        limit,
        total,
      },
    });
  } catch (error: any) {
    console.error("GET AI logs error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch usage logs." },
      { status: 500 }
    );
  }
}
