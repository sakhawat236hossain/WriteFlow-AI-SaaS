import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Document } from "@/models/Document";
import { Template } from "@/models/Template";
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
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "All";
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);

    await connectToDatabase();

    // 1. Build Query (User scoped)
    const query: any = { authorId: session.user.id };

    // Search by title
    if (search) {
      query.title = { $regex: search, $options: "i" };
    }

    // Filter by status (Draft, Published, Archived)
    if (status && status !== "All") {
      query.status = status;
    }

    const skip = (page - 1) * limit;

    // Run queries
    const [documents, total] = await Promise.all([
      Document.find(query).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
      Document.countDocuments(query),
    ]);

    return NextResponse.json({
      success: true,
      message: "Documents fetched successfully.",
      data: documents,
      meta: {
        page,
        limit,
        total,
      },
    });
  } catch (error: any) {
    console.error("GET documents error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load documents." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    const data = await req.json();
    const { title, category, templateId } = data;

    if (!title || !category) {
      return NextResponse.json(
        { success: false, message: "Required fields (title, category) are missing." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    let initialContent = "";

    // If templateId is provided, retrieve its details to populate initial content draft placeholder
    if (templateId) {
      const template = await Template.findById(templateId);
      if (template) {
        initialContent = `<h2>Draft outline from: ${template.title}</h2>\n\n<p>Start writing your AI-supported draft here...</p>`;
      }
    }

    const document = await Document.create({
      title,
      category,
      content: initialContent,
      status: "Draft",
      authorId: session.user.id,
    });

    return NextResponse.json(
      { success: true, message: "Document created successfully!", data: document },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST document error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create document." },
      { status: 500 }
    );
  }
}
