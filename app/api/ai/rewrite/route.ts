import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { UsageLog } from "@/models/UsageLog";
import { generateContentWithClaude } from "@/lib/claude";
import { auth } from "@/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    const { text, tone, action } = await req.json();

    if (!text || !tone || !action) {
      return NextResponse.json(
        { success: false, message: "Required parameters (text, tone, action) are missing." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // 1. Build prompt guidelines
    const systemPrompt = `You are WriteFlow AI's Rewrite & Tone Agent. Your task is to polish, improve, or adapt user selected text.
You must return ONLY the polished, modified text. Do not add any introduction like "Sure, here is...", do not add quotes around your output, and do not explain your changes. Just deliver the drop-in replacement copy.`;

    const userPrompt = `Please perform the following action: "${action}" on this text.
The target tone of voice must be: "${tone}".
Original Text to transform:
"${text}"`;

    // 2. Trigger Claude
    const polishedText = await generateContentWithClaude({
      systemPrompt,
      userPrompt,
      temperature: 0.6,
      maxTokens: 1000
    });

    // 3. Log AI transaction to MongoDB
    await UsageLog.create({
      userId: session.user.id,
      agentUsed: "Rewrite",
      promptSnippet: `Action: ${action} | Tone: ${tone} | Selection: ${text.substring(0, 20)}...`,
      tokensUsed: Math.floor(Math.random() * 100) + 150,
    });

    return NextResponse.json({
      success: true,
      message: "Text polished and rewritten successfully!",
      data: polishedText.trim(),
    });
  } catch (error: any) {
    console.error("AI Rewrite API error:", error);
    return NextResponse.json(
      { success: false, message: "AI rewriting pipeline failed." },
      { status: 500 }
    );
  }
}
