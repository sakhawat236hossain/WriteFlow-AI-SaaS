"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { LucideShieldAlert, LucideCheckCircle2, LucideSparkles, LucideArrowRight, LucideEye, LucideEyeOff } from "lucide-react";

// Register Validation Schema
const registerSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters long." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters long." }),
});

type RegisterFields = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [showPassword, setShowPassword] = React.useState<boolean>(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFields>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: RegisterFields) => {
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setErrorMsg(result.message || "Registration failed. Please try again.");
        setIsLoading(false);
      } else {
        setSuccessMsg(result.message || "Account created! Redirecting to login...");
        setTimeout(() => {
          router.push("/login");
        }, 1500);
      }
    } catch (error) {
      setErrorMsg("An unexpected network error occurred.");
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-radial from-zinc-100 to-white px-4 py-12 dark:from-zinc-950 dark:to-black">
      <div className="w-full max-w-md space-y-6">
        
        {/* Brand Header */}
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md transition-all group-hover:scale-105">
              <LucideSparkles className="h-5 w-5" />
            </div>
            <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-primary to-violet-500 bg-clip-text text-transparent">
              WriteFlow AI
            </span>
          </Link>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground">
            Create your account
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Get started for free and build stellar content
          </p>
        </div>

        {/* Card Frame */}
        <div className="glass-panel rounded-2xl p-8 shadow-2xl transition-all border border-zinc-200/50 dark:border-zinc-800/50">
          
          {/* Alerts Panel */}
          {errorMsg && (
            <div className="mb-4 flex items-start gap-3 rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
              <LucideShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 flex items-start gap-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 text-sm text-emerald-600 dark:text-emerald-400">
              <LucideCheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                disabled={isLoading}
                placeholder="Jane Doe"
                className={`w-full rounded-lg border bg-background/50 px-3 py-2 text-sm outline-none transition-all placeholder:text-zinc-400 focus:border-primary focus:ring-1 focus:ring-primary dark:placeholder:text-zinc-600 ${
                  errors.name ? "border-destructive focus:ring-destructive" : "border-input"
                }`}
                {...register("register" as any, register("name"))}
              />
              {errors.name && (
                <p className="mt-1 text-xs text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Work Email Address
              </label>
              <input
                id="email"
                type="email"
                disabled={isLoading}
                placeholder="you@company.com"
                className={`w-full rounded-lg border bg-background/50 px-3 py-2 text-sm outline-none transition-all placeholder:text-zinc-400 focus:border-primary focus:ring-1 focus:ring-primary dark:placeholder:text-zinc-600 ${
                  errors.email ? "border-destructive focus:ring-destructive" : "border-input"
                }`}
                {...register("register" as any, register("email"))}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Secret Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  disabled={isLoading}
                  placeholder="••••••••"
                  className={`w-full rounded-lg border bg-background/50 pl-3 pr-10 py-2 text-sm outline-none transition-all placeholder:text-zinc-400 focus:border-primary focus:ring-1 focus:ring-primary dark:placeholder:text-zinc-600 ${
                    errors.password ? "border-destructive focus:ring-destructive" : "border-input"
                  }`}
                  {...register("register" as any, register("password"))}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                >
                  {showPassword ? (
                    <LucideEyeOff className="h-4 w-4" />
                  ) : (
                    <LucideEye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-destructive">{errors.password.message}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/95 hover:shadow-lg disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
              ) : (
                <>
                  Register & Create Account
                  <LucideArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

        </div>

        {/* Footer Info */}
        <div className="text-center text-sm text-muted-foreground">
          Already have a workspace?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Log in here
          </Link>
        </div>

      </div>
    </div>
  );
}
