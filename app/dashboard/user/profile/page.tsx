"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { 
  LucideUser, LucideSparkles, LucideCheckCircle2, LucideLock, 
  LucideFileText, LucidePenTool, LucideActivity, LucideCrown 
} from "lucide-react";

// Pre-seeded list of premium avatars users can choose from
const AVATAR_OPTIONS = [
  { name: "Abstract Brain", path: "/avatars/ai-brain.png" },
  { name: "Writer Persona", path: "/avatars/writer.png" },
  { name: "SaaS Professional", path: "/avatars/pro.png" },
  { name: "Cyber Avatar Male", path: "/avatars/male.png" },
  { name: "Cyber Avatar Female", path: "/avatars/female.png" },
  { name: "Creative Designer", path: "/avatars/creative.png" }
];

export default function MyProfilePage() {
  const { data: session, update } = useSession();

  // Profile data states
  const [name, setName] = React.useState<string>("");
  const [bio, setBio] = React.useState<string>("");
  const [avatar, setAvatar] = React.useState<string>("");
  const [plan, setPlan] = React.useState<string>("Free");
  
  // Usage Statistics states
  const [stats, setStats] = React.useState({ documentsCreated: 0, totalWordsGenerated: 0 });
  const [loading, setLoading] = React.useState<boolean>(true);
  
  // Progress states
  const [saveLoading, setSaveLoading] = React.useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = React.useState<boolean>(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (session?.user?.id) {
      const loadProfileData = async () => {
        try {
          const res = await fetch(`/api/users/${session.user.id}`);
          const result = await res.json();
          
          if (result.success && result.data) {
            setName(result.data.name);
            setBio(result.data.bio || "");
            setAvatar(result.data.avatar || "/avatars/default.png");
            setPlan(result.data.plan || "Free");
            if (result.data.stats) {
              setStats(result.data.stats);
            }
          }
        } catch (err) {
          console.error("Failed to load user profile:", err);
        } finally {
          setLoading(false);
        }
      };

      loadProfileData();
    }
  }, [session]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSaveSuccess(false);

    if (!name.trim()) {
      setSaveError("Name cannot be left blank.");
      return;
    }

    setSaveLoading(true);

    try {
      const res = await fetch(`/api/users/${session?.user?.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, bio, avatar }),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        setSaveError(result.message || "Failed to update profile.");
      } else {
        setSaveSuccess(true);
        // CRITICAL: Trigger NextAuth session update to immediately sync UI headers/sidebars
        await update({ name, avatar });
        setTimeout(() => setSaveSuccess(false), 2500);
      }
    } catch (err) {
      setSaveError("A network error occurred. Please try again.");
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
          <p className="text-sm font-semibold text-muted-foreground">Hydrating your profile aggregates...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left max-w-4xl">
      
      {/* ----------------- Header ----------------- */}
      <div className="border-b border-zinc-200/50 dark:border-zinc-800/50 pb-5">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
          <LucideUser className="h-7 w-7 text-primary" />
          My Profile & Settings
        </h1>
        <p className="text-xs text-muted-foreground">
          View your usage statistics, update workspace details, and select account avatars.
        </p>
      </div>

      {/* Alert Notices */}
      {saveSuccess && (
        <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs text-emerald-600 dark:text-emerald-400 font-semibold animate-fade-in">
          <LucideCheckCircle2 className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
          Profile updated successfully! Session tokens synced.
        </div>
      )}
      {saveError && (
        <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive">
          <span>{saveError}</span>
        </div>
      )}

      {/* ----------------- Stats & Plan Section ----------------- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Card 1: Plan type */}
        <div className="glass-panel p-5 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 flex items-center gap-4">
          <div className="h-11 w-11 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <LucideCrown className="h-6 w-6" />
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Pricing Plan</span>
            <p className="text-sm font-extrabold text-foreground">{plan} Tier</p>
          </div>
        </div>

        {/* Card 2: Documents count */}
        <div className="glass-panel p-5 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 flex items-center gap-4">
          <div className="h-11 w-11 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <LucideFileText className="h-6 w-6" />
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Documents Drafted</span>
            <p className="text-sm font-extrabold text-foreground">{stats.documentsCreated} Files</p>
          </div>
        </div>

        {/* Card 3: Words count */}
        <div className="glass-panel p-5 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 flex items-center gap-4">
          <div className="h-11 w-11 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-500">
            <LucideSparkles className="h-6 w-6" />
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">AI Words Written</span>
            <p className="text-sm font-extrabold text-foreground">{stats.totalWordsGenerated.toLocaleString()} Words</p>
          </div>
        </div>

      </div>

      {/* ----------------- Profile Forms Section ----------------- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Column Left (2/3 width) - Edit Form */}
        <div className="md:col-span-2 glass-panel p-6 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 space-y-4">
          <h3 className="text-sm font-bold text-foreground">Workspace details</h3>
          <form onSubmit={handleProfileSave} className="space-y-4">
            
            <div>
              <label htmlFor="profile-name" className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Work Name
              </label>
              <input
                id="profile-name"
                type="text"
                placeholder="Arthur Bennett"
                disabled={saveLoading}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background/50 px-3 py-2 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label htmlFor="profile-email" className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Email Address (Locked)
              </label>
              <div className="relative">
                <input
                  id="profile-email"
                  type="email"
                  disabled
                  value={session?.user?.email || ""}
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-850 bg-zinc-100 dark:bg-zinc-950/45 px-3 pl-9 py-2 text-xs outline-none text-muted-foreground"
                />
                <LucideLock className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
              </div>
            </div>

            <div>
              <label htmlFor="profile-bio" className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Professional Bio
              </label>
              <textarea
                id="profile-bio"
                rows={4}
                placeholder="Tell us about your content objective (e.g. SMM lead driving conversions)..."
                disabled={saveLoading}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background/50 px-3 py-2 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>

            <button
              type="submit"
              disabled={saveLoading}
              className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow hover:bg-primary/95 transition-all disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {saveLoading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                "Save Profile Changes"
              )}
            </button>

          </form>
        </div>

        {/* Column Right (1/3 width) - Avatar Picker */}
        <div className="glass-panel p-6 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 space-y-4">
          <div className="text-center space-y-3">
            <h3 className="text-sm font-bold text-foreground">Select Avatar</h3>
            
            {/* Display Active Avatar Preview */}
            <div className="relative inline-block">
              <div className="h-20 w-20 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center font-bold text-2xl border-2 border-primary ring-2 ring-primary/10 overflow-hidden mx-auto font-mono">
                {avatar && avatar !== "/avatars/default.png" ? (
                  <div className="flex items-center justify-center h-full w-full bg-gradient-to-br from-primary/20 to-indigo-500/20 text-foreground">
                    {name.substring(0, 2).toUpperCase()}
                  </div>
                ) : (
                  name.substring(0, 2).toUpperCase()
                )}
              </div>
              <span className="absolute bottom-0 right-1/2 translate-x-10 bg-primary h-5 w-5 rounded-full flex items-center justify-center text-[10px] text-primary-foreground font-bold shadow border border-background">
                ✓
              </span>
            </div>
            
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              Choose one of our premium preset blueprints to customize your avatar.
            </p>
          </div>

          <hr className="border-zinc-200 dark:border-zinc-800" />

          {/* Grid of Avatars */}
          <div className="grid grid-cols-3 gap-2.5">
            {AVATAR_OPTIONS.map((opt) => {
              const isSelected = avatar === opt.path;
              return (
                <button
                  key={opt.name}
                  type="button"
                  onClick={() => setAvatar(opt.path)}
                  className={`relative p-1 rounded-xl border flex flex-col items-center justify-center h-14 bg-background/50 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all cursor-pointer ${
                    isSelected ? "border-primary bg-primary/5 ring-1 ring-primary/25" : "border-zinc-200 dark:border-zinc-800"
                  }`}
                  title={opt.name}
                >
                  <div className="h-7 w-7 rounded-full bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center text-[10px] font-bold text-zinc-500 uppercase font-mono">
                    {opt.name.substring(0, 2)}
                  </div>
                  <span className="text-[8px] text-muted-foreground mt-1 truncate max-w-full px-0.5">
                    {opt.name.split(" ")[0]}
                  </span>
                </button>
              );
            })}
          </div>

        </div>

      </div>

    </div>
  );
}
