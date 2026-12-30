"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Droplets,
  HeartHandshake,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Search,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Brand } from "@/components/brand";
import { useAuth } from "@/components/auth-provider";
import { Avatar, RoleBadge } from "@/components/ui";
import { cn } from "@/lib/utils";

const PUBLIC_LINKS = [
  { href: "/donation-requests", label: "Donation requests", icon: Droplets },
  { href: "/search", label: "Find donors", icon: Search },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-paper/85 backdrop-blur-xl">
      <div className="container-page flex h-[76px] items-center justify-between gap-4">
        <Brand />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {PUBLIC_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition",
                isActive(link.href)
                  ? "bg-oxblood/5 text-oxblood"
                  : "text-ink/65 hover:bg-oxblood/5 hover:text-oxblood",
              )}
            >
              <link.icon className="size-4" aria-hidden />
              {link.label}
            </Link>
          ))}
          {user ? (
            <Link
              href="/dashboard/funding"
              className={cn(
                "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition",
                isActive("/dashboard/funding")
                  ? "bg-oxblood/5 text-oxblood"
                  : "text-ink/65 hover:bg-oxblood/5 hover:text-oxblood",
              )}
            >
              <HeartHandshake className="size-4" aria-hidden />
              Funding
            </Link>
          ) : null}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {loading ? (
            <div className="shimmer h-10 w-36 rounded-full" aria-label="Checking your session" />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((value) => !value)}
                className="flex items-center gap-2.5 rounded-full border border-line/80 bg-cream py-1.5 pl-1.5 pr-3 shadow-sm transition hover:border-oxblood/20"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
              >
                <Avatar src={user.avatar} name={user.name} className="size-8 ring-0" />
                <span className="max-w-[120px] truncate text-sm font-bold text-oxblood">
                  {user.name.split(" ")[0]}
                </span>
                <ChevronDown
                  className={cn("size-4 text-muted transition-transform", menuOpen && "rotate-180")}
                  aria-hidden
                />
              </button>

              {menuOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 top-[calc(100%+10px)] w-64 animate-pop overflow-hidden rounded-3xl border border-line bg-cream p-2 shadow-lift"
                >
                  <div className="flex items-center gap-3 rounded-2xl bg-rose/50 p-3">
                    <Avatar src={user.avatar} name={user.name} className="size-11" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-oxblood">{user.name}</p>
                      <p className="truncate text-[11px] text-muted">{user.email}</p>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between px-2 py-1.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">
                      Signed in as
                    </span>
                    <RoleBadge role={user.role} />
                  </div>
                  <div className="my-1 h-px bg-line" />
                  <Link
                    href="/dashboard"
                    role="menuitem"
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-ink/80 transition hover:bg-oxblood/5 hover:text-oxblood"
                  >
                    <LayoutDashboard className="size-4" aria-hidden />
                    Dashboard
                  </Link>
                  <Link
                    href="/dashboard/profile"
                    role="menuitem"
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-ink/80 transition hover:bg-oxblood/5 hover:text-oxblood"
                  >
                    <UserRound className="size-4" aria-hidden />
                    My profile
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={logout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-red-700 transition hover:bg-red-50"
                  >
                    <LogOut className="size-4" aria-hidden />
                    Log out
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <>
              <Link href="/login" className="btn btn-md btn-ghost">
                <LogIn className="size-4" aria-hidden />
                Log in
              </Link>
              <Link href="/register" className="btn btn-md btn-primary">
                Become a donor
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          id="mobile-menu-button"
          className="flex size-11 items-center justify-center rounded-full border border-line bg-cream text-oxblood lg:hidden"
          onClick={() => setMobileOpen((value) => !value)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          {mobileOpen ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
        </button>
      </div>

      {mobileOpen ? (
        <div id="mobile-menu" className="border-t border-line bg-cream lg:hidden">
          <div className="container-page space-y-2 py-5">
            {PUBLIC_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition",
                  isActive(link.href) ? "bg-rose text-crimson" : "text-ink/75 hover:bg-oxblood/5",
                )}
              >
                <link.icon className="size-4" aria-hidden />
                {link.label}
              </Link>
            ))}

            {user ? (
              <>
                <Link
                  href="/dashboard/funding"
                  className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-ink/75 transition hover:bg-oxblood/5"
                >
                  <HeartHandshake className="size-4" aria-hidden />
                  Funding
                </Link>
                <div className="mt-3 flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
                  <Avatar src={user.avatar} name={user.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-oxblood">{user.name}</p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                  </div>
                  <RoleBadge role={user.role} />
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <Link href="/dashboard" className="btn btn-md btn-primary">
                    <LayoutDashboard className="size-4" aria-hidden />
                    Dashboard
                  </Link>
                  <button type="button" onClick={logout} className="btn btn-md btn-outline">
                    <LogOut className="size-4" aria-hidden />
                    Log out
                  </button>
                </div>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link href="/login" className="btn btn-md btn-outline">
                  <LogIn className="size-4" aria-hidden />
                  Log in
                </Link>
                <Link href="/register" className="btn btn-md btn-primary">
                  Become a donor
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
