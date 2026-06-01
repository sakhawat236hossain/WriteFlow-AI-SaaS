"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  LucideFileText, LucidePlus, LucideSearch, LucideMoreVertical, 
  LucideTrash, LucidePenTool, LucideFileSignature, LucideChevronLeft, 
  LucideChevronRight, LucideCheck, LucideSparkles 
} from "lucide-react";

interface DocumentItem {
  _id: string;
  title: string;
  category: "Blog" | "Social Media" | "Email" | "Ad Copy";
  status: "Draft" | "Published" | "Archived";
  updatedAt: string;
}

export default function MyDocumentsPage() {
  const router = useRouter();
  
  // Table state controls
  const [documents, setDocuments] = React.useState<DocumentItem[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [selectedStatus, setSelectedStatus] = React.useState<string>("All");
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [totalPages, setTotalPages] = React.useState<number>(1);
  const limit = 8;

  // Create Modal state controls
  const [isModalOpen, setIsModalOpen] = React.useState<boolean>(false);
  const [newTitle, setNewTitle] = React.useState<string>("");
  const [newCategory, setNewCategory] = React.useState<string>("Blog");
  const [createLoading, setCreateLoading] = React.useState<boolean>(false);
  const [createError, setCreateError] = React.useState<string | null>(null);

  const fetchDocuments = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search: searchQuery,
        status: selectedStatus === "All" ? "" : selectedStatus,
        page: currentPage.toString(),
        limit: limit.toString(),
      });

      const res = await fetch(`/api/documents?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setDocuments(data.data);
        setTotalPages(Math.ceil(data.meta.total / limit) || 1);
      }
    } catch (error) {
      console.error("Error loading documents:", error);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedStatus, currentPage]);

  React.useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const handleStatusChange = (status: string) => {
    setSelectedStatus(status);
    setCurrentPage(1);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchDocuments();
  };

  // Trash Document Handler
  const handleDeleteDocument = async (id: string) => {
    if (!confirm("Are you sure you want to delete this document?")) return;

    try {
      const res = await fetch(`/api/documents/${id}`, { method: "DELETE" });
      const data = await res.json();

      if (data.success) {
        // Refresh local cache
        fetchDocuments();
      }
    } catch (err) {
      console.error("Delete document failed:", err);
    }
  };

  // Create Document Submit
  const handleCreateDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    if (!newTitle.trim()) {
      setCreateError("Please enter a document title.");
      return;
    }

    setCreateLoading(true);

    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          category: newCategory,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setCreateError(data.message || "Failed to create document.");
      } else {
        setIsModalOpen(false);
        setNewTitle("");
        router.push(`/dashboard/user/editor/${data.data._id}`);
      }
    } catch (err) {
      setCreateError("Network error. Please try again.");
    } finally {
      setCreateLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-left relative h-full">
      
      {/* ----------------- Header bar ----------------- */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200/50 dark:border-zinc-800/50 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            My Workspace Documents
          </h1>
          <p className="text-xs text-muted-foreground">
            Plan, generate, edit, and publish your AI-supported drafts.
          </p>
        </div>

        {/* Start writing CTA button triggers modal */}
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow hover:bg-primary/95 transition-all cursor-pointer self-start sm:self-auto"
        >
          <LucidePlus className="h-4 w-4" />
          Create New Draft
        </button>
      </div>

      {/* ----------------- Filters Toolbar ----------------- */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Status Tabs */}
        <div className="flex gap-1.5 border border-zinc-200/60 dark:border-zinc-800/60 bg-background/50 rounded-lg p-1 self-start sm:self-auto overflow-x-auto max-w-full">
          {["All", "Draft", "Published", "Archived"].map((st) => (
            <button
              key={st}
              onClick={() => handleStatusChange(st)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                selectedStatus === st
                  ? "bg-zinc-100 dark:bg-zinc-800 text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Search Input Form */}
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-64">
          <input
            type="text"
            placeholder="Search by title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background pl-9 pr-4 py-2 text-xs outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
          />
          <LucideSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
        </form>

      </div>

      {/* ----------------- Documents Grid/Table List ----------------- */}
      {loading ? (
        
        // SKELETON LOADER GRID
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div 
              key={i} 
              className="glass-panel p-5 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 h-[120px] animate-pulse flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="h-4 bg-zinc-200/60 dark:bg-zinc-900/60 w-1/2 rounded" />
                <div className="h-3 bg-zinc-200/60 dark:bg-zinc-900/60 w-3/4 rounded" />
              </div>
              <div className="h-3 bg-zinc-200/60 dark:bg-zinc-900/60 w-1/4 rounded" />
            </div>
          ))}
        </div>

      ) : documents.length > 0 ? (
        
        // ACTUAL CONTENT GRID (4-column grid mapping elegant cards)
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {documents.map((doc) => (
            <div 
              key={doc._id}
              className="glass-panel p-5 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm hover:shadow hover:border-zinc-300 dark:hover:border-zinc-700/60 transition-all flex flex-col justify-between h-[130px] group relative"
            >
              
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 pr-6">
                  {/* Category label */}
                  <span className="text-[9px] font-bold uppercase tracking-wider text-primary bg-primary/5 px-2 py-0.5 rounded-full">
                    {doc.category}
                  </span>
                  
                  {/* Status Badge */}
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                    doc.status === "Published" 
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" 
                      : doc.status === "Archived"
                      ? "bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                      : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  }`}>
                    {doc.status}
                  </span>
                </div>

                <Link
                  href={`/dashboard/user/editor/${doc._id}`}
                  className="block text-sm font-bold text-foreground hover:text-primary transition-all line-clamp-1 truncate"
                >
                  {doc.title}
                </Link>
              </div>

              {/* Timestamp and action buttons */}
              <div className="flex items-center justify-between border-t border-zinc-100 dark:border-zinc-900/80 pt-3">
                <span className="text-[10px] text-muted-foreground">
                  Saved: {new Date(doc.updatedAt).toLocaleDateString()}
                </span>
                
                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/dashboard/user/editor/${doc._id}`}
                    className="p-1 rounded bg-zinc-100 dark:bg-zinc-900 text-foreground hover:bg-primary hover:text-primary-foreground transition-all cursor-pointer"
                    title="Edit Draft"
                  >
                    <LucidePenTool className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    onClick={() => handleDeleteDocument(doc._id)}
                    className="p-1 rounded bg-zinc-100 dark:bg-zinc-900 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all cursor-pointer"
                    title="Trash Document"
                  >
                    <LucideTrash className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>

      ) : (
        
        // EMPTY STATE PANEL
        <div className="glass-panel py-16 px-4 text-center rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800">
          <div className="h-12 w-12 rounded-full bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center mx-auto mb-4">
            <LucideFileText className="h-6 w-6 text-zinc-400" />
          </div>
          <h3 className="text-base font-bold text-foreground">You have no documents yet</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
            Get started by initializing a blank draft, or choose an AI blueprint template from the explore workspace directory.
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              onClick={() => setIsModalOpen(true)}
              className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow hover:bg-primary/95 transition-all cursor-pointer"
            >
              Start Blank Draft
            </button>
            <Link
              href="/explore"
              className="rounded-lg border px-4 py-2 text-xs font-bold hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all"
            >
              Use AI Template
            </Link>
          </div>
        </div>

      )}

      {/* ----------------- Pagination Controller ----------------- */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-zinc-200/50 dark:border-zinc-800/50 pt-5">
          <span className="text-xs text-muted-foreground">
            Page <span className="font-semibold text-foreground">{currentPage}</span> of{" "}
            <span className="font-semibold text-foreground">{totalPages}</span>
          </span>

          <div className="flex gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              className="flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background h-8 w-8 text-foreground hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all disabled:opacity-40 cursor-pointer"
            >
              <LucideChevronLeft className="h-4.5 w-4.5" />
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              className="flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background h-8 w-8 text-foreground hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all disabled:opacity-40 cursor-pointer"
            >
              <LucideChevronRight className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      )}

      {/* ----------------- Create Document Modal Popup ----------------- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          
          {/* Backdrop mask */}
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          />

          {/* Modal Card */}
          <div className="glass-panel relative w-full max-w-md rounded-2xl p-6 shadow-2xl border border-zinc-200/60 dark:border-zinc-800/60 bg-background z-10 animate-fade-in-top">
            
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h3 className="text-base font-bold text-foreground flex items-center gap-1.5">
                <LucideFileSignature className="h-4.5 w-4.5 text-primary" />
                Create New Document Draft
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="flex h-7 w-7 items-center justify-center border rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
              >
                <LucideX className="h-4 w-4" />
              </button>
            </div>

            {createError && (
              <div className="mb-4 rounded-lg bg-destructive/10 border border-destructive/20 p-2.5 text-xs text-destructive">
                <span>{createError}</span>
              </div>
            )}

            <form onSubmit={handleCreateDocument} className="space-y-4">
              
              <div>
                <label htmlFor="modal-title" className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Document Title
                </label>
                <input
                  id="modal-title"
                  type="text"
                  placeholder="e.g. Weekly SaaS Marketing Campaign"
                  disabled={createLoading}
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background/50 px-3 py-2 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label htmlFor="modal-category" className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Content Category Group
                </label>
                <select
                  id="modal-category"
                  value={newCategory}
                  disabled={createLoading}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background px-3 py-2 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
                >
                  <option value="Blog">Blog Posts</option>
                  <option value="Social Media">Social Captions</option>
                  <option value="Email">Email Newsletters</option>
                  <option value="Ad Copy">Advertising Copy</option>
                </select>
              </div>

              <div className="flex gap-2 justify-end border-t pt-4 mt-6">
                <button
                  type="button"
                  disabled={createLoading}
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border px-4 py-2 text-xs font-bold hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow hover:bg-primary/95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {createLoading ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <>
                      Create Outline
                      <LucideArrowRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
