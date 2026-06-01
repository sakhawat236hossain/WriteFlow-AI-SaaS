"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { LucideShieldAlert, LucideCheckCircle2, LucideSparkles, LucideArrowRight, LucideMail } from "lucide-react";

// Forgot Password Schema
const forgotPasswordSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
});

type ForgotPasswordFields = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFields>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: ForgotPasswordFields) => {
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      // Simulate API call to send reset email
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setSuccessMsg(
        `If an account exists for ${data.email}, a secure reset link has been dispatched to your inbox.`
      );
      setIsLoading(false);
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
            Reset secret key
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            We will dispatch a secure reset link directly to your inbox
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
          {!successMsg ? (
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
                    Send Recovery Link
                    <LucideMail className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="text-center py-4 space-y-4">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Did not receive the email? Make sure to check your spam folder.
              </p>
              <button
                type="button"
                onClick={() => setSuccessMsg(null)}
                className="text-sm font-semibold text-primary hover:underline cursor-pointer"
              >
                Try entering email again
              </button>
            </div>
          )}

        </div>

        {/* Footer Info */}
        <div className="text-center text-sm text-muted-foreground">
          Remembered your security code?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Go back to Login
          </Link>
        </div>

      </div>
    </div>
  );
}
