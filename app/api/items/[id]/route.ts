import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Template } from "@/models/Template";

// GET a single template by ID
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectToDatabase();
    
    // Increment usage count atomically when fetched for details/use
    const template = await Template.findByIdAndUpdate(
      id,
      { $inc: { usageCount: 1 } },
      { new: true }
    ).lean();

    if (!template) {
      return NextResponse.json(
        { success: false, message: "Template not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Template fetched successfully.",
      data: template,
    });
  } catch (error: any) {
    console.error("GET template by ID error:", error);
    return NextResponse.json(
      { success: false, message: "Something went wrong fetching this template." },
      { status: 500 }
    );
  }
}

// PATCH to edit a template by ID (Admin control)
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectToDatabase();
    const data = await req.json();

    const template = await Template.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });

    if (!template) {
      return NextResponse.json(
        { success: false, message: "Template not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Template updated successfully!",
      data: template,
    });
  } catch (error: any) {
    console.error("PATCH template error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update template." },
      { status: 500 }
    );
  }
}

// DELETE a template by ID (Admin control)
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectToDatabase();

    const template = await Template.findByIdAndDelete(id);

    if (!template) {
      return NextResponse.json(
        { success: false, message: "Template not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Template deleted successfully!",
    });
  } catch (error: any) {
    console.error("DELETE template error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete template." },
      { status: 500 }
    );
  }
}
