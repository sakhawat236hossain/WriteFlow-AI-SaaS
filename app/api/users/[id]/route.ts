import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/models/User";
import { Document } from "@/models/Document";
import { auth } from "@/auth";

// GET user profile details + live usage aggregates
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    // Security Gate: Users can only retrieve their own profile details (unless ADMIN)
    const isOwner = session.user.id === id;
    const isAdmin = session.user.role === "ADMIN";
    
    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { success: false, message: "Forbidden. Access denied." },
        { status: 403 }
      );
    }

    await connectToDatabase();

    const dbUser = await User.findById(id).lean();
    if (!dbUser) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 }
      );
    }

    // 1. Fetch total documents created by user
    const totalDocs = await Document.countDocuments({ authorId: id });

    // 2. Fetch all user documents to dynamically calculate precise words count
    const userDocs = await Document.find({ authorId: id }, "content").lean();
    let totalWords = 0;
    
    userDocs.forEach((doc) => {
      if (doc.content) {
        // Strip HTML tags to get raw text for accurate word count
        const text = doc.content.replace(/<[^>]*>/g, " ");
        const words = text.trim().split(/\s+/).filter(Boolean);
        totalWords += words.length;
      }
    });

    const stats = {
      documentsCreated: totalDocs,
      totalWordsGenerated: totalWords,
    };

    // Strip password
    const { password: _, ...userProfile } = dbUser as any;

    return NextResponse.json({
      success: true,
      message: "User profile fetched successfully.",
      data: {
        ...userProfile,
        stats,
      },
    });
  } catch (error: any) {
    console.error("GET user profile error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load user profile statistics." },
      { status: 500 }
    );
  }
}

// PATCH to edit user profile bio, avatar, and name (or roles/bans if Admin)
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    const isOwner = session.user.id === id;
    const isAdmin = session.user.role === "ADMIN";

    // Security Gate: User must be original owner OR an administrator
    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { success: false, message: "Forbidden. Access denied." },
        { status: 403 }
      );
    }

    const { name, bio, avatar, role, status } = await req.json();

    await connectToDatabase();

    // Compile permitted update fields dynamically depending on authorization level
    const updateData: any = {};
    
    if (isOwner) {
      if (name) updateData.name = name;
      if (bio !== undefined) updateData.bio = bio;
      if (avatar) updateData.avatar = avatar;
    }
    
    if (isAdmin) {
      if (role) updateData.role = role;
      if (status) updateData.status = status;
      if (name && !isOwner) updateData.name = name; // Admin override editing
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).lean();

    if (!updatedUser) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 }
      );
    }

    const { password: _, ...userWithoutPassword } = updatedUser as any;

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully!",
      data: userWithoutPassword,
    });
  } catch (error: any) {
    console.error("PATCH user profile error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update profile." },
      { status: 500 }
    );
  }
}

// DELETE user account
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    const isOwner = session.user.id === id;
    const isAdmin = session.user.role === "ADMIN";

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { success: false, message: "Forbidden. Access denied." },
        { status: 403 }
      );
    }

    await connectToDatabase();
    await User.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: "Account deleted successfully.",
    });
  } catch (error: any) {
    console.error("DELETE user error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete account." },
      { status: 500 }
    );
  }
}
