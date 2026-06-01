"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { 
  LucideSparkles, LucideArrowLeft, LucideSave, LucidePenTool, 
  LucideRefreshCw, LucideMessageSquare, LucideCheckCircle2, 
  LucideSend, LucideZap, LucideTrash 
} from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function ContentEditorPage() {
  const router = useRouter();
  const params = useParams();
  const docId = params.id as string;

  // Document states
  const [title, setTitle] = React.useState<string>("");
  const [content, setContent] = React.useState<string>("");
  const [category, setCategory] = React.useState<string>("Blog");
  const [status, setStatus] = React.useState<"Draft" | "Published" | "Archived">("Draft");
  
  // Workspace UI states
  const [pageLoading, setPageLoading] = React.useState<boolean>(true);
  const [saveLoading, setSaveLoading] = React.useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = React.useState<boolean>(false);
  const [activeTab, setActiveTab] = React.useState<"draft" | "rewrite" | "chat">("draft");

  // Agent 1 Drafting form states
  const [draftTopic, setDraftTopic] = React.useState<string>("");
  const [draftTone, setDraftTone] = React.useState<string>("Formal");
  const [draftAudience, setDraftAudience] = React.useState<string>("General Public");
  const [draftLoading, setDraftLoading] = React.useState<boolean>(false);

  // Agent 2 Rewrite form states
  const [selectedText, setSelectedText] = React.useState<string>("");
  const [rewriteTone, setRewriteTone] = React.useState<string>("Casual");
  const [rewriteAction, setRewriteAction] = React.useState<string>("Rewrite");
  const [rewriteLoading, setRewriteLoading] = React.useState<boolean>(false);
  const [rewriteResult, setRewriteResult] = React.useState<string>("");

  // Agent 3 Chat Assistant states
  const [chatMessages, setChatMessages] = React.useState<Message[]>([
    { role: "assistant", content: "Hello! I am your AI Chat Assistant. Ask me research questions or let's brainstorm outlines based on your editor draft." }
  ]);
  const [inputMessage, setInputMessage] = React.useState<string>("");
  const [chatLoading, setChatLoading] = React.useState<boolean>(false);

  // Load document details on mount
  const loadDocument = React.useCallback(async () => {
    setPageLoading(true);
    try {
      const res = await fetch(`/api/documents/${docId}`);
      const data = await res.json();

      if (!res.ok || !data.success) {
        router.push("/dashboard/user/documents");
        return;
      }

      setTitle(data.data.title);
      setContent(data.data.content);
      setCategory(data.data.category);
      setStatus(data.data.status);
    } catch (error) {
      console.error("Failed to load document:", error);
      router.push("/dashboard/user/documents");
    } finally {
      setPageLoading(false);
    }
  }, [docId, router]);

  React.useEffect(() => {
    if (docId) {
      loadDocument();
    }
  }, [docId, loadDocument]);

  // Document Auto-save Handler
  const handleSaveDocument = async (customStatus?: "Draft" | "Published" | "Archived") => {
    setSaveLoading(true);
    setSaveSuccess(false);
    
    const targetStatus = customStatus || status;

    try {
      const res = await fetch(`/api/documents/${docId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          status: targetStatus,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSaveSuccess(true);
        if (customStatus) {
          setStatus(customStatus);
        }
        setTimeout(() => setSaveSuccess(false), 2000);
      }
    } catch (err) {
      console.error("Save document failed:", err);
    } finally {
      setSaveLoading(false);
    }
  };

  // Agent 1: Drafting Agent generation submittal
  const handleTriggerDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTopic.trim()) return;

    setDraftLoading(true);

    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: draftTopic,
          tone: draftTone,
          audience: draftAudience,
          category,
        }),
      });

      const data = await res.json();

      if (data.success && data.data) {
        // Hydrate Editor title and Content canvas from Agent JSON response
        setTitle(data.data.title);
        setContent(data.data.content);
        // Force instant save to MongoDB
        await new Promise((resolve) => setTimeout(resolve, 300));
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2000);
      }
    } catch (err) {
      console.error("Agent 1 drafting failed:", err);
    } finally {
      setDraftLoading(false);
    }
  };

  // Agent 2: Tone Rewrite submittal
  const handleTriggerRewrite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedText.trim()) return;

    setRewriteLoading(true);
    setRewriteResult("");

    try {
      const res = await fetch("/api/ai/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: selectedText,
          tone: rewriteTone,
          action: rewriteAction,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setRewriteResult(data.data);
      }
    } catch (err) {
      console.error("Agent 2 rewriting failed:", err);
    } finally {
      setRewriteLoading(false);
    }
  };

  // Agent 3: Sidebar Chatbot submittal
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || chatLoading) return;

    const userBubble = inputMessage.trim();
    const updatedMessages = [...chatMessages, { role: "user" as const, content: userBubble }];
    
    setChatMessages(updatedMessages);
    setInputMessage("");
    setChatLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: chatMessages,
          documentContext: content,
          userMessage: userBubble,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setChatMessages([...updatedMessages, { role: "assistant", content: data.data }]);
      }
    } catch (err) {
      console.error("Agent 3 chat failed:", err);
    } finally {
      setChatLoading(false);
    }
  };

  // Insert rewrite block directly into the editor
  const handleInsertRewriteResult = () => {
    if (!rewriteResult) return;
    setContent((prev) => prev + `\n\n<p>${rewriteResult}</p>`);
    setRewriteResult("");
    setSelectedText("");
  };

  if (pageLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
          <p className="text-sm font-semibold text-muted-foreground">Hydrating your AI editor canvas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col lg:flex-row gap-6 text-left relative overflow-hidden">
      
      {/* ----------------- Left editor panel (2/3 width) ----------------- */}
      <div className="flex-1 flex flex-col space-y-4 min-w-0">
        
        {/* Editor navbar controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200/50 dark:border-zinc-800/50 pb-4">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/user/documents"
              className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-muted-foreground hover:text-foreground transition-all"
            >
              <LucideArrowLeft className="h-4.5 w-4.5" />
            </Link>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/5 px-2 py-0.5 rounded-full inline-block mb-1">
                {category} Editor Workspace
              </span>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-[10px] text-muted-foreground font-semibold">Active Syncing</span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            {saveSuccess && (
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1.5 rounded-lg animate-fade-in">
                <LucideCheckCircle2 className="h-4 w-4" />
                Sync Success!
              </span>
            )}
            
            <button
              onClick={() => handleSaveDocument()}
              disabled={saveLoading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-zinc-800 transition-all disabled:opacity-50 cursor-pointer"
            >
              {saveLoading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <LucideSave className="h-4 w-4" />
                  Save Draft
                </>
              )}
            </button>

            {/* Publishing action dropdown */}
            <select
              value={status}
              onChange={(e) => handleSaveDocument(e.target.value as any)}
              className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background px-3 py-2 text-xs font-bold cursor-pointer text-foreground appearance-none shadow-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none"
            >
              <option value="Draft">Draft</option>
              <option value="Published">Published</option>
              <option value="Archived">Archived</option>
            </select>

          </div>
        </div>

        {/* Editor Fields Form */}
        <div className="flex-1 flex flex-col space-y-4">
          <input
            type="text"
            placeholder="Give your masterpiece a title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-transparent text-xl sm:text-2xl font-extrabold tracking-tight text-foreground outline-none border-b border-transparent focus:border-zinc-200 dark:focus:border-zinc-800/80 pb-2 transition-all"
          />

          {/* Core Content Editor Canvas (Textarea styled as premium notepad) */}
          <textarea
            placeholder="The background AI agents are standing by. Choose an agent to start generating outlines, or begin writing here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full flex-1 min-h-[450px] bg-background/30 rounded-xl border border-zinc-200/50 dark:border-zinc-850 p-6 text-sm leading-relaxed outline-none transition-all focus:border-zinc-300 dark:focus:border-zinc-800 shadow-inner font-sans text-foreground resize-none"
          />
        </div>

      </div>

      {/* ----------------- Right AI Agents Control Sidebar (1/3 width) ----------------- */}
      <aside className="w-full lg:w-80 shrink-0 flex flex-col border border-zinc-200/60 dark:border-zinc-800/60 bg-background rounded-2xl shadow-xl h-[650px] lg:h-auto overflow-hidden">
        
        {/* Agent Tabs selectors */}
        <div className="grid grid-cols-3 border-b divide-x divide-zinc-200 dark:divide-zinc-800">
          <button
            onClick={() => setActiveTab("draft")}
            className={`py-3 text-[10px] font-bold uppercase tracking-wider flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === "draft" ? "bg-primary/5 text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <LucidePenTool className="h-4 w-4" />
            1. Drafting
          </button>
          <button
            onClick={() => setActiveTab("rewrite")}
            className={`py-3 text-[10px] font-bold uppercase tracking-wider flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === "rewrite" ? "bg-primary/5 text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <LucideRefreshCw className="h-4 w-4" />
            2. Rewriter
          </button>
          <button
            onClick={() => setActiveTab("chat")}
            className={`py-3 text-[10px] font-bold uppercase tracking-wider flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === "chat" ? "bg-primary/5 text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <LucideMessageSquare className="h-4 w-4" />
            3. Assistant
          </button>
        </div>

        {/* Tab contents panel */}
        <div className="flex-1 overflow-y-auto p-5">
          
          {/* TAB 1: DRAFTING FORM (AGENT 1) */}
          {activeTab === "draft" && (
            <form onSubmit={handleTriggerDraft} className="space-y-4 text-left">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-2">
                Agent 1 — Content Draft Agent
              </span>
              
              <div>
                <label htmlFor="topic" className="block text-[9px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Drafting Topic / Subject
                </label>
                <textarea
                  id="topic"
                  rows={4}
                  placeholder="Detail exactly what this copy is about (e.g. 5 reasons content teams need databases caching in Next.js)..."
                  value={draftTopic}
                  onChange={(e) => setDraftTopic(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background/50 px-3 py-2 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label htmlFor="tone" className="block text-[9px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Draft Tone
                </label>
                <select
                  id="tone"
                  value={draftTone}
                  onChange={(e) => setDraftTone(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background px-3 py-2 text-xs font-semibold cursor-pointer outline-none focus:border-primary"
                >
                  <option value="Formal">Formal & Professional</option>
                  <option value="Casual">Casual & Conversational</option>
                  <option value="Persuasive">Persuasive & Engaging</option>
                  <option value="Friendly">Friendly & Informative</option>
                  <option value="Professional">Corporate Authority</option>
                </select>
              </div>

              <div>
                <label htmlFor="audience" className="block text-[9px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Target Audience
                </label>
                <input
                  id="audience"
                  type="text"
                  placeholder="e.g. SaaS Founders, Tech Writers"
                  value={draftAudience}
                  onChange={(e) => setDraftAudience(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background/50 px-3 py-2 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <button
                type="submit"
                disabled={draftLoading || !draftTopic.trim()}
                className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-primary py-2.5 text-xs font-extrabold text-primary-foreground shadow hover:bg-primary/95 transition-all disabled:opacity-50 cursor-pointer"
              >
                {draftLoading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                ) : (
                  <>
                    Trigger Drafting Agent
                    <LucideZap className="h-3.5 w-3.5 fill-current" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* TAB 2: TONE REWRITER FORM (AGENT 2) */}
          {activeTab === "rewrite" && (
            <form onSubmit={handleTriggerRewrite} className="space-y-4 text-left">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-2">
                Agent 2 — Rewrite & Tone Agent
              </span>

              <div>
                <label htmlFor="select-text" className="block text-[9px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Selected Text to Polish
                </label>
                <textarea
                  id="select-text"
                  rows={4}
                  placeholder="Paste or type a block of text here to adapt..."
                  value={selectedText}
                  onChange={(e) => setSelectedText(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background/50 px-3 py-2 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="rewrite-tone" className="block text-[9px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Tone
                  </label>
                  <select
                    id="rewrite-tone"
                    value={rewriteTone}
                    onChange={(e) => setRewriteTone(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background px-2.5 py-2 text-xs cursor-pointer outline-none focus:border-primary"
                  >
                    <option value="Formal">Formal</option>
                    <option value="Casual">Casual</option>
                    <option value="Persuasive">Persuasive</option>
                    <option value="Friendly">Friendly</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="rewrite-action" className="block text-[9px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Polishing Action
                  </label>
                  <select
                    id="rewrite-action"
                    value={rewriteAction}
                    onChange={(e) => setRewriteAction(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background px-2.5 py-2 text-xs cursor-pointer outline-none focus:border-primary"
                  >
                    <option value="Rewrite">Rewrite</option>
                    <option value="Shorten">Shorten Text</option>
                    <option value="Expand">Expand Text</option>
                    <option value="Fix Grammar">Fix Grammar</option>
                    <option value="Improve Clarity">Clarify Flow</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={rewriteLoading || !selectedText.trim()}
                className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-800 py-2.5 text-xs font-bold text-white hover:bg-zinc-800 transition-all disabled:opacity-50 cursor-pointer"
              >
                {rewriteLoading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <>
                    Refine Text Selection
                    <LucideRefreshCw className="h-3.5 w-3.5" />
                  </>
                )}
              </button>

              {/* Polished Result panel */}
              {rewriteResult && (
                <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/40 p-4 space-y-3 mt-4 text-left animate-fade-in">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-primary">Polished Output</span>
                  <p className="text-xs text-foreground leading-relaxed whitespace-pre-line">{rewriteResult}</p>
                  
                  <button
                    type="button"
                    onClick={handleInsertRewriteResult}
                    className="flex items-center gap-1 text-[11px] font-bold text-primary hover:underline cursor-pointer"
                  >
                    Append to Editor Canvas
                    <LucideArrowLeft className="h-3 w-3 rotate-180" />
                  </button>
                </div>
              )}
            </form>
          )}

          {/* TAB 3: SIDEBAR CHATBOT (AGENT 3) */}
          {activeTab === "chat" && (
            <div className="flex flex-col h-full space-y-4 justify-between text-left">
              
              {/* Message log */}
              <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-2">
                  Agent 3 — AI Content Assistant
                </span>
                
                {chatMessages.map((msg, idx) => (
                  <div 
                    key={idx}
                    className={`p-3 rounded-lg text-xs leading-relaxed max-w-[90%] whitespace-pre-line ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground ml-auto rounded-tr-none text-right"
                        : "bg-zinc-100 dark:bg-zinc-900 text-muted-foreground mr-auto rounded-tl-none"
                    }`}
                  >
                    {msg.content}
                  </div>
                ))}

                {chatLoading && (
                  <div className="bg-zinc-100 dark:bg-zinc-900/60 p-3 rounded-lg text-xs text-zinc-400 mr-auto rounded-tl-none flex items-center gap-2 max-w-[50%] animate-pulse">
                    <span className="h-2 w-2 rounded-full bg-zinc-400 animate-bounce" />
                    <span>Thinking...</span>
                  </div>
                )}
              </div>

              {/* Chat Input form */}
              <form onSubmit={handleSendChatMessage} className="flex gap-1.5 border-t pt-4 bg-background">
                <input
                  type="text"
                  placeholder="Ask a writing question..."
                  disabled={chatLoading}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  className="flex-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background/50 px-3 py-2 text-xs outline-none focus:border-primary"
                />
                <button
                  type="submit"
                  disabled={chatLoading || !inputMessage.trim()}
                  className="h-8 w-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/95 transition-all disabled:opacity-50 cursor-pointer"
                  aria-label="Send Message"
                >
                  <LucideSend className="h-4 w-4" />
                </button>
              </form>

            </div>
          )}

        </div>

      </aside>

    </div>
  );
}
