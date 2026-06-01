"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import { 
  LucideSparkles, LucideMenu, LucideX, LucideSun, LucideMoon, 
  LucideFileText, LucideUser, LucideHistory, LucideCompass, 
  LucideBarChart4, LucideUsers, LucideLayoutGrid, LucideMessageSquare, 
  LucideSettings, LucideLogOut, LucideChevronDown 
} from "lucide-react";

interface DashboardShellProps {
  children: React.ReactNode;
  user: {
    id: string;
    name: string;
    email: string;
    role: "USER" | "ADMIN";
    avatar: string;
  };
}

export default function DashboardShell({ children, user }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  
  // UI states
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = React.useState(false);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleProfileDropdown = () => setProfileDropdownOpen(!profileDropdownOpen);

  const userNav = [
    { name: "My Documents", href: "/dashboard/user/documents", icon: LucideFileText },
    { name: "My Profile", href: "/dashboard/user/profile", icon: LucideUser },
    { name: "AI Usage History", href: "/dashboard/user/usage", icon: LucideHistory },
    { name: "Explore Blueprints", href: "/explore", icon: LucideCompass },
  ];

  const adminNav = [
    { name: "Analytics Overview", href: "/dashboard/admin/analytics", icon: LucideBarChart4 },
    { name: "Manage Users", href: "/dashboard/admin/users", icon: LucideUsers },
    { name: "Manage Templates", href: "/dashboard/admin/templates", icon: LucideLayoutGrid },
    { name: "Manage Reviews", href: "/dashboard/admin/reviews", icon: LucideMessageSquare },
    { name: "Site Settings", href: "/dashboard/admin/settings", icon: LucideSettings },
  ];

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/" });
  };

  return (
    <div className="flex h-screen bg-zinc-50 dark:bg-[#0a0a0a] overflow-hidden">
      
      {/* ----------------- 1. Desktop Sidebar (Hidden on mobile) ----------------- */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-zinc-200/50 bg-background dark:border-zinc-800/50 z-20">
        
        {/* Brand Header */}
        <div className="flex h-16 items-center px-6 border-b border-zinc-200/50 dark:border-zinc-800/50">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-md transition-all group-hover:scale-105">
              <LucideSparkles className="h-4 w-4" />
            </div>
            <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-primary to-indigo-500 bg-clip-text text-transparent">
              WriteFlow AI
            </span>
          </Link>
        </div>

        {/* Sidebar Navigation */}
        <div className="flex-1 flex flex-col justify-between overflow-y-auto p-4 space-y-6">
          <div className="space-y-6">
            
            {/* User Navigation Links */}
            <div className="space-y-1.5 text-left">
              <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                Workspace
              </span>
              {userNav.map((item) => {
                const isActive = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                      isActive 
                        ? "bg-primary text-primary-foreground shadow-md" 
                        : "text-muted-foreground hover:bg-zinc-100 dark:hover:bg-zinc-900/60 hover:text-foreground"
                    }`}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    {item.name}
                  </Link>
                );
              })}
            </div>

            {/* Admin Navigation Links (Only shown to Admin roles) */}
            {user.role === "ADMIN" && (
              <div className="space-y-1.5 text-left">
                <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                  Administration
                </span>
                {adminNav.map((item) => {
                  const isActive = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                        isActive 
                          ? "bg-primary text-primary-foreground shadow-md" 
                          : "text-muted-foreground hover:bg-zinc-100 dark:hover:bg-zinc-900/60 hover:text-foreground"
                      }`}
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            )}

          </div>

          {/* User footer credentials info */}
          <div className="border-t border-zinc-200/50 dark:border-zinc-800/50 pt-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 px-2 py-1">
              <div className="h-8 w-8 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center text-xs font-bold text-foreground">
                {user.name.substring(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-xs font-bold text-foreground truncate">{user.name}</p>
                <span className="text-[9px] uppercase font-semibold text-primary block mt-0.5">{user.role} Account</span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-zinc-500 hover:text-destructive hover:bg-destructive/5 transition-all cursor-pointer"
            >
              <LucideLogOut className="h-4 w-4 shrink-0" />
              Sign Out
            </button>
          </div>

        </div>
      </aside>

      {/* ----------------- 2. Mobile Sidebar Overlay Drawer ----------------- */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Backdrop mask */}
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={toggleSidebar}
          />
          {/* Drawer panel */}
          <aside className="relative flex flex-col w-64 bg-background border-r border-zinc-200 dark:border-zinc-800 p-4 space-y-6 z-10 animate-fade-in-left">
            <div className="flex items-center justify-between border-b pb-4">
              <Link href="/" className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <LucideSparkles className="h-4 w-4" />
                </div>
                <span className="text-base font-bold text-foreground">WriteFlow AI</span>
              </Link>
              <button 
                onClick={toggleSidebar} 
                className="flex h-8 w-8 items-center justify-center border rounded-lg"
              >
                <LucideX className="h-4 w-4" />
              </button>
            </div>
            
            <div className="flex-1 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-6">
                
                {/* User Nav */}
                <div className="space-y-1.5 text-left">
                  <span className="px-3 text-[9px] font-bold text-zinc-400 block">Workspace</span>
                  {userNav.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={toggleSidebar}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold ${
                        pathname.startsWith(item.href) ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-zinc-100 dark:hover:bg-zinc-900/60"
                      }`}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.name}
                    </Link>
                  ))}
                </div>

                {/* Admin Nav */}
                {user.role === "ADMIN" && (
                  <div className="space-y-1.5 text-left">
                    <span className="px-3 text-[9px] font-bold text-zinc-400 block">Administration</span>
                    {adminNav.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={toggleSidebar}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold ${
                          pathname.startsWith(item.href) ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-zinc-100 dark:hover:bg-zinc-900/60"
                        }`}
                      >
                        <item.icon className="h-4 w-4" />
                        {item.name}
                      </Link>
                    ))}
                  </div>
                )}

              </div>

              {/* Mobile Footer */}
              <div className="border-t pt-4 space-y-2">
                <div className="flex items-center gap-2 py-1">
                  <div className="h-8 w-8 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center font-bold text-xs">
                    {user.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-foreground">{user.name}</p>
                    <span className="text-[9px] font-semibold text-primary">{user.role}</span>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-zinc-500 hover:text-destructive cursor-pointer"
                >
                  <LucideLogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* ----------------- 3. Content Panel Workspace ----------------- */}
      <div className="flex-1 flex flex-col md:pl-64 overflow-hidden">
        
        {/* Sticky Dashboard Navbar */}
        <header className="flex h-16 items-center justify-between border-b border-zinc-200/50 bg-background dark:border-zinc-800/50 px-6 shrink-0 z-10">
          
          {/* Left panel Hamburger toggle for mobile */}
          <button
            onClick={toggleSidebar}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 md:hidden cursor-pointer"
          >
            <LucideMenu className="h-5 w-5 text-foreground" />
          </button>
          <div className="hidden md:block" />

          {/* Right panel dropdown, toggle themes, alerts */}
          <div className="flex items-center gap-3 relative">
            
            {/* Theme selector */}
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all cursor-pointer"
            >
              <LucideSun className="h-4.5 w-4.5 dark:hidden" />
              <LucideMoon className="h-4.5 w-4.5 hidden dark:block" />
            </button>

            {/* Profile Menu Trigger */}
            <div className="relative">
              <button
                onClick={toggleProfileDropdown}
                className="flex items-center gap-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 p-1.5 transition-all focus:outline-none cursor-pointer"
              >
                <div className="h-7 w-7 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                  {user.name.substring(0, 2).toUpperCase()}
                </div>
                <span className="hidden sm:block text-xs font-bold text-foreground">
                  {user.name}
                </span>
                <LucideChevronDown className="h-3.5 w-3.5 text-zinc-400" />
              </button>

              {/* Floating Profile dropdown */}
              {profileDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setProfileDropdownOpen(false)} />
                  <div className="absolute right-0 mt-2 w-48 rounded-xl border border-zinc-200/60 dark:border-zinc-800/60 bg-background shadow-xl p-1.5 z-40 text-left animate-fade-in-top">
                    <Link
                      href="/dashboard/user/profile"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-900 text-muted-foreground hover:text-foreground transition-all"
                    >
                      <LucideUser className="h-4 w-4" />
                      View Profile
                    </Link>
                    <Link
                      href="/dashboard/admin/settings"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-900 text-muted-foreground hover:text-foreground transition-all"
                    >
                      <LucideSettings className="h-4 w-4" />
                      Settings Portal
                    </Link>
                    <hr className="border-zinc-200 dark:border-zinc-850 my-1" />
                    <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        handleLogout();
                      }}
                      className="flex w-full items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-destructive hover:bg-destructive/5 transition-all cursor-pointer text-left"
                    >
                      <LucideLogOut className="h-4 w-4" />
                      Logout Workspace
                    </button>
                  </div>
                </>
              )}
            </div>

          </div>

        </header>

        {/* ----------------- 4. Render Active View ----------------- */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-zinc-50/50 dark:bg-black relative">
          {children}
        </main>

      </div>
    </div>
  );
}
