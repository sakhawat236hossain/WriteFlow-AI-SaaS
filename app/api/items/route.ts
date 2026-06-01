import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Template } from "@/models/Template";
import { User } from "@/models/User";
import mongoose from "mongoose";

// Pre-seeded template blueprints to guarantee a functional UI out-of-the-box
const PRE_SEEDED_TEMPLATES = [
  {
    title: "SEO Blog Post Generator",
    description: "Constructs complete, high-ranking articles with SEO titles, metadata, structured subsections, and relevant index tags.",
    image: "/templates/seo-blog.jpg",
    price: 0,
    rating: 4.9,
    category: "Blog",
    prompt: "Write a high-quality SEO-optimized blog post about the following topic: {topic}. Ensure the tone is {tone} and is tailored for a {audience} audience. Suggest a catchy SEO title, a meta description under 160 characters, and 5 related search tags.",
    sampleOutput: "## Dynamic Blog Output Example\nWelcome to WriteFlow AI! In this article, our Content Draft Agent demonstrates how automatic outlines can optimize copy creation workflow. Structured headers and search tags keep readers engaged.",
    usageCount: 1450,
  },
  {
    title: "LinkedIn Viral Storyteller",
    description: "Crafts engaging professional narratives with hooks, lists, and authority call-to-actions tailored for business networks.",
    image: "/templates/linkedin.jpg",
    price: 0,
    rating: 4.8,
    category: "Social Media",
    prompt: "Write a viral LinkedIn post about {topic}. The tone should be {tone} and targeting {audience}. Make sure to start with a highly engaging scroll-stopping hook, use bullet spacing, and end with an intriguing question to trigger high commentary.",
    sampleOutput: "💡 Want to scale your content output by 10x without hiring more copywriters?\n\nHere is how autonomous agentic frameworks are disrupting traditional marketing workspaces.\n\nAgree or disagree? Drop your thoughts below!",
    usageCount: 980,
  },
  {
    title: "Cold Email Sales Sequence",
    description: "Builds high-conversion outreach emails with personalized body structures and high click-through rates.",
    image: "/templates/cold-email.jpg",
    price: 0,
    rating: 4.7,
    category: "Email",
    prompt: "Write a high-converting cold outreach sales email offering services related to {topic}. Make sure the tone is {tone} and matches a {audience} buyer. Include 3 subject line options, a short body explaining pain-points solving, and a clear call to book a brief chat.",
    sampleOutput: "Subject: Quick question regarding your content scaling model...\n\nHi {Name},\n\nI noticed you are expanding your workspace features. Our background agents plan and generate blog copy in seconds.\n\nWould you have 5 minutes for a quick chat this Thursday?",
    usageCount: 1120,
  },
  {
    title: "High-ROAS Facebook Ad Copy",
    description: "Develops multiple click-worthy variants of ad captions using persuasive structures like AIDA.",
    image: "/templates/facebook-ad.jpg",
    price: 0,
    rating: 4.9,
    category: "Ad Copy",
    prompt: "Write a highly persuasive Facebook Ad Copy about {topic}. The tone must be {tone} and highly engaging for a {audience} target. Deliver 2 variations using the AIDA (Attention, Interest, Desire, Action) copying framework.",
    sampleOutput: "🔥 ATTENTION: Scaling your SaaS platform just got 10x easier.\n\n🚀 INTEREST: Plan, generate, and publish complete campaigns autonomously.\n\n👉 ACTION: Start writing for free today!",
    usageCount: 1650,
  },
  {
    title: "Instagram Caption & Hashtags",
    description: "Creates trendy lifestyle or promotional captions accompanied by 15 highly searched niche hashtags.",
    image: "/templates/instagram.jpg",
    price: 0,
    rating: 4.6,
    category: "Social Media",
    prompt: "Draft an engaging Instagram caption about {topic} in a {tone} tone for a {audience} demographic. Include structural paragraph spaces, emojis, and 15 targeted hashtags.",
    sampleOutput: "Stuck in writing blocks? 🚀 Let WriteFlow AI coordinate your copy schedules while you relax. Fully custom tones, instant drafts.\n\n#SaaS #Marketing #AI #Copywriting #Automation",
    usageCount: 740,
  },
  {
    title: "Corporate Newsletter Broadcaster",
    description: "Develops complete weekly corporate updates with highlights sections and subscriber discount triggers.",
    image: "/templates/newsletter.jpg",
    price: 0,
    rating: 4.5,
    category: "Email",
    prompt: "Write a weekly corporate email newsletter about {topic} in a {tone} tone for {audience}. Structure it with a warm welcome header, 3 major bulleted updates, a feature product highlight, and a closing call-to-action.",
    sampleOutput: "Weekly Workspace Updates:\n\nHello Flow Writer,\n\nHere is your digest of this week's AI trends:\n1. Mongoose database pooling configurations.\n2. NextAuth.js v5 route bindings.\n\nRead more details inside our explorer!",
    usageCount: 520,
  },
  {
    title: "Twitter/X Thread Orchestrator",
    description: "Extracts deep topics and formats them into a linked 5-part thread with engaging transition elements.",
    image: "/templates/twitter-thread.jpg",
    price: 0,
    rating: 4.8,
    category: "Social Media",
    prompt: "Draft a 5-tweet Twitter thread explaining {topic} in a {tone} tone suitable for {audience}. Keep each tweet under 280 characters, ensure smooth transitions, and end the final tweet with a link call-to-action.",
    sampleOutput: "1/ Autonomous AI agents are transforming SaaS content workspaces.\n\nHere is how a 3-agent team drafts, rewrites, and publishes blogs without manual intervention. 👇 (Thread)",
    usageCount: 1040,
  },
  {
    title: "Google Search Ads Snippet",
    description: "Outputs high-intent headlines and description options conforming to Google Ads character limits.",
    image: "/templates/google-ad.jpg",
    price: 0,
    rating: 4.7,
    category: "Ad Copy",
    prompt: "Generate Google Search Ad assets about {topic} for {audience}. The tone should be {tone}. Output 3 headlines (under 30 chars each) and 2 descriptions (under 90 chars each) optimized for click-through rates.",
    sampleOutput: "Headline 1: Plan Content in Seconds\nHeadline 2: Write Flow SaaS Workspace\nDescription 1: Scale your email copywriting and blog generation with background AI agents.",
    usageCount: 820,
  },
];

