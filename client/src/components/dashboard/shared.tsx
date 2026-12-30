import Link from "next/link";
import { ArrowLeft, Ban, LockKeyhole, ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";

export function AccessDenied({
  title = "This area isn't available for your role",
  description = "Your PulseLink account doesn't have permission to open this page. If you think this is a mistake, ask an admin to review your role.",
  icon,
}: {
  title?: string;
  description?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="card-surface mx-auto flex max-w-2xl flex-col items-center px-6 py-12 text-center sm:px-10">
      <span className="flex size-16 items-center justify-center rounded-3xl bg-oxblood text-cream">
        {icon ?? <LockKeyhole className="size-7" aria-hidden />}
      </span>
      <h1 className="mt-6 font-display text-[2rem] leading-tight tracking-[-0.03em] text-oxblood">{title}</h1>
      <p className="mt-3 max-w-md text-sm leading-7 text-muted">{description}</p>
      <Link href="/dashboard" className="btn btn-md btn-dark mt-7">
        <ArrowLeft className="size-4" aria-hidden />
        Back to dashboard
      </Link>
    </div>
  );
}

export function BlockedNotice({
  title = "Your account is currently blocked",
  description = "Blocked accounts can't create requests, edit them or pledge to donate. Please contact the PulseLink team so we can help you restore access.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="card-surface mx-auto flex max-w-2xl flex-col items-center px-6 py-12 text-center sm:px-10">
      <span className="flex size-16 items-center justify-center rounded-3xl bg-red-50 text-red-600">
        <Ban className="size-7" aria-hidden />
      </span>
      <h1 className="mt-6 font-display text-[2rem] leading-tight tracking-[-0.03em] text-oxblood">{title}</h1>
      <p className="mt-3 max-w-md text-sm leading-7 text-muted">{description}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-2.5">
        <Link href="/dashboard" className="btn btn-md btn-dark">
          <ArrowLeft className="size-4" aria-hidden />
          Back to dashboard
        </Link>
        <Link href="/#contact" className="btn btn-md btn-outline">
          <ShieldAlert className="size-4" aria-hidden />
          Contact support
        </Link>
      </div>
    </div>
  );
}
