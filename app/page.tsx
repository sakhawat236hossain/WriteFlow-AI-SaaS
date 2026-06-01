"use client";

import * as React from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import { 
  LucideSparkles, LucideMenu, LucideX, LucideArrowRight, LucideCheck, 
  LucidePenTool, LucideRefreshCw, LucideUsers, LucideStar, LucideZap, 
  LucideTrendingUp, LucideSmile, LucideMoon, LucideSun, LucideChevronDown 
} from "lucide-react";

export default function LandingPage() {
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();
  
  // Client UI States
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [activeFaq, setActiveFaq] = React.useState<number | null>(null);
  
  // Newsletter Form State
  const [newsletterEmail, setNewsletterEmail] = React.useState("");
  const [newsletterLoading, setNewsletterLoading] = React.useState(false);
  const [newsletterSuccess, setNewsletterSuccess] = React.useState(false);
  const [newsletterError, setNewsletterError] = React.useState("");

  // Statistics counters (Simulated increments on mount)
  const [userCount, setUserCount] = React.useState(8500);
  const [wordCount, setWordCount] = React.useState(420000);

  React.useEffect(() => {
    const userInterval = setInterval(() => {
      setUserCount((prev) => (prev < 10000 ? prev + 75 : 10000));
    }, 15);
    const wordInterval = setInterval(() => {
      setWordCount((prev) => (prev < 500000 ? prev + 4000 : 500000));
    }, 10);

    return () => {
      clearInterval(userInterval);
      clearInterval(wordInterval);
    };
  }, []);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterError("");
    setNewsletterSuccess(false);

    if (!newsletterEmail || !newsletterEmail.includes("@")) {
      setNewsletterError("Please enter a valid email address.");
      return;
    }

    setNewsletterLoading(true);
    // Simulate API newsletter registry
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setNewsletterLoading(false);
    setNewsletterSuccess(true);
    setNewsletterEmail("");
  };

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  // Navigations Lists
  const publicNav = [
    { name: "Home", href: "#hero" },
    { name: "Explore Templates", href: "/explore" },
    { name: "Blog", href: "#blog" },
    { name: "About", href: "#about" },
    { name: "Contact", href: "#contact" }
  ];

  const loggedInNav = [
    { name: "Dashboard", href: "/dashboard" },
    { name: "My Documents", href: "/dashboard/user/documents" },
    { name: "Explore", href: "/explore" },
    { name: "Profile", href: "/dashboard/user/profile" },
    { name: "Usage History", href: "/dashboard/user/usage" }
  ];

  return (
    <div className="min-h-screen bg-background text-foreground scroll-smooth flex flex-col">
      
      {/* ----------------- Sticky Navbar ----------------- */}
      <header className="sticky top-0 z-50 w-full border-b border-zinc-200/50 bg-background/80 backdrop-blur-md dark:border-zinc-800/50">
        <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          
          {/* Logo Brand */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-md transition-all group-hover:scale-105">
              <LucideSparkles className="h-4.5 w-4.5 animate-pulse" />
            </div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-primary to-indigo-500 bg-clip-text text-transparent">
              WriteFlow AI
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            {!session ? (
              publicNav.map((item) => (
                <Link 
                  key={item.name} 
                  href={item.href} 
                  className="text-sm font-medium text-muted-foreground transition-all hover:text-foreground"
                >
                  {item.name}
                </Link>
              ))
            ) : (
              loggedInNav.map((item) => (
                <Link 
                  key={item.name} 
                  href={item.href} 
                  className="text-sm font-medium text-muted-foreground transition-all hover:text-foreground"
                >
                  {item.name}
                </Link>
              ))
            )}
          </nav>

          {/* Action Buttons + Theme Toggle */}
          <div className="hidden md:flex items-center gap-3">
            
            {/* Theme Toggle Button */}
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all cursor-pointer"
              aria-label="Toggle Dark Mode"
            >
              <LucideSun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <LucideMoon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </button>

            {!session ? (
              <>
                <Link 
                  href="/login" 
                  className="text-sm font-semibold text-muted-foreground hover:text-foreground px-3 py-1.5"
                >
                  Sign In
                </Link>
                <Link 
                  href="/register" 
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow hover:bg-primary/95 transition-all cursor-pointer"
                >
                  Start Writing Free
                </Link>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link 
                  href="/dashboard"
                  className="rounded-lg border border-zinc-200 dark:border-zinc-800 px-3.5 py-1.5 text-sm font-semibold text-foreground hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all"
                >
                  Go to App
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="text-sm font-semibold text-zinc-500 hover:text-destructive px-3 py-1.5 cursor-pointer"
                >
                  Logout
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Hamburguer Toggle */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 cursor-pointer"
            >
              <LucideSun className="h-4 w-4 dark:hidden" />
              <LucideMoon className="h-4 w-4 hidden dark:block" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 text-foreground cursor-pointer"
            >
              {mobileMenuOpen ? <LucideX className="h-5 w-5" /> : <LucideMenu className="h-5 w-5" />}
            </button>
          </div>

        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-16 z-40 bg-background border-b border-zinc-200 dark:border-zinc-800 p-4 transition-all shadow-xl">
          <nav className="flex flex-col gap-3">
            {!session ? (
              publicNav.map((item) => (
                <Link 
                  key={item.name} 
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold text-muted-foreground hover:text-foreground"
                >
                  {item.name}
                </Link>
              ))
            ) : (
              loggedInNav.map((item) => (
                <Link 
                  key={item.name} 
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold text-muted-foreground hover:text-foreground"
                >
                  {item.name}
                </Link>
              ))
            )}
            <hr className="border-zinc-200 dark:border-zinc-800 my-2" />
            {!session ? (
              <div className="flex flex-col gap-2">
                <Link 
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center text-sm font-semibold border py-2 rounded-lg"
                >
                  Sign In
                </Link>
                <Link 
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center text-sm font-semibold bg-primary text-primary-foreground py-2 rounded-lg"
                >
                  Start Writing Free
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link 
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center text-sm font-semibold bg-primary text-primary-foreground py-2 rounded-lg"
                >
                  Go to App
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    signOut({ callbackUrl: "/" });
                  }}
                  className="text-center text-sm font-semibold border py-2 rounded-lg text-destructive cursor-pointer"
                >
                  Logout
                </button>
              </div>
            )}
          </nav>
        </div>
      )}

      {/* ----------------- Main Landing Content ----------------- */}
      <main className="flex-1">

        {/* 1. HERO SECTION */}
        <section id="hero" className="relative flex items-center justify-center min-h-[75vh] px-4 pt-16 pb-20 md:py-32 overflow-hidden bg-radial from-primary/5 via-transparent to-transparent">
          
          {/* Animated Ambient Blobs */}
          <div className="absolute top-1/4 left-1/4 -z-10 h-72 w-72 rounded-full bg-primary/10 blur-[80px]" />
          <div className="absolute bottom-1/4 right-1/4 -z-10 h-80 w-80 rounded-full bg-indigo-500/10 blur-[100px]" />

          <div className="mx-auto max-w-7xl text-center space-y-8 px-4 sm:px-6 lg:px-8">
            
            {/* Tagline */}
            <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary dark:text-primary animate-fade-in">
              <LucideZap className="h-3.5 w-3.5" />
              Agentic Content Generation Platform
            </div>

            {/* Headline */}
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl max-w-4xl mx-auto leading-tight">
              Plan, Draft and Publish with{" "}
              <span className="bg-gradient-to-r from-primary to-indigo-500 bg-clip-text text-transparent">
                Autonomous AI Agents
              </span>
            </h1>

            {/* Subheadline */}
            <p className="max-w-2xl mx-auto text-base sm:text-lg md:text-xl text-muted-foreground leading-relaxed">
              Don't just write. Deploy a team of background AI agents that plan social strategies, generate optimized blogs, and publish drafts directly to your channels.
            </p>

            {/* CTAs Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link 
                href="/register" 
                className="flex items-center gap-2 rounded-lg bg-primary px-6 py-3.5 font-semibold text-primary-foreground shadow-lg hover:bg-primary/95 transition-all hover:translate-x-0.5 cursor-pointer"
              >
                Start Writing Free
                <LucideArrowRight className="h-4.5 w-4.5" />
              </Link>
              <Link 
                href="/explore" 
                className="rounded-lg border border-zinc-200 dark:border-zinc-800 px-6 py-3.5 font-semibold text-foreground hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all"
              >
                Explore templates
              </Link>
            </div>

            {/* Hero Mockup Animating Floating Card */}
            <div className="relative mx-auto mt-16 max-w-4xl rounded-2xl border border-zinc-200/60 dark:border-zinc-800/60 bg-zinc-50/50 dark:bg-zinc-950/20 p-2 shadow-2xl backdrop-blur-sm animate-bounce-slow">
              <div className="rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 bg-background overflow-hidden">
                
                {/* Mockup Title bar */}
                <div className="flex h-10 items-center border-b border-zinc-200/50 dark:border-zinc-800/50 bg-zinc-50 dark:bg-zinc-950/65 px-4 justify-between">
                  <div className="flex gap-1.5">
                    <span className="h-3 w-3 rounded-full bg-red-400" />
                    <span className="h-3 w-3 rounded-full bg-yellow-400" />
                    <span className="h-3 w-3 rounded-full bg-green-400" />
                  </div>
                  <div className="rounded bg-zinc-200 dark:bg-zinc-900 px-6 py-0.5 text-[10px] text-muted-foreground font-mono">
                    writeflow.ai/editor/blog-post-draft
                  </div>
                  <div className="w-12" />
                </div>

                {/* Mockup Editor Content */}
                <div className="grid grid-cols-3 min-h-[220px] divide-x divide-zinc-200/50 dark:divide-zinc-800/50 text-left">
                  
                  {/* Left Sidebar Actions */}
                  <div className="p-4 space-y-3 bg-zinc-50/50 dark:bg-zinc-950/10">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">AI Agent Control</span>
                    <div className="rounded-lg border border-primary/20 bg-primary/5 p-2 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
                        <LucidePenTool className="h-3.5 w-3.5" />
                        Drafting Agent
                      </div>
                      <span className="text-[10px] text-muted-foreground leading-tight block">Structuring SEO Blog Outline</span>
                    </div>
                    <div className="rounded-lg border bg-background/50 p-2 space-y-1 opacity-70">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                        <LucideRefreshCw className="h-3.5 w-3.5" />
                        Tone Rewriter
                      </div>
                    </div>
                  </div>

                  {/* Editor body */}
                  <div className="col-span-2 p-6 space-y-3">
                    <div className="h-4 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800 animate-pulse" />
                    <div className="h-3 w-full rounded bg-zinc-200/70 dark:bg-zinc-800/70 animate-pulse" />
                    <div className="h-3 w-5/6 rounded bg-zinc-200/70 dark:bg-zinc-800/70 animate-pulse" />
                    <div className="h-3 w-full rounded bg-zinc-200/70 dark:bg-zinc-800/70 animate-pulse" />
                    <div className="h-32 w-full rounded-lg border border-dashed border-zinc-200 dark:border-zinc-800 bg-zinc-50/30 dark:bg-zinc-950/10 flex items-center justify-center p-4">
                      <div className="text-center space-y-2">
                        <div className="h-6 w-6 rounded-full bg-emerald-100 dark:bg-emerald-950/50 flex items-center justify-center mx-auto">
                          <LucideCheck className="h-3.5 w-3.5 text-emerald-500" />
                        </div>
                        <span className="text-xs font-medium text-foreground block">Agent Task Finished: Generated 420 words draft</span>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            </div>

          </div>
        </section>

        {/* 2. FEATURES GRID */}
        <section id="features" className="py-20 bg-zinc-50 dark:bg-zinc-950/20 border-y border-zinc-200/40 dark:border-zinc-800/40">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
            
            {/* Header */}
            <div className="text-center space-y-4 max-w-2xl mx-auto">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">Advanced Capabilities</span>
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Powering your content workflows from idea to publish
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base">
                WriteFlow AI bundles autonomous agents that operate in parallel to construct and optimize copy.
              </p>
            </div>

            {/* 3-Column Grid */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              
              {/* Feature 1 */}
              <div className="glass-panel hover:border-primary/30 transition-all duration-300 rounded-xl p-6 shadow-md hover:shadow-xl hover:-translate-y-1 group">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4 transition-all group-hover:scale-105">
                  <LucidePenTool className="h-5.5 w-5.5" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">AI Drafting Agent</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Enter a topic, tone, and audience. The agent researches and constructs robust blog posts, newsletters, or social captions with full outlines, taglists, and SEO snippets.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="glass-panel hover:border-primary/30 transition-all duration-300 rounded-xl p-6 shadow-md hover:shadow-xl hover:-translate-y-1 group">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4 transition-all group-hover:scale-105">
                  <LucideRefreshCw className="h-5.5 w-5.5" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">Tone & Rewrite Agent</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Highlight any block of text in our editor and command the agent to rewrite it in casual, persuasive, or formal tones, or quickly expand or shorten sentences.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="glass-panel hover:border-primary/30 transition-all duration-300 rounded-xl p-6 shadow-md hover:shadow-xl hover:-translate-y-1 group">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4 transition-all group-hover:scale-105">
                  <LucideUsers className="h-5.5 w-5.5" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">Team Collaboration</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Consolidate drafts in shared folders. Assign roles such as USER or ADMIN to securely plan content calendars, moderate comments, and track usage.
                </p>
              </div>

            </div>

          </div>
        </section>

        {/* 3. HOW IT WORKS */}
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
            
            {/* Header */}
            <div className="text-center space-y-4 max-w-2xl mx-auto">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">Simplicity Redefined</span>
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Four simple steps to autonomous creation
              </h2>
            </div>

            {/* Steps Flex Flow */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
              
              {/* Step 1 */}
              <div className="text-center space-y-3 relative group">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-base mx-auto group-hover:scale-105 transition-all">
                  01
                </div>
                <h4 className="text-base font-bold text-foreground">Pick Template</h4>
                <p className="text-xs text-muted-foreground px-4 leading-relaxed">
                  Browse templates for blogs, email layouts, captions, or custom ads listings.
                </p>
              </div>

              {/* Step 2 */}
              <div className="text-center space-y-3 relative group">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-base mx-auto group-hover:scale-105 transition-all">
                  02
                </div>
                <h4 className="text-base font-bold text-foreground">Enter Topic</h4>
                <p className="text-xs text-muted-foreground px-4 leading-relaxed">
                  Detail your content objective, choose your target audience, and select a tone.
                </p>
              </div>

              {/* Step 3 */}
              <div className="text-center space-y-3 relative group">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-base mx-auto group-hover:scale-105 transition-all">
                  03
                </div>
                <h4 className="text-base font-bold text-foreground">AI Generates</h4>
                <p className="text-xs text-muted-foreground px-4 leading-relaxed">
                  Our Drafting Agent triggers and outputs formatted drafts in seconds.
                </p>
              </div>

              {/* Step 4 */}
              <div className="text-center space-y-3 relative group">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-base mx-auto group-hover:scale-105 transition-all">
                  04
                </div>
                <h4 className="text-base font-bold text-foreground">Edit & Publish</h4>
                <p className="text-xs text-muted-foreground px-4 leading-relaxed">
                  Finetune paragraphs using the Sidebar Chatbot assistant and publish directly.
                </p>
              </div>

            </div>

          </div>
        </section>

        {/* 4. POPULAR TEMPLATES */}
        <section className="py-20 bg-zinc-50 dark:bg-zinc-950/20 border-y border-zinc-200/40 dark:border-zinc-800/40">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
            
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-3 text-left">
                <span className="text-xs font-bold uppercase tracking-wider text-primary">Preconfigured Blueprint Models</span>
                <h2 className="text-3xl font-bold tracking-tight text-foreground">
                  Popular workspace templates
                </h2>
              </div>
              <Link 
                href="/explore" 
                className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline hover:translate-x-0.5 transition-all"
              >
                View all templates
                <LucideArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Grid 4 Columns */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              
              {/* Card 1 */}
              <div className="glass-panel rounded-xl overflow-hidden shadow-md flex flex-col h-[350px] border border-zinc-200/50 dark:border-zinc-800/50 transition-all hover:scale-[1.01]">
                <div className="h-36 bg-gradient-to-br from-violet-500/20 to-indigo-500/20 flex items-center justify-center p-4 relative">
                  <span className="absolute top-3 left-3 bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Blog
                  </span>
                  <LucidePenTool className="h-10 w-10 text-primary/70" />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-1 text-left">
                    <h3 className="text-base font-bold text-foreground">SEO Article Planner</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      Generate comprehensive outlines, target keywords, and initial section drafts.
                    </p>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <div className="flex items-center gap-0.5 text-yellow-500">
                        <LucideStar className="h-3.5 w-3.5 fill-current" />
                        <span className="font-semibold text-foreground ml-0.5">4.9</span>
                      </div>
                      <span>1,200 uses</span>
                    </div>
                    <Link
                      href="/explore"
                      className="w-full text-center block rounded-lg bg-zinc-100 dark:bg-zinc-900 py-1.5 text-xs font-bold hover:bg-primary hover:text-primary-foreground transition-all cursor-pointer"
                    >
                      Use Template
                    </Link>
                  </div>
                </div>
              </div>

              {/* Card 2 */}
              <div className="glass-panel rounded-xl overflow-hidden shadow-md flex flex-col h-[350px] border border-zinc-200/50 dark:border-zinc-800/50 transition-all hover:scale-[1.01]">
                <div className="h-36 bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 flex items-center justify-center p-4 relative">
                  <span className="absolute top-3 left-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Social Media
                  </span>
                  <LucideTrendingUp className="h-10 w-10 text-emerald-500/70" />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-1 text-left">
                    <h3 className="text-base font-bold text-foreground">LinkedIn Authority Builder</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      Construct thought-leadership hooks, bullet frameworks, and call-to-actions.
                    </p>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <div className="flex items-center gap-0.5 text-yellow-500">
                        <LucideStar className="h-3.5 w-3.5 fill-current" />
                        <span className="font-semibold text-foreground ml-0.5">4.8</span>
                      </div>
                      <span>850 uses</span>
                    </div>
                    <Link
                      href="/explore"
                      className="w-full text-center block rounded-lg bg-zinc-100 dark:bg-zinc-900 py-1.5 text-xs font-bold hover:bg-primary hover:text-primary-foreground transition-all cursor-pointer"
                    >
                      Use Template
                    </Link>
                  </div>
                </div>
              </div>

              {/* Card 3 */}
              <div className="glass-panel rounded-xl overflow-hidden shadow-md flex flex-col h-[350px] border border-zinc-200/50 dark:border-zinc-800/50 transition-all hover:scale-[1.01]">
                <div className="h-36 bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center p-4 relative">
                  <span className="absolute top-3 left-3 bg-orange-500/10 text-orange-600 dark:text-orange-400 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Email
                  </span>
                  <LucideSmile className="h-10 w-10 text-orange-500/70" />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-1 text-left">
                    <h3 className="text-base font-bold text-foreground">Cold Pitch Sequence</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      Generate high-conversion outreach emails with personalized body hooks.
                    </p>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <div className="flex items-center gap-0.5 text-yellow-500">
                        <LucideStar className="h-3.5 w-3.5 fill-current" />
                        <span className="font-semibold text-foreground ml-0.5">4.7</span>
                      </div>
                      <span>960 uses</span>
                    </div>
                    <Link
                      href="/explore"
                      className="w-full text-center block rounded-lg bg-zinc-100 dark:bg-zinc-900 py-1.5 text-xs font-bold hover:bg-primary hover:text-primary-foreground transition-all cursor-pointer"
                    >
                      Use Template
                    </Link>
                  </div>
                </div>
              </div>

              {/* Card 4 */}
              <div className="glass-panel rounded-xl overflow-hidden shadow-md flex flex-col h-[350px] border border-zinc-200/50 dark:border-zinc-800/50 transition-all hover:scale-[1.01]">
                <div className="h-36 bg-gradient-to-br from-pink-500/20 to-rose-500/20 flex items-center justify-center p-4 relative">
                  <span className="absolute top-3 left-3 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Ad Copy
                  </span>
                  <LucideZap className="h-10 w-10 text-rose-500/70" />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-1 text-left">
                    <h3 className="text-base font-bold text-foreground">High-ROAS Ad Copy</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      Build scroll-stopping hooks and engaging ad copy structures.
                    </p>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <div className="flex items-center gap-0.5 text-yellow-500">
                        <LucideStar className="h-3.5 w-3.5 fill-current" />
                        <span className="font-semibold text-foreground ml-0.5">4.9</span>
                      </div>
                      <span>1,430 uses</span>
                    </div>
                    <Link
                      href="/explore"
                      className="w-full text-center block rounded-lg bg-zinc-100 dark:bg-zinc-900 py-1.5 text-xs font-bold hover:bg-primary hover:text-primary-foreground transition-all cursor-pointer"
                    >
                      Use Template
                    </Link>
                  </div>
                </div>
              </div>

            </div>

          </div>
        </section>

        {/* 5. PRICING PLANS */}
        <section id="pricing" className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
            
            {/* Header */}
            <div className="text-center space-y-4 max-w-2xl mx-auto">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">Simple Transparent Rates</span>
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                A plan for every content scale
              </h2>
            </div>

            {/* Pricing Cards Grid */}
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3 max-w-5xl mx-auto">
              
              {/* Tier 1 - Free */}
              <div className="glass-panel rounded-2xl p-8 border border-zinc-200/50 dark:border-zinc-800/50 shadow flex flex-col justify-between h-[520px] text-left">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-foreground">Free Starter</h3>
                    <p className="text-xs text-muted-foreground">Experience autonomous draft workflows</p>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-foreground">$0</span>
                    <span className="text-xs text-muted-foreground">/ month</span>
                  </div>
                  <hr className="border-zinc-200 dark:border-zinc-850" />
                  <ul className="space-y-2.5 text-xs">
                    <li className="flex items-center gap-2">
                      <LucideCheck className="h-4 w-4 text-primary shrink-0" />
                      5 documents per month
                    </li>
                    <li className="flex items-center gap-2">
                      <LucideCheck className="h-4 w-4 text-primary shrink-0" />
                      10,000 words generated
                    </li>
                    <li className="flex items-center gap-2">
                      <LucideCheck className="h-4 w-4 text-primary shrink-0" />
                      Standard drafting models
                    </li>
                    <li className="flex items-center gap-2 text-muted-foreground line-through">
                      Custom prompts tuning
                    </li>
                    <li className="flex items-center gap-2 text-muted-foreground line-through">
                      Dedicated rewriter sidebar
                    </li>
                  </ul>
                </div>
                <Link
                  href="/register"
                  className="w-full text-center block rounded-lg border py-2.5 text-sm font-bold transition-all hover:bg-zinc-50 dark:hover:bg-zinc-900 cursor-pointer"
                >
                  Start Free
                </Link>
              </div>

              {/* Tier 2 - Pro */}
              <div className="glass-panel rounded-2xl p-8 border-2 border-primary shadow-lg flex flex-col justify-between h-[520px] relative text-left bg-gradient-to-b from-primary/5 via-transparent to-transparent">
                <span className="absolute -top-3 right-6 bg-primary text-primary-foreground text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  Most Popular
                </span>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-foreground">Professional</h3>
                    <p className="text-xs text-muted-foreground">Unlimited outputs for solo writers</p>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-foreground">$29</span>
                    <span className="text-xs text-muted-foreground">/ month</span>
                  </div>
                  <hr className="border-zinc-200 dark:border-zinc-800" />
                  <ul className="space-y-2.5 text-xs">
                    <li className="flex items-center gap-2">
                      <LucideCheck className="h-4 w-4 text-primary shrink-0" />
                      Unlimited documents
                    </li>
                    <li className="flex items-center gap-2">
                      <LucideCheck className="h-4 w-4 text-primary shrink-0" />
                      100,000 words generated
                    </li>
                    <li className="flex items-center gap-2">
                      <LucideCheck className="h-4 w-4 text-primary shrink-0" />
                      Access all pro templates
                    </li>
                    <li className="flex items-center gap-2">
                      <LucideCheck className="h-4 w-4 text-primary shrink-0" />
                      Dedicated rewriter sidebar
                    </li>
                    <li className="flex items-center gap-2">
                      <LucideCheck className="h-4 w-4 text-primary shrink-0" />
                      Fast Agent execution priority
                    </li>
                  </ul>
                </div>
                <Link
                  href="/register"
                  className="w-full text-center block rounded-lg bg-primary py-2.5 text-sm font-bold text-primary-foreground transition-all hover:bg-primary/95 cursor-pointer"
                >
                  Go Pro
                </Link>
              </div>

              {/* Tier 3 - Team */}
              <div className="glass-panel rounded-2xl p-8 border border-zinc-200/50 dark:border-zinc-800/50 shadow flex flex-col justify-between h-[520px] text-left">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-foreground">Team Workspace</h3>
                    <p className="text-xs text-muted-foreground">Scale workflows with multiple seats</p>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-foreground">$79</span>
                    <span className="text-xs text-muted-foreground">/ month</span>
                  </div>
                  <hr className="border-zinc-200 dark:border-zinc-850" />
                  <ul className="space-y-2.5 text-xs">
                    <li className="flex items-center gap-2">
                      <LucideCheck className="h-4 w-4 text-primary shrink-0" />
                      Everything in Pro
                    </li>
                    <li className="flex items-center gap-2">
                      <LucideCheck className="h-4 w-4 text-primary shrink-0" />
                      5 team seats included
                    </li>
                    <li className="flex items-center gap-2">
                      <LucideCheck className="h-4 w-4 text-primary shrink-0" />
                      500,000 words generated
                    </li>
                    <li className="flex items-center gap-2">
                      <LucideCheck className="h-4 w-4 text-primary shrink-0" />
                      Role-based ADMIN moderations
                    </li>
                    <li className="flex items-center gap-2">
                      <LucideCheck className="h-4 w-4 text-primary shrink-0" />
                      API integration channels
                    </li>
                  </ul>
                </div>
                <Link
                  href="/register"
                  className="w-full text-center block rounded-lg border py-2.5 text-sm font-bold transition-all hover:bg-zinc-50 dark:hover:bg-zinc-900 cursor-pointer"
                >
                  Start Teams
                </Link>
              </div>

            </div>

          </div>
        </section>

        {/* 6. STATISTICS COUNTER */}
        <section className="py-16 bg-primary text-primary-foreground relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent)]" />
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 text-center">
              <div className="space-y-2">
                <span className="text-4xl sm:text-5xl font-extrabold tracking-tight">
                  {userCount.toLocaleString()}+
                </span>
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-primary-foreground/80">
                  Global active writers
                </p>
              </div>
              <div className="space-y-2">
                <span className="text-4xl sm:text-5xl font-extrabold tracking-tight">
                  {wordCount.toLocaleString()}+
                </span>
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-primary-foreground/80">
                  High-converting words written
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 7. TESTIMONIALS */}
        <section className="py-20 bg-zinc-50 dark:bg-zinc-950/20 border-y border-zinc-200/40 dark:border-zinc-800/40">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
            
            {/* Header */}
            <div className="text-center space-y-4 max-w-2xl mx-auto">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">User Opinions</span>
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                What content teams say
              </h2>
            </div>

            {/* Grid 3 Columns */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              
              {/* Review 1 */}
              <div className="glass-panel p-6 rounded-xl shadow-md space-y-4 text-left">
                <div className="flex items-center gap-1 text-yellow-500">
                  {[...Array(5)].map((_, i) => (
                    <LucideStar key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-muted-foreground italic leading-relaxed">
                  "The Content Drafting agent literally shaved hours off my research. I just plug in the prompt parameters and let WriteFlow construct the sections."
                </p>
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-zinc-300 dark:bg-zinc-800 font-bold flex items-center justify-center text-xs">
                    AB
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-foreground">Arthur Bennett</h5>
                    <span className="text-[10px] text-muted-foreground">SEO Director, TechHub</span>
                  </div>
                </div>
              </div>

              {/* Review 2 */}
              <div className="glass-panel p-6 rounded-xl shadow-md space-y-4 text-left">
                <div className="flex items-center gap-1 text-yellow-500">
                  {[...Array(5)].map((_, i) => (
                    <LucideStar key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-muted-foreground italic leading-relaxed">
                  "Having an AI chat agent that actively reads my editor drafts and answers research queries is incredibly powerful. Highly recommend for copywriters."
                </p>
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-zinc-300 dark:bg-zinc-800 font-bold flex items-center justify-center text-xs">
                    SR
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-foreground">Sarah Rogers</h5>
                    <span className="text-[10px] text-muted-foreground">Head of Copy, PulseMedia</span>
                  </div>
                </div>
              </div>

              {/* Review 3 */}
              <div className="glass-panel p-6 rounded-xl shadow-md space-y-4 text-left">
                <div className="flex items-center gap-1 text-yellow-500">
                  {[...Array(5)].map((_, i) => (
                    <LucideStar key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-muted-foreground italic leading-relaxed">
                  "Admin-based moderations and real-time daily usage charts help us keep track of all AI spending easily. Absolute gamechanger for content management."
                </p>
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-zinc-300 dark:bg-zinc-800 font-bold flex items-center justify-center text-xs">
                    MK
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-foreground">Marcus Kaelen</h5>
                    <span className="text-[10px] text-muted-foreground">Operations VP, FlowCorp</span>
                  </div>
                </div>
              </div>

            </div>

          </div>
        </section>

        {/* 8. FAQ ACCORDIONS */}
        <section className="py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-12">
            
            {/* Header */}
            <div className="text-center space-y-4 max-w-2xl mx-auto">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">Clarifying Queries</span>
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Frequently asked questions
              </h2>
            </div>

            {/* Accordions Stack */}
            <div className="space-y-3">
              {[
                {
                  q: "How do WriteFlow AI agents work in the background?",
                  a: "Once you trigger a drafting or rewriting pipeline, our autonomous background agent structures the requested draft parameters, reviews the generated text with structural filters, and renders formatted copy ready for publication.",
                },
                {
                  q: "Can I connect custom social accounts to publish directly?",
                  a: "Yes. Once an AI drafting cycle compiles in your document editor, users can click publish, pushing the draft directly into verified linked channels as a live post.",
                },
                {
                  q: "Does the AI Chat Assistant understand my active workspace?",
                  a: "Absolutely. The chatbot sidebar reads the entire current editor canvas context, meaning it answers outline questions and drafts sections fully tailored to what you are currently writing.",
                },
                {
                  q: "How does the Admin role manage team tokens utilization?",
                  a: "Administrators get full analytics dashboard visuals tracking signups, AI calls, and content segments, as well as role management panels to modify user capabilities and control token bounds.",
                },
              ].map((faq, index) => (
                <div 
                  key={index}
                  className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background/50 overflow-hidden text-left"
                >
                  <button
                    onClick={() => toggleFaq(index)}
                    className="flex w-full items-center justify-between p-5 text-sm font-bold text-foreground hover:bg-zinc-50 dark:hover:bg-zinc-900/40 transition-all cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <LucideChevronDown className={`h-4.5 w-4.5 transition-all text-zinc-400 ${activeFaq === index ? "rotate-180 text-primary" : ""}`} />
                  </button>
                  {activeFaq === index && (
                    <div className="p-5 pt-0 text-xs text-muted-foreground leading-relaxed bg-zinc-50/30 dark:bg-zinc-950/10 border-t border-zinc-100 dark:border-zinc-900/60 animate-accordion-down">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>

          </div>
        </section>

        {/* 9. NEWSLETTER NEWS */}
        <section className="py-20 bg-zinc-50 dark:bg-zinc-950/20 border-t border-zinc-200/45 dark:border-zinc-800/45">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center space-y-6">
            
            <div className="space-y-3 max-w-xl mx-auto">
              <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
                Stay updated with AI workflows
              </h2>
              <p className="text-sm text-muted-foreground">
                Join our newsletter list to receive weekly blueprints on drafting prompts, tone metrics, and optimization hacks.
              </p>
            </div>

            {/* Newsletter form */}
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row items-stretch justify-center gap-2 max-w-md mx-auto">
              <input
                type="email"
                disabled={newsletterLoading || newsletterSuccess}
                placeholder="your@address.com"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="flex-1 rounded-lg border border-input bg-background/50 px-4 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary"
              />
              <button
                type="submit"
                disabled={newsletterLoading || newsletterSuccess}
                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/95 transition-all disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {newsletterLoading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                ) : (
                  <>
                    Subscribe
                    <LucideArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {newsletterError && (
              <p className="text-xs font-semibold text-destructive mt-1 text-center">
                {newsletterError}
              </p>
            )}

            {newsletterSuccess && (
              <div className="max-w-md mx-auto flex items-center justify-center gap-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs text-emerald-600 dark:text-emerald-400 font-semibold animate-fade-in">
                <LucideCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                Registration success! Check your inbox to verify subscription.
              </div>
            )}

          </div>
        </section>

      </main>

      {/* ----------------- Footer ----------------- */}
      <footer className="mt-auto border-t border-zinc-200/50 bg-background/30 dark:border-zinc-800/50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4 text-left">
            <div className="space-y-4">
              <h5 className="text-xs font-bold uppercase tracking-wider text-foreground">Core Services</h5>
              <ul className="space-y-2.5 text-xs">
                <li><Link href="/explore" className="text-muted-foreground hover:text-foreground">Explore Templates</Link></li>
                <li><Link href="#features" className="text-muted-foreground hover:text-foreground">AI Drafting</Link></li>
                <li><Link href="#features" className="text-muted-foreground hover:text-foreground">Tone Rewriting</Link></li>
              </ul>
            </div>
            <div className="space-y-4">
              <h5 className="text-xs font-bold uppercase tracking-wider text-foreground">Resources</h5>
              <ul className="space-y-2.5 text-xs">
                <li><Link href="#blog" className="text-muted-foreground hover:text-foreground">Blog</Link></li>
                <li><Link href="#about" className="text-muted-foreground hover:text-foreground">About Company</Link></li>
                <li><Link href="#contact" className="text-muted-foreground hover:text-foreground">Support Contact</Link></li>
              </ul>
            </div>
            <div className="space-y-4">
              <h5 className="text-xs font-bold uppercase tracking-wider text-foreground">Corporate Rules</h5>
              <ul className="space-y-2.5 text-xs">
                <li><Link href="#privacy" className="text-muted-foreground hover:text-foreground">Privacy Policy</Link></li>
                <li><Link href="#terms" className="text-muted-foreground hover:text-foreground">Terms of Service</Link></li>
              </ul>
            </div>
            <div className="space-y-4">
              <h5 className="text-xs font-bold uppercase tracking-wider text-foreground">Contact Coordinates</h5>
              <p className="text-xs text-muted-foreground leading-relaxed">
                WriteFlow AI, Inc.<br />
                Silicon Valley Office<br />
                support@writeflow.com
              </p>
            </div>
          </div>

          <hr className="border-zinc-200/50 dark:border-zinc-800/50 my-8" />

          {/* Copyright banner */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
            <span>&copy; {new Date().getFullYear()} WriteFlow AI. All rights reserved.</span>
            <div className="flex gap-4">
              <span className="hover:text-foreground cursor-pointer">Twitter</span>
              <span className="hover:text-foreground cursor-pointer">GitHub</span>
              <span className="hover:text-foreground cursor-pointer">LinkedIn</span>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}
