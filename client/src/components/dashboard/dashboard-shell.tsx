"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  Droplets,
  ExternalLink,
  HeartHandshake,
  Home,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Megaphone,
  Menu,
  PlusCircle,
  Search,
  ShieldAlert,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/components/auth-provider";
import { Brand, BrandMark } from "@/components/brand";
import { Avatar, RoleBadge } from "@/components/ui";
import { SITE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  roles?: UserRole[];
  alsoMatch?: string[];
  external?: boolean;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

function navigationFor(role: UserRole): NavGroup[] {
  const workspace: NavItem[] = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    {
      href: "/dashboard/create-donation-request",
      label: "Create donation request",
      icon: PlusCircle,
      roles: ["donor", "admin"],
    },
    {
      href: "/dashboard/my-donation-requests",
      label: "My donation requests",
      icon: ClipboardList,
      roles: ["donor", "admin"],
      alsoMatch: ["/dashboard/edit-donation-request"],
    },
    {
      href: "/dashboard/all-blood-donation-request",
      label: "All blood donation requests",
      icon: ListChecks,
      roles: ["admin", "volunteer"],
    },
    { href: "/dashboard/all-users", label: "All users", icon: Users, roles: ["admin"] },
    { href: "/dashboard/funding", label: "Funding", icon: HeartHandshake },
    { href: "/dashboard/content", label: "Homepage content", icon: Megaphone, roles: ["admin"] },
    { href: "/dashboard/profile", label: "My profile", icon: UserRound },
  ];

  const explore: NavItem[] = [
    { href: "/", label: "Public home", icon: Home },
    { href: "/donation-requests", label: "Open requests", icon: Droplets },
    { href: "/search", label: "Find donors", icon: Search },
  ];

  return [
    {
      label: "Workspace",
      items: workspace.filter((item) => !item.roles || item.roles.includes(role)),
    },
    { label: "Explore PulseLink", items: explore },
  ];
}

