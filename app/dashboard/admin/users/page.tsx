"use client";

import * as React from "react";
import { 
  LucideUsers, LucideSearch, LucideShield, LucideShieldAlert, 
  LucideCheckCircle2, LucideChevronLeft, LucideChevronRight, 
  LucideUserX, LucideUserCheck 
} from "lucide-react";

interface UserItem {
  _id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  plan: "Free" | "Pro" | "Team";
  status: "Active" | "Banned";
  createdAt: string;
}

export default function ManageUsersPage() {
  // Page list states
  const [users, setUsers] = React.useState<UserItem[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [totalPages, setTotalPages] = React.useState<number>(1);
  const limit = 10;

  // Alerts states
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = React.useState<string | null>(null);

  const fetchUsers = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search: searchQuery,
        page: currentPage.toString(),
        limit: limit.toString(),
      });

      const res = await fetch(`/api/users?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setUsers(data.data);
        setTotalPages(Math.ceil(data.meta.total / limit) || 1);
      }
    } catch (err) {
      console.error("Failed to load users:", err);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, currentPage]);

  React.useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchUsers();
  };

  // Trigger Role change PATCH
  const handleChangeRole = async (userId: string, targetRole: "USER" | "ADMIN") => {
    setActionLoadingId(userId);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: targetRole }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.message || "Failed to update role.");
      } else {
        setSuccessMsg(`User role successfully changed to ${targetRole}.`);
        fetchUsers();
        setTimeout(() => setSuccessMsg(null), 2000);
      }
    } catch (err) {
      setErrorMsg("A network error occurred.");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Trigger Ban/Unban PATCH
  const handleToggleBan = async (userId: string, currentStatus: "Active" | "Banned") => {
    setActionLoadingId(userId);
    setErrorMsg(null);
    setSuccessMsg(null);
    
    const targetStatus = currentStatus === "Active" ? "Banned" : "Active";

    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: targetStatus }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.message || "Failed to toggle ban status.");
      } else {
        setSuccessMsg(`User account is now successfully ${targetStatus}.`);
        fetchUsers();
        setTimeout(() => setSuccessMsg(null), 2000);
      }
    } catch (err) {
      setErrorMsg("A network error occurred.");
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="space-y-6 text-left max-w-7xl">
      
      {/* ----------------- Header ----------------- */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200/50 dark:border-zinc-800/50 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
            <LucideUsers className="h-7 w-7 text-primary" />
            Manage Team Accounts
          </h1>
          <p className="text-xs text-muted-foreground">
            Promote user privileges between roles, enforce safety account bans, and view registered team profiles.
          </p>
        </div>
      </div>

      {/* Alert Banners */}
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

      {/* ----------------- Search Filters Toolbar ----------------- */}
      <div className="flex items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search users by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background pl-9 pr-4 py-2.5 text-xs outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
          />
          <LucideSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
        </form>
        <div className="hidden sm:block text-xs font-semibold text-muted-foreground">
          Total Directory: {users.length} Users Listed
        </div>
      </div>

      {/* ----------------- Users Grid/Table Directory ----------------- */}
      {loading ? (
        
        // TABLE PULSING SKELETON ROW PLACEMENTS
        <div className="glass-panel rounded-xl overflow-hidden border border-zinc-200/50 dark:border-zinc-800/50 shadow animate-pulse">
          <div className="bg-zinc-50 dark:bg-zinc-900/40 h-11 w-full" />
          <div className="p-4 space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="flex gap-4 items-center">
                <div className="h-4 bg-zinc-200/60 dark:bg-zinc-900/60 w-1/5 rounded" />
                <div className="h-4 bg-zinc-200/60 dark:bg-zinc-900/60 w-1/4 rounded" />
                <div className="h-4 bg-zinc-200/60 dark:bg-zinc-900/60 w-1/12 rounded" />
                <div className="h-4 bg-zinc-200/60 dark:bg-zinc-900/60 w-1/12 rounded" />
                <div className="h-4 bg-zinc-200/60 dark:bg-zinc-900/60 w-1/6 rounded" />
                <div className="h-4 bg-zinc-200/60 dark:bg-zinc-900/60 w-1/12 rounded" />
              </div>
            ))}
          </div>
        </div>

      ) : users.length > 0 ? (
        
        // DIRECTORY TABLE
        <div className="glass-panel rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow overflow-x-auto">
          <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-800 text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-900/40">
              <tr>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-zinc-500 text-left">Name & Email</th>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-zinc-500 text-left w-32">Role Access</th>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-zinc-500 text-left w-24">Pricing Plan</th>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-zinc-500 text-left w-36">Join Date</th>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-zinc-500 text-left w-24">Status</th>
                <th className="px-6 py-4 font-bold uppercase tracking-wider text-zinc-500 text-right w-36">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/50 dark:divide-zinc-800/50 bg-background/30">
              {users.map((item) => {
                const isLoadingAction = actionLoadingId === item._id;
                return (
                  <tr key={item._id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10 transition-all">
                    
                    {/* Name & email columns */}
                    <td className="px-6 py-4 whitespace-nowrap text-left">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                          {item.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div className="text-left">
                          <p className="text-xs font-bold text-foreground truncate">{item.name}</p>
                          <span className="text-[10px] text-muted-foreground block">{item.email}</span>
                        </div>
                      </div>
                    </td>

                    {/* Role dropdown select */}
                    <td className="px-6 py-4 whitespace-nowrap text-left">
                      <select
                        value={item.role}
                        disabled={isLoadingAction}
                        onChange={(e) => handleChangeRole(item._id, e.target.value as any)}
                        className="rounded bg-zinc-100 dark:bg-zinc-900 px-2 py-1 text-[11px] font-semibold cursor-pointer outline-none border border-transparent hover:border-zinc-200 dark:hover:border-zinc-800 text-foreground"
                      >
                        <option value="USER">USER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>

                    {/* Pricing plan badge */}
                    <td className="px-6 py-4 whitespace-nowrap text-left">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-primary/5 text-primary border border-primary/10">
                        {item.plan}
                      </span>
                    </td>

                    {/* Join date */}
                    <td className="px-6 py-4 whitespace-nowrap text-left text-muted-foreground">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>

                    {/* Status badge */}
                    <td className="px-6 py-4 whitespace-nowrap text-left">
                      <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] inline-flex items-center gap-1 ${
                        item.status === "Banned" 
                          ? "bg-rose-500/10 text-rose-500" 
                          : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${item.status === "Banned" ? "bg-rose-500" : "bg-emerald-500"}`} />
                        {item.status}
                      </span>
                    </td>

                    {/* Ban toggle action buttons */}
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <button
                        onClick={() => handleToggleBan(item._id, item.status)}
                        disabled={isLoadingAction}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[10px] font-extrabold shadow-sm transition-all cursor-pointer ${
                          item.status === "Active"
                            ? "bg-rose-500 text-white hover:bg-rose-600"
                            : "bg-emerald-500 text-white hover:bg-emerald-600"
                        } disabled:opacity-40`}
                      >
                        {item.status === "Active" ? (
                          <>
                            <LucideUserX className="h-3.5 w-3.5" />
                            Ban User
                          </>
                        ) : (
                          <>
                            <LucideUserCheck className="h-3.5 w-3.5" />
                            Activate
                          </>
                        )}
                      </button>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

      ) : (
        
        // EMPTY STATE DIRECTORY
        <div className="glass-panel py-16 px-4 text-center rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800">
          <div className="h-12 w-12 rounded-full bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center mx-auto mb-4">
            <LucideShield className="h-6 w-6 text-zinc-400" />
          </div>
          <h3 className="text-base font-bold text-foreground">No accounts found</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
            We couldn't find any team profiles matching "{searchQuery}" in our directory ledger.
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              fetchUsers();
            }}
            className="mt-4 rounded-lg border px-4 py-2 text-xs font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all cursor-pointer"
          >
            Clear Search
          </button>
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
