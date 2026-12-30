"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/components/auth-provider";
import { BrandMark } from "@/components/brand";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      const next = pathname && pathname.startsWith("/dashboard") ? pathname : "/dashboard";
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [loading, user, pathname, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-paper px-6">
        <div className="relative flex size-16 items-center justify-center">
          <span className="absolute inset-0 animate-pulse-ring rounded-[1.4rem] bg-crimson/25" aria-hidden />
          <BrandMark className="relative size-14 shadow-lift" />
        </div>
        <div className="text-center">
          <p className="font-display text-xl text-oxblood">Opening your dashboard…</p>
          <p className="mt-1.5 text-xs font-semibold text-muted">
            {loading ? "Checking your secure session" : "Redirecting you to log in"}
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
