"use client";

import * as React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { 
  LucideSearch, LucideStar, LucideZap, LucideSlidersHorizontal, 
  LucideSparkles, LucideChevronLeft, LucideChevronRight, LucideArrowLeft 
} from "lucide-react";

interface TemplateItem {
  _id: string;
  title: string;
  description: string;
  image?: string;
  category: "Blog" | "Social Media" | "Email" | "Ad Copy";
  rating: number;
  usageCount: number;
}

export default function ExplorePage() {
  const { data: session } = useSession();
  
  // API Query States
  const [templates, setTemplates] = React.useState<TemplateItem[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [selectedCategory, setSelectedCategory] = React.useState<string>("All");
  const [selectedRating, setSelectedRating] = React.useState<number>(0);
  const [sortBy, setSortBy] = React.useState<string>("Most Popular");
  
  // Pagination States
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [totalPages, setTotalPages] = React.useState<number>(1);
  const limit = 12; // 12 items per page requirement

  // Fetch templates when query states change
  const fetchTemplates = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search: searchQuery,
        category: selectedCategory === "All" ? "" : selectedCategory,
        rating: selectedRating.toString(),
        sort: sortBy,
        page: currentPage.toString(),
        limit: limit.toString(),
      });

      const res = await fetch(`/api/items?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setTemplates(data.data);
        setTotalPages(Math.ceil(data.meta.total / limit) || 1);
      }
    } catch (error) {
      console.error("Error loading templates:", error);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCategory, selectedRating, sortBy, currentPage]);

  React.useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  // Reset page to 1 when filters are changed
  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
  };

  const handleRatingChange = (rate: number) => {
    setSelectedRating(rate);
    setCurrentPage(1);
  };

  const handleSortChange = (sortVal: string) => {
    setSortBy(sortVal);
    setCurrentPage(1);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchTemplates();
  };

  return (
    <div className="min-h-screen bg-zinc-50/50 dark:bg-black py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        
        {/* Sticky Header Return Link */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200/50 dark:border-zinc-800/50 pb-6">
          <div className="space-y-1.5 text-left">
            <Link 
              href="/" 
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground mb-2"
            >
              <LucideArrowLeft className="h-3.5 w-3.5" />
              Return to Landing
            </Link>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
              <LucideSparkles className="h-7 w-7 text-primary" />
              Explore AI Blueprints
            </h1>
            <p className="text-sm text-muted-foreground">
              Select a preconfigured template blueprint to trigger content agents.
            </p>
          </div>
          
          {/* Editor Redirect / Dashboard Link if logged in */}
          {session && (
            <Link
              href="/dashboard/user/documents"
              className="rounded-lg bg-zinc-900 dark:bg-zinc-800 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-800 hover:shadow-md transition-all self-start sm:self-auto"
            >
              My Documents
            </Link>
          )}
        </div>

        {/* ----------------- Filter Tools Bar ----------------- */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 items-center">
          
          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="lg:col-span-2 relative">
            <input
              type="text"
              placeholder="Search by template name or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background pl-10 pr-4 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
            />
            <LucideSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          </form>

          {/* Sorting Dropdown */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background px-3 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer text-foreground appearance-none"
            >
              <option value="Most Popular">Sort: Most Popular</option>
              <option value="Newest">Sort: Newest</option>
              <option value="Highest Rated">Sort: Highest Rated</option>
            </select>
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400 text-[10px] font-bold">
              ▼
            </div>
          </div>

          {/* Rating filter selector */}
          <div className="relative">
            <select
              value={selectedRating}
              onChange={(e) => handleRatingChange(parseFloat(e.target.value))}
              className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background px-3 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer text-foreground appearance-none"
            >
              <option value={0}>Filters: All Ratings</option>
              <option value={4}>Rating: 4★ & Above</option>
              <option value={3}>Rating: 3★ & Above</option>
            </select>
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400 text-[10px] font-bold">
              ▼
            </div>
          </div>

        </div>

        {/* Category Tabs list */}
        <div className="flex flex-wrap gap-2 border-b border-zinc-200/50 dark:border-zinc-800/50 pb-4 justify-start">
          {["All", "Blog", "Social Media", "Email", "Ad Copy"].map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedCategory === cat
                  ? "bg-primary text-primary-foreground shadow"
                  : "border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900/60 text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* ----------------- Template Grid List ----------------- */}
        {loading ? (
          
          // PULSING SKELETON LOADER GRID (4 columns)
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <div 
                key={i} 
                className="glass-panel rounded-xl overflow-hidden shadow border border-zinc-200/50 dark:border-zinc-800/50 flex flex-col h-[350px] animate-pulse"
              >
                <div className="h-36 bg-zinc-200/60 dark:bg-zinc-900/60 w-full" />
                <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="h-4 bg-zinc-200/60 dark:bg-zinc-900/60 w-3/4 rounded" />
                    <div className="h-3 bg-zinc-200/60 dark:bg-zinc-900/60 w-full rounded" />
                    <div className="h-3 bg-zinc-200/60 dark:bg-zinc-900/60 w-5/6 rounded" />
                  </div>
                  <div className="h-8 bg-zinc-200/60 dark:bg-zinc-900/60 w-full rounded" />
                </div>
              </div>
            ))}
          </div>

        ) : templates.length > 0 ? (
          
          // ACTUAL RESULTS GRID (4 columns)
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {templates.map((tmpl) => (
              <div 
                key={tmpl._id} 
                className="glass-panel rounded-xl overflow-hidden shadow-md flex flex-col h-[350px] border border-zinc-200/50 dark:border-zinc-800/50 transition-all hover:scale-[1.01] text-left hover:shadow-xl group"
              >
                {/* Header Banner representing category colors */}
                <div className="h-36 bg-gradient-to-br from-primary/5 to-indigo-500/10 flex items-center justify-center p-4 relative border-b border-zinc-100 dark:border-zinc-900">
                  <span className="absolute top-3 left-3 bg-primary/10 text-primary text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                    {tmpl.category}
                  </span>
                  
                  {/* Icon representation depending on category */}
                  {tmpl.category === "Blog" && <div className="h-10 w-10 text-primary/70 font-bold text-3xl">📝</div>}
                  {tmpl.category === "Social Media" && <div className="h-10 w-10 text-primary/70 font-bold text-3xl">📱</div>}
                  {tmpl.category === "Email" && <div className="h-10 w-10 text-primary/70 font-bold text-3xl">✉️</div>}
                  {tmpl.category === "Ad Copy" && <div className="h-10 w-10 text-primary/70 font-bold text-3xl">📢</div>}
                </div>

                {/* Card Details */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-foreground line-clamp-1">{tmpl.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {tmpl.description}
                    </p>
                  </div>

                  {/* Metadata and trigger button */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground font-medium">
                      <div className="flex items-center gap-0.5 text-yellow-500">
                        <LucideStar className="h-3.5 w-3.5 fill-current" />
                        <span className="font-semibold text-foreground ml-0.5">{tmpl.rating.toFixed(1)}</span>
                      </div>
                      <span>{tmpl.usageCount.toLocaleString()} uses</span>
                    </div>

                    <Link
                      href={`/explore/${tmpl._id}`}
                      className="w-full text-center block rounded-lg bg-zinc-100 dark:bg-zinc-900 py-2 text-xs font-bold text-foreground hover:bg-primary hover:text-primary-foreground hover:shadow transition-all cursor-pointer"
                    >
                      Use Template
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

        ) : (
          
          // EMPTY STATE SCREEN
          <div className="glass-panel text-center py-16 px-4 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800">
            <div className="h-12 w-12 rounded-full bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center mx-auto mb-4">
              <LucideSearch className="h-6 w-6 text-zinc-400" />
            </div>
            <h3 className="text-base font-bold text-foreground">No blueprints found</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
              We couldn't find any templates matching "{searchQuery}". Try refining your search query or selecting a different category.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
                setSelectedRating(0);
              }}
              className="mt-4 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow hover:bg-primary/95 transition-all cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>

        )}

        {/* ----------------- Pagination Controller Footer ----------------- */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-zinc-200/50 dark:border-zinc-800/50 pt-6">
            <span className="text-xs text-muted-foreground">
              Page <span className="font-semibold text-foreground">{currentPage}</span> of{" "}
              <span className="font-semibold text-foreground">{totalPages}</span>
            </span>

            <div className="flex gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                className="flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background h-9 w-9 text-foreground hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all disabled:opacity-40 cursor-pointer"
                aria-label="Previous Page"
              >
                <LucideChevronLeft className="h-4.5 w-4.5" />
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                className="flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background h-9 w-9 text-foreground hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all disabled:opacity-40 cursor-pointer"
                aria-label="Next Page"
              >
                <LucideChevronRight className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
