import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Document } from "@/models/Document";
import { auth } from "@/auth";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    await connectToDatabase();

    const document = await Document.findById(params.id);
    if (!document) {
      return NextResponse.json(
        { success: false, message: "Document not found." },
        { status: 404 }
      );
    }

    // Security Gate: Ensure users can only read their own documents
    if (document.authorId.toString() !== session.user.id) {
      return NextResponse.json(
        { success: false, message: "Forbidden. Access denied." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Document loaded successfully.",
      data: document,
    });
  } catch (error: any) {
    console.error("GET document error:", error);
    return NextResponse.json(
      { success: false, message: "Something went wrong loading this document." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    const data = await req.json();

    await connectToDatabase();

    const document = await Document.findById(params.id);
    if (!document) {
      return NextResponse.json(
        { success: false, message: "Document not found." },
        { status: 404 }
      );
    }

    // Security Gate: Ensure users can only modify their own documents
    if (document.authorId.toString() !== session.user.id) {
      return NextResponse.json(
        { success: false, message: "Forbidden. Access denied." },
        { status: 403 }
      );
    }

    // Perform updates
    const updatedDoc = await Document.findByIdAndUpdate(
      params.id,
      { $set: data },
      { new: true, runValidators: true }
    );

    return NextResponse.json({
      success: true,
      message: "Document saved successfully!",
      data: updatedDoc,
    });
  } catch (error: any) {
    console.error("PATCH document error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to save document." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    await connectToDatabase();

    const document = await Document.findById(params.id);
    if (!document) {
      return NextResponse.json(
        { success: false, message: "Document not found." },
        { status: 404 }
      );
    }

    // Security Gate: Ensure users can only delete their own documents
    if (document.authorId.toString() !== session.user.id) {
      return NextResponse.json(
        { success: false, message: "Forbidden. Access denied." },
        { status: 403 }
      );
    }

    await Document.findByIdAndDelete(params.id);

    return NextResponse.json({
      success: true,
      message: "Document moved to trash.",
    });
  } catch (error: any) {
    console.error("DELETE document error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete document." },
      { status: 500 }
    );
  }
}
