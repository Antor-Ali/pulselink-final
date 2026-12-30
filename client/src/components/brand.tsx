import Link from "next/link";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 44 44"
      className={cn("size-10 shrink-0", className)}
      role="img"
      aria-label="PulseLink blood drop emblem"
    >
      <rect width="44" height="44" rx="14" fill="#c9203c" />
      <path
        d="M22 7.2c5.1 6.2 9.1 10.8 9.1 16.1a9.1 9.1 0 1 1-18.2 0c0-5.3 4-9.9 9.1-16.1Z"
        fill="#fffaf3"
      />
      <path
        d="M14.3 24.2h4.2l1.8-4.2 2.5 7 1.9-3.7h5.1"
        fill="none"
        stroke="#c9203c"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface BrandProps {
  tone?: "ink" | "cream";
  className?: string;
  href?: string;
  compact?: boolean;
}

export function Brand({ tone = "ink", className, href = "/", compact = false }: BrandProps) {
  return (
    <Link
      href={href}
      aria-label="PulseLink home"
      className={cn("group inline-flex items-center gap-2.5 rounded-full", className)}
    >
      <BrandMark className={cn("transition-transform duration-300 group-hover:-rotate-6", compact ? "size-9" : "size-10")} />
      <span
        className={cn(
          "font-display text-[1.55rem] font-semibold leading-none tracking-[-0.045em]",
          tone === "ink" ? "text-oxblood" : "text-cream",
        )}
      >
        Pulse
        <span className={cn("font-medium italic", tone === "ink" ? "text-crimson" : "text-coral")}>
          Link
        </span>
      </span>
    </Link>
  );
}