function isItemActive(pathname: string, item: NavItem): boolean {
  if (item.href === "/dashboard") return pathname === "/dashboard";
  if (pathname === item.href || pathname.startsWith(`${item.href}/`)) return true;
  return Boolean(item.alsoMatch?.some((prefix) => pathname.startsWith(prefix)));
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  if (!user) return null;

  const groups = navigationFor(user.role);
  const blocked = user.status === "blocked";

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 pb-5 pt-6">
        <Brand tone="cream" href="/dashboard" />
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="flex size-9 items-center justify-center rounded-full bg-white/10 text-cream transition hover:bg-white/20 lg:hidden"
          aria-label="Close navigation"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>

      <div className="px-4">
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3">
          <Avatar src={user.avatar} name={user.name} className="size-11 ring-2 ring-white/15" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-extrabold text-cream">{user.name}</p>
            <p className="truncate text-[11px] font-semibold text-rose/55">{user.email}</p>
          </div>
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em]",
              blocked
                ? "border-red-400/25 bg-red-500/15 text-red-200"
                : "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
            )}
          >
            <span className={cn("size-1.5 rounded-full", blocked ? "bg-red-400" : "bg-emerald-400")} aria-hidden />
            {blocked ? "Blocked" : "Active"} account
          </span>
          <RoleBadge role={user.role} className="border-white/10 bg-white/10 text-cream" />
        </div>
      </div>

      <nav className="scrollbar-none mt-5 flex-1 space-y-6 overflow-y-auto px-4 pb-5" aria-label="Dashboard">
        {groups.map((group) => (
          <div key={group.label}>
            <p className="mb-2 px-3 text-[10px] font-extrabold uppercase tracking-[0.2em] text-rose/40">
              {group.label}
            </p>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = isItemActive(pathname, item);
                const isPublic = !item.href.startsWith("/dashboard");
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-bold transition duration-200",
                        active
                          ? "bg-cream text-oxblood shadow-[0_10px_24px_-14px_rgba(0,0,0,0.6)]"
                          : "text-rose/70 hover:bg-white/[0.07] hover:text-cream",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-lg transition",
                          active
                            ? "bg-rose text-crimson"
                            : "bg-white/[0.06] text-rose/60 group-hover:bg-white/10 group-hover:text-cream",
                        )}
                      >
                        <item.icon className="size-4" aria-hidden />
                      </span>
                      <span className="flex-1 leading-5">{item.label}</span>
                      {isPublic ? (
                        <ExternalLink className="size-3.5 opacity-0 transition group-hover:opacity-60" aria-hidden />
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="space-y-3 border-t border-white/10 p-4">
        <div className="rounded-2xl border border-white/10 bg-white/[0.05] px-3.5 py-3">
          <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-coral">
            <ShieldAlert className="size-3.5" aria-hidden />
            Emergency?
          </p>
          <p className="mt-1.5 text-[11px] leading-5 text-rose/65">
            Call <a href="tel:999" className="font-extrabold text-cream hover:text-coral">999</a> or go to the nearest
            hospital. PulseLink is not emergency care.
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-extrabold text-rose/80 transition hover:border-red-400/30 hover:bg-red-500/15 hover:text-red-100"
        >
          <LogOut className="size-4" aria-hidden />
          Log out securely
        </button>
        <p className="text-center text-[10px] font-semibold text-rose/35">PulseLink · {SITE.tagline}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-paper">
      {/* Desktop sidebar */}
      <aside className="surface-dots fixed inset-y-0 left-0 z-40 hidden w-[280px] bg-[linear-gradient(180deg,#3d1018_0%,#27090e_100%)] lg:block">
        <div className="pointer-events-none absolute -right-20 top-16 size-52 rounded-full bg-crimson/20 blur-3xl" aria-hidden />
        <div className="relative h-full">{sidebarContent}</div>
      </aside>

      {/* Mobile drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-[90] lg:hidden" role="presentation">
          <button
            type="button"
            aria-label="Close navigation overlay"
            className="absolute inset-0 h-full w-full bg-oxblood-deep/65 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="surface-dots absolute inset-y-0 left-0 w-[86%] max-w-[300px] animate-[fade-up_0.25s_ease-out] bg-[linear-gradient(180deg,#3d1018_0%,#27090e_100%)] shadow-lift">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      <div className="flex min-h-screen flex-col lg:pl-[280px]">
        {/* Mobile topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line/70 bg-paper/90 px-4 backdrop-blur-xl lg:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex size-10 items-center justify-center rounded-full border border-line bg-cream text-oxblood shadow-sm"
            aria-label="Open navigation"
          >
            <Menu className="size-5" aria-hidden />
          </button>
          <Link href="/dashboard" className="flex items-center gap-2" aria-label="PulseLink dashboard">
            <BrandMark className="size-8" />
            <span className="font-display text-xl font-semibold tracking-[-0.04em] text-oxblood">
              Pulse<span className="font-medium italic text-crimson">Link</span>
            </span>
          </Link>
          <Link href="/dashboard/profile" aria-label="Open your profile">
            <Avatar src={user.avatar} name={user.name} className="size-10" />
          </Link>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-9 xl:px-10">
          <div className="mx-auto w-full max-w-[1440px]">
            {blocked ? (
              <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm sm:flex-row sm:items-center">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-700">
                  <ShieldAlert className="size-4" aria-hidden />
                </span>
                <p className="flex-1 leading-6 text-red-800">
                  <span className="font-extrabold">Your account is blocked.</span> You can browse your dashboard, but
                  creating requests, editing and donating are disabled. Contact the PulseLink team to restore access.
                </p>
                <a href={`mailto:${SITE.email}`} className="btn btn-sm btn-danger-soft shrink-0">
                  Contact support
                </a>
              </div>
            ) : null}
            {children}
          </div>
        </main>

        <footer className="border-t border-line/70 px-4 py-4 text-center text-[11px] font-semibold text-muted sm:px-6 lg:px-8 xl:px-10">
          © {new Date().getFullYear()} PulseLink · Every drop finds its match.
        </footer>
      </div>
    </div>
  );
}
