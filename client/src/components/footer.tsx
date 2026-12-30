import Link from "next/link";
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { Brand } from "@/components/brand";
import { SITE } from "@/lib/constants";

function XLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
    </svg>
  );
}

function FacebookLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M13.5 21v-7.6h2.56l.38-2.97H13.5V8.53c0-.86.24-1.45 1.48-1.45h1.57V4.42a21 21 0 0 0-2.29-.12c-2.27 0-3.82 1.38-3.82 3.92v2.19H7.87v2.97h2.57V21h3.06Z" />
    </svg>
  );
}

function InstagramLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden>
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

const exploreLinks = [
  { href: "/donation-requests", label: "Open donation requests" },
  { href: "/search", label: "Find donors near you" },
  { href: "/register", label: "Become a donor" },
  { href: "/dashboard/funding", label: "Support the blood fund" },
];

const resourceLinks = [
  { href: "/#how-it-works", label: "How PulseLink works" },
  { href: "/#compatibility", label: "Blood type compatibility" },
  { href: "/#eligibility", label: "Donor eligibility guide" },
  { href: "/#contact", label: "Contact our team" },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-oxblood-deep text-cream">
      <div className="surface-dots pointer-events-none absolute inset-0 opacity-70" aria-hidden />
      <div
        className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-crimson/25 blur-3xl"
        aria-hidden
      />
      <div className="container-page relative py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.25fr_0.75fr_0.8fr_1fr]">
          <div>
            <Brand tone="cream" />
            <p className="mt-5 max-w-xs text-sm leading-7 text-rose/70">
              A neighbour-to-neighbour blood network for Bangladesh. One verified profile, one open request,
              one short visit — and a life keeps going.
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer noopener"
                aria-label="PulseLink on X"
                className="flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-cream transition hover:border-coral/60 hover:bg-coral hover:text-oxblood-deep"
              >
                <XLogo className="size-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer noopener"
                aria-label="PulseLink on Facebook"
                className="flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-cream transition hover:border-coral/60 hover:bg-coral hover:text-oxblood-deep"
              >
                <FacebookLogo className="size-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer noopener"
                aria-label="PulseLink on Instagram"
                className="flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-cream transition hover:border-coral/60 hover:bg-coral hover:text-oxblood-deep"
              >
                <InstagramLogo className="size-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-sans text-[11px] font-extrabold uppercase tracking-[0.2em] text-coral">
              Explore
            </h3>
            <ul className="mt-5 space-y-3">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 text-sm font-semibold text-rose/75 transition hover:text-cream"
                  >
                    {link.label}
                    <ArrowUpRight
                      className="size-3.5 opacity-0 transition group-hover:opacity-100"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-[11px] font-extrabold uppercase tracking-[0.2em] text-coral">
              Learn
            </h3>
            <ul className="mt-5 space-y-3">
              {resourceLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm font-semibold text-rose/75 transition hover:text-cream"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-[11px] font-extrabold uppercase tracking-[0.2em] text-coral">
              Talk to us
            </h3>
            <ul className="mt-5 space-y-4 text-sm text-rose/75">
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-coral" aria-hidden />
                <a href={SITE.phoneHref} className="font-bold text-cream transition hover:text-coral">
                  {SITE.phone}
                </a>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-coral" aria-hidden />
                <a href={`mailto:${SITE.email}`} className="transition hover:text-cream">
                  {SITE.email}
                </a>
              </li>
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-coral" aria-hidden />
                <span className="leading-6">{SITE.address}</span>
              </li>
              <li className="flex gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-coral" aria-hidden />
                <span className="leading-6">{SITE.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-7 text-xs text-rose/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} PulseLink. Built with care for communities in Bangladesh.</p>
          <p className="max-w-xl leading-5">
            PulseLink is a community matching platform and does not provide medical care. In an emergency,
            call <span className="font-bold text-cream">999</span> or visit the nearest hospital.
          </p>
        </div>
      </div>
    </footer>
  );
}
