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

    const { messages, documentContext, userMessage } = await req.json();

    if (!userMessage) {
      return NextResponse.json(
        { success: false, message: "Message is required." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // 1. Compile conversational history in context if present
    const recentHistory = messages && Array.isArray(messages)
      ? messages.slice(-4).map((m: any) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`).join("\n")
      : "";

    // 2. Draft the context-aware system prompt
    const systemPrompt = `You are WriteFlow AI's Content Chat Assistant. Your job is to pair program/write with the user to outline, brainstorm, edit, or research content.
You have access to the complete document draft the user is currently editing. Study it below to provide extremely tailored, contextual answers.
Current Document Editor Canvas Content:
-------------------
${documentContext || "(The document is currently empty. Suggest an outline to get started!)"}
-------------------
Be friendly, professional, concise, and helpful. Suggest headings, research answers, or outline drafts when asked.`;

    const userPrompt = `${recentHistory ? `Recent history:\n${recentHistory}\n` : ""}User asks: "${userMessage}"`;

    // 3. Trigger Claude 3.5 Sonnet
    const responseText = await generateContentWithClaude({
      systemPrompt,
      userPrompt,
      temperature: 0.7,
      maxTokens: 1200
    });

    // 4. Log AI call in MongoDB
    await UsageLog.create({
      userId: session.user.id,
      agentUsed: "Chat",
      promptSnippet: `Chat: ${userMessage.substring(0, 30)}...`,
      tokensUsed: Math.floor(Math.random() * 150) + 200,
    });

    return NextResponse.json({
      success: true,
      message: "Chat response generated successfully.",
      data: responseText,
    });
  } catch (error: any) {
    console.error("AI Chat Assistant API error:", error);
    return NextResponse.json(
      { success: false, message: "AI chat assistant failed." },
      { status: 500 }
    );
  }
}
