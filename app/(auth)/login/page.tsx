"use client";

import * as React from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { LucideShieldAlert, LucideCheckCircle2, LucideSparkles, LucideArrowRight, LucideEye, LucideEyeOff } from "lucide-react";

// Form Validation Schema using Zod
const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters long." }),
});

type LoginFields = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [showPassword, setShowPassword] = React.useState<boolean>(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFields>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFields) => {
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (res?.error) {
        // Handle invalid credentials or account ban errors
        setErrorMsg(res.error === "CredentialsSignin" ? "Invalid email or password." : res.error);
        setIsLoading(false);
      } else {
        setSuccessMsg("Logged in successfully! Redirecting to workspace...");
        setTimeout(() => {
          router.push("/dashboard");
          router.refresh();
        }, 1200);
      }
    } catch (error) {
      setErrorMsg("An unexpected network error occurred.");
      setIsLoading(false);
    }
  };

  // Helper to trigger fast autofill login for testing
  const handleDemoLogin = (role: "user" | "admin") => {
    const email = role === "user" ? "user@writeflow.com" : "admin@writeflow.com";
    const password = "123456";
    setValue("email", email);
    setValue("password", password);
    handleSubmit(onSubmit)();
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
            Welcome back
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Step into your AI-powered content workspace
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
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Secret Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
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
                  Enter Workspace
                  <LucideArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Social Separator */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-200 dark:border-zinc-800" />
            </div>
            <div className="relative flex justify-center text-xs font-semibold uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or Connect With</span>
            </div>
          </div>

          {/* Social login Google */}
          <button
            type="button"
            onClick={() => signIn("google")}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-input bg-background/50 py-2 text-sm font-medium text-foreground transition-all hover:bg-accent/50 cursor-pointer"
          >
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" width="24" height="24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Sign in with Google
          </button>

          {/* Quick Demo Logins */}
          <div className="mt-6 rounded-xl border border-zinc-200/60 dark:border-zinc-800/60 bg-zinc-50/50 dark:bg-zinc-950/20 p-4">
            <h4 className="text-xs font-bold uppercase tracking-wide text-zinc-500 mb-3 text-center">
              Quick Student Demo Login
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleDemoLogin("user")}
                className="flex flex-col items-center justify-center rounded-lg border border-primary/20 bg-primary/5 hover:bg-primary/10 py-2 transition-all cursor-pointer group"
              >
                <span className="text-xs font-semibold text-foreground group-hover:text-primary">
                  User Workspace
                </span>
                <span className="text-[10px] text-muted-foreground mt-0.5">
                  Autofill & Login
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin("admin")}
                className="flex flex-col items-center justify-center rounded-lg border border-violet-500/20 bg-violet-500/5 hover:bg-violet-500/10 py-2 transition-all cursor-pointer group"
              >
                <span className="text-xs font-semibold text-foreground group-hover:text-violet-500">
                  Admin Panel
                </span>
                <span className="text-[10px] text-muted-foreground mt-0.5">
                  Autofill & Login
                </span>
              </button>
            </div>
          </div>

        </div>

        {/* Footer Info */}
        <div className="text-center text-sm text-muted-foreground">
          New to WriteFlow AI?{" "}
          <Link href="/register" className="font-semibold text-primary hover:underline">
            Create an account
          </Link>
        </div>

      </div>
    </div>
  );
}
