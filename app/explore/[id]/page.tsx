"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { 
  LucideStar, LucideZap, LucideArrowLeft, LucideCheck, 
  LucidePlus, LucideMessageSquare, LucideSparkles, LucideCalendar 
} from "lucide-react";

interface TemplateItem {
  _id: string;
  title: string;
  description: string;
  category: "Blog" | "Social Media" | "Email" | "Ad Copy";
  rating: number;
  usageCount: number;
  prompt: string;
  sampleOutput?: string;
}

interface ReviewItem {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  userId: {
    name: string;
    avatar: string;
  };
}

export default function TemplateDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const { data: session } = useSession();
  const templateId = params.id as string;

  // Page States
  const [template, setTemplate] = React.useState<TemplateItem | null>(null);
  const [reviews, setReviews] = React.useState<ReviewItem[]>([]);
  const [related, setRelated] = React.useState<TemplateItem[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  
  // Write Review Form States
  const [userRating, setUserRating] = React.useState<number>(5);
  const [userComment, setUserComment] = React.useState<string>("");
  const [reviewLoading, setReviewLoading] = React.useState<boolean>(false);
  const [reviewSuccess, setReviewSuccess] = React.useState<string | null>(null);
  const [reviewError, setReviewError] = React.useState<string | null>(null);

  const fetchData = React.useCallback(async () => {
    setLoading(true);
    try {
      // 1. Fetch template details
      const templateRes = await fetch(`/api/items/${templateId}`);
      const templateData = await templateRes.json();
      
      if (!templateData.success) {
        router.push("/explore");
        return;
      }
      setTemplate(templateData.data);

      // 2. Fetch template reviews
      const reviewsRes = await fetch(`/api/reviews/item/${templateId}`);
      const reviewsData = await reviewsRes.json();
      if (reviewsData.success) {
        setReviews(reviewsData.data);
      }

      // 3. Fetch related templates (all under the same category but excluding this one)
      const relatedRes = await fetch(`/api/items?category=${templateData.data.category}&limit=5`);
      const relatedData = await relatedRes.json();
      if (relatedData.success) {
        const filtered = relatedData.data.filter((item: TemplateItem) => item._id !== templateId).slice(0, 4);
        setRelated(filtered);
      }

    } catch (error) {
      console.error("Error loading template details:", error);
    } finally {
      setLoading(false);
    }
  }, [templateId, router]);

  React.useEffect(() => {
    if (templateId) {
      fetchData();
    }
  }, [templateId, fetchData]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError(null);
    setReviewSuccess(null);

    if (!session) {
      setReviewError("You must be logged in to leave a review.");
      return;
    }

    if (!userComment || userComment.trim().length < 5) {
      setReviewError("Please enter a comment at least 5 characters long.");
      return;
    }

    setReviewLoading(true);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemId: templateId,
          rating: userRating,
          comment: userComment,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setReviewError(result.message || "Failed to post review.");
      } else {
        setReviewSuccess(result.message);
        setUserComment("");
        // Reload reviews list
        const reviewsRes = await fetch(`/api/reviews/item/${templateId}`);
        const reviewsData = await reviewsRes.json();
        if (reviewsData.success) {
          setReviews(reviewsData.data);
        }
      }
    } catch (err) {
      setReviewError("A network error occurred. Please try again.");
    } finally {
      setReviewLoading(false);
    }
  };

  // Helper descriptions depending on template category
  const getSuitabilityDetails = (cat: string) => {
    switch (cat) {
      case "Blog":
        return {
          for: "Drafting complete, rich SEO articles, outline structures, and keyword planners.",
          suited: "SEO Marketers, Digital bloggers, brand creators, and corporate communications coordinators."
        };
      case "Social Media":
        return {
          for: "Building thought-leadership captions, LinkedIn hooks, viral paragraphs, or trendy lifestyle reels outlines.",
          suited: "SMM Specialists, brand ambassadors, startup founders, and personal branding creators."
        };
      case "Email":
        return {
          for: "Generating subject line hooks, high-conversion cold pitches, or structured company broadcasters updates.",
          suited: "B2B Outreach reps, account executives, email copywriters, and CRM marketing specialists."
        };
      case "Ad Copy":
        return {
          for: "Crafting click-worthy headlines, Facebook AIDA variants, or Google search ad description blocks.",
          suited: "Paid acquisition leads, eCommerce growth marketers, digital agencies, and copy specialists."
        };
      default:
        return {
          for: "Autogenerating professional copy templates customized for targeted conversion.",
          suited: "Content editors, writers, and branding squads."
        };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50/50 dark:bg-black py-16 px-4 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
          <p className="text-sm font-semibold text-muted-foreground">Loading template specifications...</p>
        </div>
      </div>
    );
  }

  if (!template) return null;
  const suitability = getSuitabilityDetails(template.category);

  return (
    <div className="min-h-screen bg-zinc-50/50 dark:bg-black py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-8">
        
        {/* Header Breadcrumbs Return link */}
        <div className="flex items-center justify-between border-b border-zinc-200/50 dark:border-zinc-800/50 pb-6">
          <div className="space-y-1.5 text-left">
            <Link 
              href="/explore" 
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              <LucideArrowLeft className="h-3.5 w-3.5" />
              Return to Explore
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">{template.title}</h1>
            <p className="text-sm text-muted-foreground max-w-xl">{template.description}</p>
          </div>

          {/* Use Template CTA */}
          <Link
            href={session ? `/dashboard/user/editor/new?templateId=${template._id}` : "/login"}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-5 py-2.5 text-xs font-extrabold text-primary-foreground shadow hover:bg-primary/95 transition-all cursor-pointer self-start"
          >
            Use Template
            <LucideZap className="h-4 w-4 fill-current" />
          </Link>
        </div>

        {/* ----------------- Details Main Grid ----------------- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Column Left/Middle (2/3 width) */}
          <div className="md:col-span-2 space-y-6">
            
            {/* 1. Overview */}
            <div className="glass-panel rounded-xl p-6 shadow-md border border-zinc-200/50 dark:border-zinc-800/50 space-y-4 text-left">
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                📂 Template Overview
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-lg bg-zinc-50 dark:bg-zinc-950/40 p-4 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary">What it is for</span>
                  <p className="text-xs text-muted-foreground leading-relaxed">{suitability.for}</p>
                </div>
                <div className="rounded-lg bg-zinc-50 dark:bg-zinc-950/40 p-4 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary">Best Suited To</span>
                  <p className="text-xs text-muted-foreground leading-relaxed">{suitability.suited}</p>
                </div>
              </div>
            </div>

            {/* 2. Sample Output Box */}
            <div className="glass-panel rounded-xl p-6 shadow-md border border-zinc-200/50 dark:border-zinc-800/50 space-y-4 text-left">
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                👁️ Sample AI-Generated Output
              </h3>
              <div className="rounded-xl border border-zinc-200/60 dark:border-zinc-850 bg-zinc-950 text-zinc-50 p-5 font-mono text-xs leading-relaxed max-h-[300px] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-4">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Draft Output Console</span>
                  <span className="text-[10px] text-emerald-500 font-bold uppercase flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Success
                  </span>
                </div>
                <div className="whitespace-pre-line text-left text-zinc-300">
                  {template.sampleOutput || "No sample output seeded. Start drafting to compile outputs."}
                </div>
              </div>
            </div>

            {/* 3. Reviews & Ratings Module */}
            <div className="glass-panel rounded-xl p-6 shadow-md border border-zinc-200/50 dark:border-zinc-800/50 space-y-6 text-left">
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                💬 User Ratings & Feedback ({reviews.length})
              </h3>

              {/* Loop Reviews */}
              {reviews.length > 0 ? (
                <div className="divide-y divide-zinc-200/50 dark:divide-zinc-800/50 space-y-4">
                  {reviews.map((rev) => (
                    <div key={rev._id} className="pt-4 first:pt-0 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full bg-zinc-300 dark:bg-zinc-800 flex items-center justify-center text-xs font-bold font-mono">
                            {rev.userId.name.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <h5 className="text-xs font-bold text-foreground">{rev.userId.name}</h5>
                            <div className="flex items-center gap-1 mt-0.5">
                              {[...Array(5)].map((_, i) => (
                                <LucideStar 
                                  key={i} 
                                  className={`h-3 w-3 ${i < rev.rating ? "fill-yellow-500 text-yellow-500" : "text-zinc-300"}`} 
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <LucideCalendar className="h-3 w-3" />
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground pl-10 leading-relaxed">
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground italic text-center py-4 bg-zinc-50 dark:bg-zinc-950/20 rounded-lg">
                  There are no approved reviews for this template yet. Be the first to rate it!
                </p>
              )}

              <hr className="border-zinc-200 dark:border-zinc-800" />

              {/* Write Review Form */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-primary">Write a Review</h4>
                
                {reviewError && (
                  <div className="flex items-start gap-3 rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive">
                    <span>{reviewError}</span>
                  </div>
                )}
                {reviewSuccess && (
                  <div className="flex items-start gap-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs text-emerald-600 dark:text-emerald-400">
                    <span>{reviewSuccess}</span>
                  </div>
                )}

                {session ? (
                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    {/* Stars Select Button Row */}
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                        Select Rating (Stars)
                      </label>
                      <div className="flex gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setUserRating(star)}
                            className="text-yellow-500 focus:outline-none cursor-pointer"
                          >
                            <LucideStar 
                              className={`h-6 w-6 ${star <= userRating ? "fill-yellow-500" : "text-zinc-300 dark:text-zinc-700"}`} 
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="comment" className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                        Your Feedback Comment
                      </label>
                      <textarea
                        id="comment"
                        disabled={reviewLoading}
                        rows={3}
                        placeholder="Write a brief comment about this AI blueprint performance..."
                        value={userComment}
                        onChange={(e) => setUserComment(e.target.value)}
                        className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background/50 px-3 py-2 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={reviewLoading}
                      className="rounded-lg bg-zinc-900 dark:bg-zinc-800 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-800 transition-all disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {reviewLoading ? (
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      ) : (
                        <>
                          Post Review
                          <LucidePlus className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <p className="text-xs text-muted-foreground bg-zinc-100 dark:bg-zinc-900/60 p-3 rounded-lg text-center">
                    Please{" "}
                    <Link href="/login" className="font-semibold text-primary hover:underline">
                      sign in
                    </Link>{" "}
                    to leave a review on this template.
                  </p>
                )}
              </div>

            </div>

          </div>

          {/* Column Right (1/3 width) - Specifications details */}
          <div className="space-y-6">
            
            {/* Specifications Card */}
            <div className="glass-panel rounded-xl p-6 shadow-md border border-zinc-200/50 dark:border-zinc-800/50 space-y-4 text-left">
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                ⚙️ Key Specifications
              </h3>
              
              <div className="space-y-3.5 text-xs">
                
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground font-semibold">Category</span>
                  <span className="font-bold text-foreground">{template.category}</span>
                </div>

                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground font-semibold">AI Model Used</span>
                  <span className="font-bold text-primary flex items-center gap-1">
                    <LucideZap className="h-3.5 w-3.5 fill-current" />
                    Claude / Gemini
                  </span>
                </div>

                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground font-semibold">Estimated Length</span>
                  <span className="font-bold text-foreground">300 - 800 words</span>
                </div>

                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground font-semibold">Available Tones</span>
                  <span className="font-bold text-foreground">Formal, Casual, Persuasive</span>
                </div>

                <div className="flex justify-between pb-1">
                  <span className="text-muted-foreground font-semibold">Global Usage</span>
                  <span className="font-bold text-foreground">{template.usageCount.toLocaleString()} times</span>
                </div>

              </div>

              <Link
                href={session ? `/dashboard/user/editor/new?templateId=${template._id}` : "/login"}
                className="w-full text-center block rounded-lg bg-primary py-2.5 text-xs font-bold text-primary-foreground shadow hover:bg-primary/95 transition-all cursor-pointer"
              >
                Launch Drafting Agent
              </Link>
            </div>

          </div>

        </div>

        {/* ----------------- Related Templates Row ----------------- */}
        {related.length > 0 && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-left text-foreground flex items-center gap-2">
              📂 Similar AI Blueprints
            </h3>
            
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <div 
                  key={item._id} 
                  className="glass-panel rounded-xl overflow-hidden shadow-md flex flex-col h-[280px] border border-zinc-200/50 dark:border-zinc-800/50 text-left transition-all hover:scale-[1.01] bg-background/55"
                >
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      <span className="bg-primary/10 text-primary text-[9px] font-bold px-2 py-0.5 rounded-full inline-block">
                        {item.category}
                      </span>
                      <h4 className="text-sm font-bold text-foreground line-clamp-1">{item.title}</h4>
                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                        <div className="flex items-center gap-0.5 text-yellow-500">
                          <LucideStar className="h-3 w-3 fill-current" />
                          <span className="font-semibold text-foreground ml-0.5">{item.rating.toFixed(1)}</span>
                        </div>
                        <span>{item.usageCount.toLocaleString()} uses</span>
                      </div>
                      <Link
                        href={`/explore/${item._id}`}
                        className="w-full text-center block rounded-lg bg-zinc-100 dark:bg-zinc-900 py-1.5 text-xs font-bold hover:bg-primary hover:text-primary-foreground transition-all cursor-pointer"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
