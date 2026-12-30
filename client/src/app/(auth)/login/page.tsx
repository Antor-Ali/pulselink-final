"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, AlertCircle, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { AuthArt } from "@/components/auth-art";
import { useAuth } from "@/components/auth-provider";
import { Brand } from "@/components/brand";
import { useToast } from "@/components/toast-provider";
import { Spinner } from "@/components/ui";
import { cn, extractErrorMessage } from "@/lib/utils";

function safeNextPath(): string {
  if (typeof window === "undefined") return "/dashboard";
  const next = new URLSearchParams(window.location.search).get("next");
  if (next && next.startsWith("/") && !next.startsWith("//")) return next;
  return "/dashboard";
}

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: { email?: string; password?: string } = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = "Enter a valid email address.";
    if (!password) nextErrors.password = "Please enter your password.";
    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      toast(`Welcome back, ${user.name.split(" ")[0]}!`, "success");
      router.replace(safeNextPath());
    } catch (error) {
      setFormError(extractErrorMessage(error, "We couldn't log you in. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 min-h-screen lg:grid-cols-[1.02fr_0.98fr]">
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-14 xl:px-20">
        <div className="flex items-center justify-between">
          <Brand />
          <Link href="/" className="text-xs font-bold text-muted transition hover:text-oxblood">
            ← Back to home
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[440px] animate-fade-up">
            <p className="eyebrow">
              <span className="size-1.5 rounded-full bg-crimson" aria-hidden />
              Welcome back
            </p>
            <h1 className="mt-5 font-display text-[2.4rem] leading-[1.05] tracking-[-0.035em] text-oxblood sm:text-[2.9rem]">
              Good to see you again.
            </h1>
            <p className="mt-3 text-sm leading-7 text-muted">
              Log in to manage your requests, update your donor profile or check who needs blood near you.
            </p>

            {formError ? (
              <div
                role="alert"
                className="mt-6 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold leading-6 text-red-700"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                {formError}
              </div>
            ) : null}

            <form onSubmit={onSubmit} noValidate className="mt-7 space-y-5">
              <div>
                <label htmlFor="login-email" className="field-label">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted/70" aria-hidden />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (errors.email) setErrors((current) => ({ ...current, email: undefined }));
                      if (formError) setFormError("");
                    }}
                    placeholder="you@example.com"
                    className={cn("input h-12 pl-11", errors.email && "input-error")}
                    aria-invalid={Boolean(errors.email)}
                  />
                </div>
                {errors.email ? <p className="field-error">{errors.email}</p> : null}
              </div>

              <div>
                <label htmlFor="login-password" className="field-label">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted/70" aria-hidden />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      if (errors.password) setErrors((current) => ({ ...current, password: undefined }));
                      if (formError) setFormError("");
                    }}
                    placeholder="Enter your password"
                    className={cn("input h-12 pl-11 pr-12", errors.password && "input-error")}
                    aria-invalid={Boolean(errors.password)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted transition hover:bg-oxblood/5 hover:text-oxblood"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                  </button>
                </div>
                {errors.password ? <p className="field-error">{errors.password}</p> : null}
              </div>

              <button type="submit" disabled={submitting} className="btn btn-lg btn-primary group mt-2 w-full">
                {submitting ? <Spinner className="size-[18px]" /> : null}
                {submitting ? "Signing you in…" : "Log in to PulseLink"}
                {!submitting ? (
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                ) : null}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-muted">
              New to PulseLink?{" "}
              <Link href="/register" className="link-underline">
                Create a donor account
              </Link>
            </p>

            <div className="mt-8 flex items-start gap-2.5 rounded-2xl border border-line bg-cream px-4 py-3 text-xs leading-5 text-muted">
              <span className="mt-1 size-1.5 shrink-0 rounded-full bg-sage" aria-hidden />
              Your session stays signed in when you refresh private pages, so you won&apos;t be sent back to
              this screen while you work.
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] font-semibold text-muted/70 lg:text-left">
          © {new Date().getFullYear()} PulseLink · Every drop finds its match.
        </p>
      </div>

      <div className="hidden p-4 lg:block">
        <AuthArt variant="login" />
      </div>
    </div>
  );
}
