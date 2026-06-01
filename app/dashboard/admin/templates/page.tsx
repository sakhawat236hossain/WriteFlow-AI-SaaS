"use client";

import * as React from "react";
import { 
  LucideLayoutGrid, LucidePlus, LucideSearch, LucidePenTool, 
  LucideTrash, LucideX, LucideCheckCircle2, LucideShieldAlert, 
  LucideArrowRight, LucideStar, LucideZap 
} from "lucide-react";

interface TemplateItem {
  _id: string;
  title: string;
  category: "Blog" | "Social Media" | "Email" | "Ad Copy";
  rating: number;
  usageCount: number;
  description: string;
  prompt: string;
  sampleOutput?: string;
}

export default function ManageTemplatesPage() {
  // Page items states
  const [templates, setTemplates] = React.useState<TemplateItem[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [searchQuery, setSearchQuery] = React.useState<string>( "");
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = React.useState<boolean>(false);
  const [editingTemplate, setEditingTemplate] = React.useState<TemplateItem | null>(null);
  
  // Forms fields
  const [formTitle, setFormTitle] = React.useState<string>("");
  const [formCategory, setFormCategory] = React.useState<"Blog" | "Social Media" | "Email" | "Ad Copy">("Blog");
  const [formDescription, setFormDescription] = React.useState<string>("");
  const [formPrompt, setFormPrompt] = React.useState<string>("");
  const [formSampleOutput, setFormSampleOutput] = React.useState<string>("");

  // Indicators states
  const [formLoading, setFormLoading] = React.useState<boolean>(false);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const fetchTemplates = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/items?search=${searchQuery}&limit=100`);
      const data = await res.json();
      if (data.success) {
        setTemplates(data.data);
      }
    } catch (err) {
      console.error("Failed to load templates:", err);
    } finally {
      setLoading(false);
    }
  }, [searchQuery]);

  React.useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTemplates();
  };

  const handleOpenAddModal = () => {
    setEditingTemplate(null);
    setFormTitle("");
    setFormCategory("Blog");
    setFormDescription("");
    setFormPrompt("");
    setFormSampleOutput("");
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (tmpl: TemplateItem) => {
    setEditingTemplate(tmpl);
    setFormTitle(tmpl.title);
    setFormCategory(tmpl.category);
    setFormDescription(tmpl.description);
    setFormPrompt(tmpl.prompt);
    setFormSampleOutput(tmpl.sampleOutput || "");
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  // Create or Update submit pipeline
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!formTitle.trim() || !formDescription.trim() || !formPrompt.trim()) {
      setErrorMsg("Please fill in all required fields (title, description, prompt).");
      return;
    }

    setFormLoading(true);

    const payload = {
      title: formTitle,
      category: formCategory,
      description: formDescription,
      prompt: formPrompt,
      sampleOutput: formSampleOutput,
    };

    try {
      const url = editingTemplate ? `/api/items/${editingTemplate._id}` : "/api/items";
      const method = editingTemplate ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.message || "Operation failed.");
      } else {
        setSuccessMsg(
          editingTemplate 
            ? "AI Template updated successfully!" 
            : "New AI Template registered and pre-seeded successfully!"
        );
        fetchTemplates();
        setIsModalOpen(false);
        setTimeout(() => setSuccessMsg(null), 2000);
      }
    } catch (err) {
      setErrorMsg("A network error occurred. Please try again.");
    } finally {
      setFormLoading(false);
    }
  };

  // Deletion Pipeline
  const handleDeleteTemplate = async (id: string) => {
    if (!confirm("Are you sure you want to delete this AI Template? This will remove it from the public Explore page.")) return;

    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch(`/api/items/${id}`, { method: "DELETE" });
      const data = await res.json();

      if (data.success) {
        setSuccessMsg("AI Template successfully deleted.");
        fetchTemplates();
        setTimeout(() => setSuccessMsg(null), 2000);
      } else {
        setErrorMsg(data.message || "Deletion failed.");
      }
    } catch (err) {
      setErrorMsg("A network error occurred.");
    }
  };

  return (
    <div className="space-y-6 text-left max-w-7xl">
      
      {/* ----------------- Header ----------------- */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200/50 dark:border-zinc-800/50 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
            <LucideLayoutGrid className="h-7 w-7 text-primary" />
            Manage Content Templates
          </h1>
          <p className="text-xs text-muted-foreground">
            Configure system AI templates, customize operational prompts, pre-seed sample outputs, and delete blueprints.
          </p>
        </div>

        {/* Add new template trigger */}
        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow hover:bg-primary/95 transition-all cursor-pointer self-start sm:self-auto"
        >
          <LucidePlus className="h-4 w-4" />
          Add AI Template
        </button>
      </div>

      {/* Action alerts */}
      {successMsg && (
        <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs text-emerald-600 dark:text-emerald-400 font-semibold animate-fade-in">
          <LucideCheckCircle2 className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="flex items-center gap-2 rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive font-semibold">
          <LucideShieldAlert className="h-4.5 w-4.5 text-destructive shrink-0" />
          {errorMsg}
        </div>
      )}

      {/* ----------------- Toolbar ----------------- */}
      <div className="flex items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search templates by title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background pl-9 pr-4 py-2.5 text-xs outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
          />
          <LucideSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
        </form>
        <div className="hidden sm:block text-xs font-semibold text-muted-foreground">
          {templates.length} Blueprints Active
        </div>
      </div>

      {/* ----------------- Templates Table ----------------- */}
      {loading ? (
        
        // TABLE PULSING SKELETON PLACEHOLDERS
        <div className="glass-panel rounded-xl overflow-hidden border border-zinc-200/50 dark:border-zinc-800/50 shadow animate-pulse">
          <div className="bg-zinc-50 dark:bg-zinc-900/40 h-11 w-full" />
          <div className="p-4 space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex gap-4 items-center">
                <div className="h-4 bg-zinc-200/60 dark:bg-zinc-900/60 w-1/4 rounded" />
                <div className="h-4 bg-zinc-200/60 dark:bg-zinc-900/60 w-1/12 rounded" />
                <div className="h-4 bg-zinc-200/60 dark:bg-zinc-900/60 w-1/12 rounded" />
                <div className="h-4 bg-zinc-200/60 dark:bg-zinc-900/60 w-1/12 rounded" />
                <div className="h-4 bg-zinc-200/60 dark:bg-zinc-900/60 w-1/3 rounded" />
                <div className="h-4 bg-zinc-200/60 dark:bg-zinc-900/60 w-1/12 rounded" />
              </div>
            ))}
          </div>
        </div>

      ) : templates.length > 0 ? (
        
        // TEMPLATES DIRECTORY TABLE
        <div className="glass-panel rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow overflow-x-auto">
          <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-800 text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-900/40">
              <tr>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-zinc-500 text-left">Blueprint Title</th>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-zinc-500 text-left w-24">Category</th>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-zinc-500 text-left w-24">Rating</th>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-zinc-500 text-left w-28">Usage Audits</th>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-zinc-500 text-left">Description</th>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-zinc-500 text-right w-32">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/50 dark:divide-zinc-800/50 bg-background/30">
              {templates.map((item) => (
                <tr key={item._id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10 transition-all">
                  
                  <td className="px-6 py-4 whitespace-nowrap text-left font-bold text-foreground truncate max-w-xs">
                    {item.title}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-left">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-primary/5 text-primary">
                      {item.category}
                    </span>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-left font-bold text-yellow-500 flex items-center gap-0.5 mt-2.5">
                    <LucideStar className="h-3.5 w-3.5 fill-current" />
                    {item.rating.toFixed(1)}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-left text-muted-foreground font-mono">
                    {item.usageCount.toLocaleString()} uses
                  </td>

                  <td className="px-6 py-4 text-left text-muted-foreground truncate max-w-xs">
                    {item.description}
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenEditModal(item)}
                        className="p-1.5 rounded bg-zinc-100 dark:bg-zinc-900 text-foreground hover:bg-primary hover:text-primary-foreground transition-all cursor-pointer"
                        title="Edit Template details"
                      >
                        <LucidePenTool className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteTemplate(item._id)}
                        className="p-1.5 rounded bg-zinc-100 dark:bg-zinc-900 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all cursor-pointer"
                        title="Delete template"
                      >
                        <LucideTrash className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>

      ) : (
        
        // EMPTY STATE BLUEPRINTS
        <div className="glass-panel py-16 px-4 text-center rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800">
          <div className="h-12 w-12 rounded-full bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center mx-auto mb-4">
            <LucideLayoutGrid className="h-6 w-6 text-zinc-400" />
          </div>
          <h3 className="text-base font-bold text-foreground">No blueprints registered</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
            We couldn't find any templates matching your search keywords. Click Add Template to register a fresh one.
          </p>
        </div>

      )}

      {/* ----------------- Add/Edit Template Dialog Modal ----------------- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          
          {/* Backdrop mask */}
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          />

          {/* Modal Box */}
          <div className="glass-panel relative w-full max-w-xl rounded-2xl p-6 shadow-2xl border border-zinc-200/60 dark:border-zinc-800/60 bg-background z-10 max-h-[90vh] overflow-y-auto animate-fade-in-top text-left">
            
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h3 className="text-base font-bold text-foreground flex items-center gap-1.5">
                <LucideZap className="h-4.5 w-4.5 text-primary fill-current" />
                {editingTemplate ? "Edit AI Template Blueprint" : "Register New AI Template"}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="flex h-7 w-7 items-center justify-center border rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
              >
                <LucideX className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="tmpl-title" className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                    Blueprint Title *
                  </label>
                  <input
                    id="tmpl-title"
                    type="text"
                    placeholder="e.g. cold-pitch-email-generator"
                    disabled={formLoading}
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background/50 px-3 py-2 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div>
                  <label htmlFor="tmpl-cat" className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                    Category Group *
                  </label>
                  <select
                    id="tmpl-cat"
                    value={formCategory}
                    disabled={formLoading}
                    onChange={(e) => setFormCategory(e.target.value as any)}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background px-3 py-2 text-xs font-semibold cursor-pointer outline-none focus:border-primary"
                  >
                    <option value="Blog">Blog</option>
                    <option value="Social Media">Social Media</option>
                    <option value="Email">Email</option>
                    <option value="Ad Copy">Ad Copy</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="tmpl-desc" className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Short Description (Catalog subtitle) *
                </label>
                <textarea
                  id="tmpl-desc"
                  rows={2}
                  placeholder="Summarise what this template does in 2 lines..."
                  disabled={formLoading}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background/50 px-3 py-2 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label htmlFor="tmpl-prompt" className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center justify-between">
                  <span>System prompt instructions *</span>
                  <span className="text-[8px] text-primary lowercase font-semibold">use {`{topic}`}, {`{tone}`}, {`{audience}`} placeholders</span>
                </label>
                <textarea
                  id="tmpl-prompt"
                  rows={4}
                  placeholder="e.g. Write a cold outreach email about {topic} in a {tone} tone for {audience}..."
                  disabled={formLoading}
                  value={formPrompt}
                  onChange={(e) => setFormPrompt(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background/50 px-3 py-2 text-xs font-mono outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label htmlFor="tmpl-sample" className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Sample pre-seeded Output Example
                </label>
                <textarea
                  id="tmpl-sample"
                  rows={3}
                  placeholder="Paste a high-quality example of AI generation output..."
                  disabled={formLoading}
                  value={formSampleOutput}
                  onChange={(e) => setFormSampleOutput(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background/50 px-3 py-2 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex gap-2 justify-end border-t pt-4 mt-6">
                <button
                  type="button"
                  disabled={formLoading}
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border px-4 py-2 text-xs font-bold hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow hover:bg-primary/95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {formLoading ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <>
                      Save Blueprint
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