export async function GET(req: Request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(req.url);

    // Parsing Query Parameters
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const rating = searchParams.get("rating") ? parseFloat(searchParams.get("rating")!) : 0;
    const sort = searchParams.get("sort") || "-createdAt"; // Default newest
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "12", 10);

    // Pre-seeding Check: If no templates, seed default ones
    const templateCount = await Template.countDocuments();
    if (templateCount === 0) {
      // Find or create a default Admin User to associate as creator
      let admin = await User.findOne({ role: "ADMIN" });
      if (!admin) {
        // Pre-seeded Admin Credentials
        admin = await User.create({
          name: "Workspace Admin",
          email: "admin@writeflow.com",
          password: await require("bcryptjs").hash("123456", 10),
          role: "ADMIN",
          plan: "Team",
          status: "Active",
        });
      }

      // Populate Templates
      const templatesToSeed = PRE_SEEDED_TEMPLATES.map((tmpl) => ({
        ...tmpl,
        createdBy: admin!._id,
      }));
      await Template.insertMany(templatesToSeed);
    }

    // Build Query
    const query: any = {};

    // 1. Search Query Regex mapping title, description or category
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
      ];
    }

    // 2. Category Filter
    if (category && category !== "All") {
      query.category = category;
    }

    // 3. Rating filter (minimum bounds, e.g. 4★ or 3★ and above)
    if (rating > 0) {
      query.rating = { $gte: rating };
    }

    // Determine Sort options
    let sortOptions: any = {};
    if (sort === "Most Popular" || sort === "usageCount") {
      sortOptions = { usageCount: -1 };
    } else if (sort === "Highest Rated" || sort === "-rating") {
      sortOptions = { rating: -1 };
    } else if (sort === "Newest" || sort === "-createdAt") {
      sortOptions = { createdAt: -1 };
    } else {
      // Direct raw support if passed e.g. sort=price
      const sortDirection = sort.startsWith("-") ? -1 : 1;
      const sortField = sort.replace(/^-/, "");
      sortOptions[sortField] = sortDirection;
    }

    // Calculate Pagination skip
    const skip = (page - 1) * limit;

    // Run queries concurrently
    const [items, totalItems] = await Promise.all([
      Template.find(query).sort(sortOptions).skip(skip).limit(limit).lean(),
      Template.countDocuments(query),
    ]);

    return NextResponse.json({
      success: true,
      message: "Templates retrieved successfully.",
      data: items,
      meta: {
        page,
        limit,
        total: totalItems,
      },
    });
  } catch (error: any) {
    console.error("GET items error:", error);
    return NextResponse.json(
      { success: false, message: "Something went wrong fetching templates." },
      { status: 500 }
    );
  }
}

// POST endpoint to allow admins to create new templates (CRUD requirement)
export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const data = await req.json();

    if (!data.title || !data.description || !data.category || !data.prompt) {
      return NextResponse.json(
        { success: false, message: "Required fields (title, description, category, prompt) are missing." },
        { status: 400 }
      );
    }

    // Default admin association (in real scenario, extract from session)
    let admin = await User.findOne({ role: "ADMIN" });
    if (!admin) {
      admin = await User.create({
        name: "Workspace Admin",
        email: "admin@writeflow.com",
        password: await require("bcryptjs").hash("123456", 10),
        role: "ADMIN",
        plan: "Team",
        status: "Active",
      });
    }

    const template = await Template.create({
      ...data,
      createdBy: admin._id,
      rating: 5.0, // Initial ratings
      usageCount: 0,
    });

    return NextResponse.json(
      { success: true, message: "Template created successfully!", data: template },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST template error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create template." },
      { status: 500 }
    );
  }
}
