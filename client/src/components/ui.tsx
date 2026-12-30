"use client";

import { AlertTriangle, ChevronLeft, ChevronRight, Loader2, X, type LucideIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { ACCOUNT_STATUS_STYLE, BLOOD_GROUP_STYLE, ROLE_LABEL, ROLE_STYLE, STATUS_META } from "@/lib/constants";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { BloodGroup, DonationStatus, UserRole, UserStatus } from "@/types";

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn("size-4 animate-spin", className)} aria-hidden />;
}

export function FullPageLoader({ label = "Getting things ready…" }: { label?: string }) {
  return (
    <div className="flex min-h-[55vh] w-full flex-col items-center justify-center gap-4 py-20">
      <div className="relative flex size-14 items-center justify-center">
        <span className="absolute inset-0 animate-pulse-ring rounded-full bg-crimson/25" />
        <span className="relative flex size-11 items-center justify-center rounded-2xl bg-crimson text-white">
          <Loader2 className="size-5 animate-spin" aria-hidden />
        </span>
      </div>
      <p className="text-sm font-semibold text-muted">{label}</p>
    </div>
  );
}

export function StatusBadge({ status, className }: { status: DonationStatus; className?: string }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-extrabold",
        meta.className,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", meta.dot)} aria-hidden />
      {meta.label}
    </span>
  );
}

export function RoleBadge({ role, className }: { role: UserRole; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-extrabold",
        ROLE_STYLE[role],
        className,
      )}
    >
      {ROLE_LABEL[role]}
    </span>
  );
}

export function AccountStatusBadge({ status, className }: { status: UserStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-extrabold capitalize",
        ACCOUNT_STATUS_STYLE[status],
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", status === "active" ? "bg-emerald-500" : "bg-red-500")} aria-hidden />
      {status}
    </span>
  );
}

export function BloodBadge({
  group,
  size = "md",
  className,
}: {
  group: BloodGroup | string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const styles = BLOOD_GROUP_STYLE[group as BloodGroup] ?? "bg-oxblood text-cream";
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-[38%_38%_48%_48%/28%_28%_62%_62%] font-display font-bold leading-none shadow-sm",
        size === "sm" && "size-9 text-xs",
        size === "md" && "size-12 text-base",
        size === "lg" && "size-16 text-2xl",
        styles,
        className,
      )}
      title={`Blood group ${group}`}
    >
      {group}
    </span>
  );
}

interface AvatarProps {
  src?: string;
  name: string;
  className?: string;
  textClassName?: string;
}

export function Avatar({ src, name, className, textClassName }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <span
      className={cn(
        "relative inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-crimson to-coral text-xs font-extrabold text-white ring-2 ring-white/70",
        className,
      )}
      aria-label={name}
    >
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          className="size-full object-cover"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className={textClassName}>{getInitials(name)}</span>
      )}
    </span>
  );
}

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[1.75rem] border border-dashed border-line bg-cream/70 px-6 py-14 text-center",
        className,
      )}
    >
      <span className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-rose text-crimson">
        <Icon className="size-6" aria-hidden />
      </span>
      <h3 className="font-display text-2xl text-oxblood">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg";
}

