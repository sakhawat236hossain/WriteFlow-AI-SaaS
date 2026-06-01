"use client";

import * as React from "react";
import Link from "next/link";
import { 
  LucideActivity, LucideChevronLeft, LucideChevronRight, 
  LucideSparkles, LucideCalendar, LucideDatabase, LucideFilter 
} from "lucide-react";

interface UsageLogItem {
  _id: string;
  date: string;
  agentUsed: "Content Draft" | "Rewrite" | "Chat" | "Summariser";
  promptSnippet: string;
  tokensUsed: number;
}

export default function AIUsageHistoryPage() {
  // Page logs states
  const [logs, setLogs] = React.useState<UsageLogItem[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [selectedAgent, setSelectedAgent] = React.useState<string>("All");
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [totalPages, setTotalPages] = React.useState<number>(1);
  const limit = 10;

  const fetchLogs = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        agent: selectedAgent === "All" ? "" : selectedAgent,
        page: currentPage.toString(),
        limit: limit.toString(),
      });

      const res = await fetch(`/api/ai/logs?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setLogs(data.data);
        setTotalPages(Math.ceil(data.meta.total / limit) || 1);
      }
    } catch (err) {
      console.error("Failed to load AI logs:", err);
    } finally {
      setLoading(false);
    }
  }, [selectedAgent, currentPage]);

  React.useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleAgentChange = (agent: string) => {
    setSelectedAgent(agent);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6 text-left max-w-5xl">
      
      {/* ----------------- Header ----------------- */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200/50 dark:border-zinc-800/50 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
            <LucideActivity className="h-7 w-7 text-primary animate-pulse" />
            AI Agent Usage History
          </h1>
          <p className="text-xs text-muted-foreground">
            Audit logs of all your AI drafting, selection rewriting, and chat assistant executions.
          </p>
        </div>

        {/* Clear indicators showing server audit capability */}
        <div className="flex items-center gap-1.5 rounded-lg border border-primary/20 bg-primary/5 px-3 py-1.5 text-[10px] font-bold text-primary self-start sm:self-auto uppercase tracking-wider">
          <LucideDatabase className="h-4 w-4" />
          Active Ledger
        </div>
      </div>

      {/* ----------------- Filters Toolbar ----------------- */}
      <div className="flex items-center justify-start gap-1.5 overflow-x-auto p-1 max-w-full border-b border-zinc-100 dark:border-zinc-900 pb-4">
        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1 px-2 shrink-0">
          <LucideFilter className="h-3.5 w-3.5" />
          Filter Agents:
        </span>
        {["All", "Content Draft", "Rewrite", "Chat"].map((ag) => (
          <button
            key={ag}
            onClick={() => handleAgentChange(ag)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
              selectedAgent === ag
                ? "bg-primary text-primary-foreground shadow"
                : "border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900/60 text-muted-foreground hover:text-foreground"
            }`}
          >
            {ag}
          </button>
        ))}
      </div>

      {/* ----------------- Logs Table ----------------- */}
      {loading ? (
        
        // TABLE PULSING SKELETON ROW PLACEMENTS
        <div className="glass-panel rounded-xl overflow-hidden border border-zinc-200/50 dark:border-zinc-800/50 shadow">
          <div className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-800">
            <div className="bg-zinc-50 dark:bg-zinc-900/40 h-10 w-full animate-pulse" />
            <div className="p-4 space-y-3.5">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex gap-4 items-center animate-pulse">
                  <div className="h-4 bg-zinc-200/60 dark:bg-zinc-900/60 w-1/6 rounded" />
                  <div className="h-4 bg-zinc-200/60 dark:bg-zinc-900/60 w-1/4 rounded" />
                  <div className="h-4 bg-zinc-200/60 dark:bg-zinc-900/60 w-2/5 rounded" />
                  <div className="h-4 bg-zinc-200/60 dark:bg-zinc-900/60 w-1/12 rounded" />
                </div>
              ))}
            </div>
          </div>
        </div>

      ) : logs.length > 0 ? (
        
        // ACTUAL LOGS TABLE
        <div className="glass-panel rounded-xl overflow-hidden border border-zinc-200/50 dark:border-zinc-800/50 shadow overflow-x-auto">
          <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-800 text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-900/40">
              <tr>
                <th className="px-6 py-3.5 font-bold uppercase tracking-wider text-zinc-500 text-left w-40">Date & Time</th>
                <th className="px-6 py-3.5 font-bold uppercase tracking-wider text-zinc-500 text-left w-36">Agent Used</th>
                <th className="px-6 py-3.5 font-bold uppercase tracking-wider text-zinc-500 text-left">Prompt Snippet</th>
                <th className="px-6 py-3.5 font-bold uppercase tracking-wider text-zinc-500 text-right w-32">Tokens Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/50 dark:divide-zinc-800/50 bg-background/30">
              {logs.map((log) => (
                <tr key={log._id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10 transition-all">
                  <td className="px-6 py-4 whitespace-nowrap text-muted-foreground flex items-center gap-1.5 mt-0.5">
                    <LucideCalendar className="h-3.5 w-3.5 text-zinc-400" />
                    {new Date(log.date).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                      log.agentUsed === "Content Draft" 
                        ? "bg-primary/10 text-primary" 
                        : log.agentUsed === "Rewrite"
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                    }`}>
                      {log.agentUsed}
                    </span>
                  </td>
                  <td className="px-6 py-4 truncate max-w-xs text-foreground font-semibold">
                    {log.promptSnippet}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-muted-foreground font-mono font-semibold">
                    {log.tokensUsed.toLocaleString()} tokens
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      ) : (
        
        // EMPTY STATE LOGS
        <div className="glass-panel py-16 px-4 text-center rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800">
          <div className="h-12 w-12 rounded-full bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center mx-auto mb-4">
            <LucideSparkles className="h-6 w-6 text-zinc-400" />
          </div>
          <h3 className="text-base font-bold text-foreground">No usage logs found</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
            You haven't executed any AI Agent tasks yet. Head over to the Explore templates or open your editor to trigger drafting and rewriting.
          </p>
          <div className="mt-5">
            <Link
              href="/explore"
              className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow hover:bg-primary/95 transition-all cursor-pointer"
            >
              Browse AI Templates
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

    </div>
  );
}
