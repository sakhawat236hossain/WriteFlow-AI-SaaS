"use client";

import * as React from "react";
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, Legend 
} from "recharts";
import { 
  LucideUsers, LucideFileText, LucideActivity, LucideDollarSign, 
  LucideTrendingUp, LucideSparkles 
} from "lucide-react";

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#f43f5e"];

interface StatsData {
  totalUsers: number;
  totalDocumentsCreated: number;
  aiCallsToday: number;
  totalRevenue: number;
}

interface ChartData {
  aiUsage: { day: string; calls: number }[];
  signups: { day: string; signups: number }[];
  contentBreakdown: { name: string; value: number }[];
}

export default function AnalyticsOverviewPage() {
  const [stats, setStats] = React.useState<StatsData>({
    totalUsers: 0,
    totalDocumentsCreated: 0,
    aiCallsToday: 0,
    totalRevenue: 0,
  });

  const [chartData, setChartData] = React.useState<ChartData>({
    aiUsage: [],
    signups: [],
    contentBreakdown: [],
  });

  const [loading, setLoading] = React.useState<boolean>(true);
  const [mounted, setMounted] = React.useState<boolean>(false);

  React.useEffect(() => {
    // Mounting gate to safely allow client-side canvas charts rendering
    setMounted(true);

    const loadAnalytics = async () => {
      try {
        const [statsRes, chartRes] = await Promise.all([
          fetch("/api/dashboard/stats"),
          fetch("/api/dashboard/chart-data"),
        ]);

        const statsResult = await statsRes.json();
        const chartResult = await chartRes.json();

        if (statsResult.success) setStats(statsResult.data);
        if (chartResult.success) setChartData(chartResult.data);
      } catch (err) {
        console.error("Failed to load admin analytics:", err);
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
  }, []);

  if (loading || !mounted) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
          <p className="text-sm font-semibold text-muted-foreground">Aggregating platform statistics curves...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 text-left max-w-7xl">
      
      {/* ----------------- Header ----------------- */}
      <div className="border-b border-zinc-200/50 dark:border-zinc-800/50 pb-5">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
          <LucideTrendingUp className="h-7 w-7 text-primary" />
          Analytics & Performance Overview
        </h1>
        <p className="text-xs text-muted-foreground">
          Platform-wide operations aggregates, user signup tracks, and agentic AI calls ledgers.
        </p>
      </div>

      {/* ----------------- 4 Columns Stats Grid ----------------- */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        
        {/* Card 1: Users */}
        <div className="glass-panel p-6 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow flex items-center gap-5">
          <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            <LucideUsers className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Total Users</span>
            <p className="text-xl font-extrabold text-foreground">{stats.totalUsers.toLocaleString()}</p>
          </div>
        </div>

        {/* Card 2: Documents */}
        <div className="glass-panel p-6 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow flex items-center gap-5">
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <LucideFileText className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Docs Created</span>
            <p className="text-xl font-extrabold text-foreground">{stats.totalDocumentsCreated.toLocaleString()}</p>
          </div>
        </div>

        {/* Card 3: AI Calls */}
        <div className="glass-panel p-6 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow flex items-center gap-5">
          <div className="h-12 w-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
            <LucideActivity className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">AI Calls Today</span>
            <p className="text-xl font-extrabold text-foreground">{stats.aiCallsToday.toLocaleString()}</p>
          </div>
        </div>

        {/* Card 4: Revenue */}
        <div className="glass-panel p-6 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow flex items-center gap-5">
          <div className="h-12 w-12 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-500">
            <LucideDollarSign className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Monthly Revenue</span>
            <p className="text-xl font-extrabold text-foreground">${stats.totalRevenue.toLocaleString()}</p>
          </div>
        </div>

      </div>

      {/* ----------------- Charts Columns Grid ----------------- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Bar Chart (Daily AI Usage) - Spans 2 cols */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">Daily AI Agent Interactions (Weekly Calls)</h3>
            <span className="text-[10px] bg-primary/10 text-primary px-2.5 py-1 rounded-full font-bold uppercase tracking-wide">
              Bar Chart
            </span>
          </div>
          <div className="h-[250px] w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.aiUsage} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="day" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#18181b", borderColor: "#27272a", borderRadius: "8px", color: "#fff" }}
                  labelStyle={{ fontWeight: "bold" }}
                />
                <Bar dataKey="calls" fill="hsl(250, 84%, 54%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart (Content Type Breakdown) - Spans 1 col */}
        <div className="glass-panel p-6 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">Content Breakdown</h3>
            <span className="text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2.5 py-1 rounded-full font-bold uppercase tracking-wide">
              Pie Chart
            </span>
          </div>
          
          <div className="h-[180px] w-full text-xs relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData.contentBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {chartData.contentBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: "#18181b", borderColor: "#27272a", borderRadius: "8px", color: "#fff" }}
                />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Center HUD count overlay */}
            <div className="absolute text-center">
              <span className="text-[9px] uppercase tracking-wide text-zinc-400 font-bold block">Drafts</span>
              <span className="text-xl font-black text-foreground">
                {chartData.contentBreakdown.reduce((sum, item) => sum + item.value, 0)}
              </span>
            </div>
          </div>

          {/* Legends */}
          <div className="grid grid-cols-2 gap-2 text-[10px] text-muted-foreground font-semibold pt-4 border-t">
            {chartData.contentBreakdown.map((item, idx) => (
              <div key={item.name} className="flex items-center gap-1.5 justify-start">
                <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                <span className="truncate">{item.name} ({item.value})</span>
              </div>
            ))}
          </div>
        </div>

        {/* Line Chart (User Signups) - Spans full width (3 cols) */}
        <div className="lg:col-span-3 glass-panel p-6 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
              <LucideSparkles className="h-4.5 w-4.5 text-primary" />
              User Registration Slopes (Signup Rates)
            </h3>
            <span className="text-[10px] bg-rose-500/10 text-rose-500 px-2.5 py-1 rounded-full font-bold uppercase tracking-wide">
              Line Chart
            </span>
          </div>
          <div className="h-[250px] w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData.signups} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="day" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#18181b", borderColor: "#27272a", borderRadius: "8px", color: "#fff" }}
                />
                <Line 
                  type="monotone" 
                  dataKey="signups" 
                  stroke="hsl(250, 84%, 54%)" 
                  strokeWidth={3} 
                  dot={{ fill: "hsl(250, 84%, 54%)", strokeWidth: 2, r: 4 }} 
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
}