export function Modal({ open, onClose, title, description, children, size = "md" }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-oxblood-deep/60 p-4 backdrop-blur-sm sm:items-center sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "relative my-auto w-full animate-pop rounded-[1.75rem] border border-white/50 bg-cream p-6 shadow-lift sm:p-7",
          size === "sm" && "max-w-md",
          size === "md" && "max-w-lg",
          size === "lg" && "max-w-2xl",
        )}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-muted transition hover:bg-oxblood/5 hover:text-oxblood"
          aria-label="Close dialog"
        >
          <X className="size-5" aria-hidden />
        </button>
        <div className="pr-10">
          <h2 className="font-display text-[1.7rem] leading-tight text-oxblood">{title}</h2>
          {description ? <p className="mt-1.5 text-sm leading-6 text-muted">{description}</p> : null}
        </div>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "primary" | "success";
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Keep it",
  tone = "danger",
  loading = false,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={loading ? () => undefined : onClose} title={title} size="sm">
      <div className="flex items-start gap-3 rounded-2xl bg-rose/60 p-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-crimson">
          <AlertTriangle className="size-5" aria-hidden />
        </span>
        <p className="text-sm leading-6 text-ink/80">{description}</p>
      </div>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" className="btn btn-md btn-outline" onClick={onClose} disabled={loading}>
          {cancelLabel}
        </button>
        <button
          type="button"
          className={cn(
            "btn btn-md",
            tone === "danger" && "btn-danger",
            tone === "primary" && "btn-primary",
            tone === "success" && "bg-emerald-600 text-white hover:bg-emerald-700",
          )}
          onClick={onConfirm}
          disabled={loading}
        >
          {loading ? <Spinner /> : null}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  className,
}: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}) {
  if (totalPages <= 1) return null;

  const pages: Array<number | "ellipsis"> = [];
  for (let index = 1; index <= totalPages; index += 1) {
    if (index === 1 || index === totalPages || Math.abs(index - page) <= 1) {
      pages.push(index);
    } else if (pages[pages.length - 1] !== "ellipsis") {
      pages.push("ellipsis");
    }
  }

  return (
    <nav className={cn("flex flex-wrap items-center justify-between gap-3", className)} aria-label="Pagination">
      <p className="text-xs font-semibold text-muted">
        Page <span className="text-oxblood">{page}</span> of {totalPages}
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          className="flex size-9 items-center justify-center rounded-full border border-line bg-white text-ink/70 transition hover:border-oxblood/30 hover:text-oxblood disabled:cursor-not-allowed disabled:opacity-40"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        {pages.map((item, index) =>
          item === "ellipsis" ? (
            <span key={`ellipsis-${index}`} className="px-1 text-xs text-muted">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-current={item === page ? "page" : undefined}
              className={cn(
                "size-9 rounded-full text-xs font-extrabold transition",
                item === page
                  ? "bg-oxblood text-cream shadow-sm"
                  : "border border-line bg-white text-ink/70 hover:border-oxblood/30 hover:text-oxblood",
              )}
            >
              {item}
            </button>
          ),
        )}
        <button
          type="button"
          className="flex size-9 items-center justify-center rounded-full border border-line bg-white text-ink/70 transition hover:border-oxblood/30 hover:text-oxblood disabled:cursor-not-allowed disabled:opacity-40"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
        >
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>
    </nav>
  );
}

export function FilterTabs<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "scrollbar-none flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-line bg-white/70 p-1",
        className,
      )}
      role="tablist"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="tab"
          aria-selected={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition",
            value === option.value
              ? "bg-oxblood text-cream shadow-sm"
              : "text-ink/60 hover:bg-oxblood/5 hover:text-oxblood",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("shimmer rounded-2xl", className)} aria-hidden />;
}

export function TableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3 p-5">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex items-center gap-4">
          <Skeleton className="size-11 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-2/5" />
            <Skeleton className="h-3 w-1/4" />
          </div>
          <Skeleton className="hidden h-6 w-20 rounded-full sm:block" />
          <Skeleton className="hidden h-8 w-24 rounded-full md:block" />
        </div>
      ))}
    </div>
  );
}

export function PageIntro({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col justify-between gap-5 sm:flex-row sm:items-end", className)}>
      <div className="max-w-2xl">
        {eyebrow ? (
          <p className="mb-2.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-crimson">{eyebrow}</p>
        ) : null}
        <h1 className="font-display text-[2rem] leading-[1.08] tracking-[-0.03em] text-oxblood sm:text-[2.5rem]">
          {title}
        </h1>
        {description ? <p className="mt-2.5 text-sm leading-6 text-muted sm:text-[15px]">{description}</p> : null}
      </div>
      {action ? <div className="flex shrink-0 flex-wrap items-center gap-2.5">{action}</div> : null}
    </div>
  );
}
