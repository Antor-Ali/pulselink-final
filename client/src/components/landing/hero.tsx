"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Droplets,
  HeartPulse,
  MapPin,
  Megaphone,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { formatDonationDate, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Announcement, PublicDonationRequest, PublicStats } from "@/types";
import { BloodBadge } from "@/components/ui";

const BLOOD_CHIPS = [
  { label: "A+", className: "left-[3%] top-[16%] animate-float" },
  { label: "O-", className: "right-[2%] top-[26%] animate-float-delayed" },
  { label: "B+", className: "bottom-[14%] left-[8%] animate-float-delayed" },
  { label: "AB+", className: "bottom-[6%] right-[6%] animate-float" },
];

const STAT_ITEMS = [
  { key: "activeDonors", label: "Active donors", hint: "Ready across Bangladesh", icon: Users, tone: "bg-rose text-crimson" },
  { key: "openRequests", label: "Open requests", hint: "Waiting for a match", icon: Droplets, tone: "bg-amber-50 text-amber-700" },
  { key: "completedDonations", label: "Donations completed", hint: "Matches that became real", icon: HeartPulse, tone: "bg-sage-soft text-sage" },
  { key: "districtsCovered", label: "Districts covered", hint: "From Panchagarh to Cox's Bazar", icon: MapPin, tone: "bg-sky-50 text-sky-700" },
] as const;

export function LandingHero() {
  const reduceMotion = useReducedMotion();
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [openRequests, setOpenRequests] = useState<PublicDonationRequest[]>([]);
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const [statsResult, requestsResult, announcementsResult] = await Promise.allSettled([
        api.get<{ stats: PublicStats }>("/stats/public", { auth: false }),
        api.get<{ requests: PublicDonationRequest[] }>("/donation-requests/public?limit=3", { auth: false }),
        api.get<{ announcements: Announcement[] }>("/announcements/public", { auth: false }),
      ]);
      if (!active) return;
      if (statsResult.status === "fulfilled") setStats(statsResult.value.stats);
      if (requestsResult.status === "fulfilled") setOpenRequests(requestsResult.value.requests);
      if (announcementsResult.status === "fulfilled") {
        setAnnouncement(announcementsResult.value.announcements[0] ?? null);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const featuredRequest = openRequests[0];
  const fadeUp = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <section className="relative overflow-hidden pb-10 pt-7 sm:pt-10 lg:pb-16 lg:pt-12">
      <div className="pointer-events-none absolute -left-40 top-0 size-[460px] rounded-full bg-rose/80 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-28 top-24 size-[420px] rounded-full bg-[#f3dfc0]/70 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[620px] surface-grid opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />

      <div className="container-page relative">
        {announcement ? (
          <div className="mb-7 flex flex-col gap-2 rounded-2xl border border-gold/35 bg-[#fbf1dd] px-4 py-3.5 text-sm sm:flex-row sm:items-center sm:gap-3">
            <span className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#8a5c13]">
              <span className="flex size-7 items-center justify-center rounded-full bg-gold/25">
                <Megaphone className="size-3.5" aria-hidden />
              </span>
              Community notice
            </span>
            <p className="leading-6 text-ink/75">
              <span className="font-extrabold text-oxblood">{announcement.title}.</span>{" "}
              {announcement.message}
            </p>
          </div>
        ) : null}

        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10 xl:gap-16">
          <div>
            <motion.div {...fadeUp(0)} className="eyebrow">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-crimson/60" />
                <span className="relative inline-flex size-2 rounded-full bg-crimson" />
              </span>
              Bangladesh&apos;s neighbour-to-neighbour blood network
            </motion.div>

            <motion.h1 {...fadeUp(0.08)} className="display-hero mt-6 text-balance">
              When every minute counts,{" "}
              <span className="relative inline-block italic text-crimson">
                find your match.
                <svg
                  viewBox="0 0 240 12"
                  className="absolute -bottom-2 left-0 h-2.5 w-full text-coral/70 sm:-bottom-3"
                  preserveAspectRatio="none"
                  aria-hidden
                >
                  <path
                    d="M3 9C42 2 86 2 128 6c36 3 70 3 109-2"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </motion.h1>

            <motion.p {...fadeUp(0.16)} className="mt-7 max-w-xl text-[15px] leading-7 text-muted sm:text-base sm:leading-8">
              PulseLink brings donors and patients together in one calm, trusted place. Browse real requests near
              you, search verified donors by blood group and area, or pledge your next donation in under a minute.
            </motion.p>

            <motion.div {...fadeUp(0.24)} className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/register" className="btn btn-lg btn-primary group">
                <Droplets className="size-[18px]" aria-hidden />
                Join as a donor
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
              <Link href="/search" className="btn btn-lg btn-outline group">
                <Search className="size-[18px]" aria-hidden />
                Search donors
              </Link>
            </motion.div>

            <motion.div {...fadeUp(0.32)} className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2.5">
                  {[
                    { text: "O-", className: "bg-oxblood text-rose" },
                    { text: "A+", className: "bg-crimson text-white" },
                    { text: "B+", className: "bg-sage text-white" },
                    { text: "AB", className: "bg-gold text-oxblood-deep" },
                  ].map((item) => (
                    <span
                      key={item.text}
                      className={cn(
                        "flex size-9 items-center justify-center rounded-full text-[10px] font-extrabold ring-2 ring-paper",
                        item.className,
                      )}
                    >
                      {item.text}
                    </span>
                  ))}
                </div>
                <p className="text-xs font-semibold leading-5 text-muted">
                  Real people, real requests.
                  <br />
                  <span className="text-oxblood">Always free to give or receive.</span>
                </p>
              </div>
              <div className="hidden h-9 w-px bg-line sm:block" aria-hidden />
              <div className="flex items-center gap-2 text-xs font-semibold text-muted">
                <ShieldCheck className="size-4 text-sage" aria-hidden />
                Every request is tied to a verified profile
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 26, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-[520px]"
          >
            <div className="surface-dots pointer-events-none absolute -inset-3 rounded-[3rem] opacity-30" aria-hidden />
            <div className="relative flex min-h-[540px] flex-col overflow-hidden rounded-[2.5rem] bg-[radial-gradient(circle_at_28%_18%,#701b29_0%,#3d1018_46%,#27090e_100%)] p-5 text-cream shadow-[0_45px_90px_-45px_rgba(61,16,24,0.85)] sm:min-h-[560px] sm:p-6">
              <div className="surface-dots pointer-events-none absolute inset-0 opacity-50" aria-hidden />

              <div className="relative flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-rose">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400/70" />
                    <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                  </span>
                  Live network
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/15 px-3 py-1.5 text-[11px] font-bold text-rose/80">
                  <MapPin className="size-3.5 text-coral" aria-hidden />
                  64 districts
                </span>
              </div>

              <div className="relative flex min-h-[255px] flex-1 items-center justify-center">
                <div className="absolute size-[170px] rounded-full border border-white/12 sm:size-[195px]" aria-hidden />
                <div className="absolute size-[265px] rounded-full border border-dashed border-white/12 sm:size-[300px]" aria-hidden />
                <div className="absolute size-[360px] rounded-full border border-white/8 sm:size-[410px]" aria-hidden />
                <div className="absolute size-[150px] animate-pulse-ring rounded-full bg-coral/25" aria-hidden />

                {BLOOD_CHIPS.map((chip) => (
                  <span
                    key={chip.label}
                    className={cn(
                      "absolute z-10 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 font-display text-lg font-semibold text-cream shadow-lg backdrop-blur-sm sm:text-xl",
                      chip.className,
                    )}
                  >
                    {chip.label}
                  </span>
                ))}

                <div className="relative flex size-[140px] items-center justify-center rounded-full border border-white/15 bg-white/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] backdrop-blur-sm sm:size-[160px]">
                  <svg viewBox="0 0 120 144" className="size-[86px] drop-shadow-[0_14px_24px_rgba(0,0,0,0.35)] sm:size-[98px]" aria-hidden>
                    <path
                      d="M60 5C84 33 102 55 102 81a42 42 0 1 1-84 0C18 55 36 33 60 5Z"
                      fill="#fff8ef"
                    />
                    <path
                      d="M27 85h16l8-18 11 33 8-17h23"
                      fill="none"
                      stroke="#c9203c"
                      strokeWidth="6.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>

              <div className="relative z-10">
                {featuredRequest ? (
                  <Link
                    href={`/donation-requests/${featuredRequest._id}`}
                    className="group block rounded-[1.5rem] border border-white/60 bg-cream p-4 text-oxblood shadow-lift transition duration-300 hover:-translate-y-1 sm:p-5"
                  >
                    <div className="flex items-start gap-3.5">
                      <BloodBadge group={featuredRequest.bloodGroup} size="md" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-crimson">
                            Open request · needs {featuredRequest.bloodGroup}
                          </p>
                          <span className="hidden items-center gap-1 text-[11px] font-bold text-muted sm:inline-flex">
                            View details
                            <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                          </span>
                        </div>
                        <h3 className="mt-1 truncate font-display text-xl leading-tight text-oxblood">
                          {featuredRequest.recipientName}
                        </h3>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-muted">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="size-3.5 text-crimson" aria-hidden />
                            {featuredRequest.recipientUpazila}, {featuredRequest.recipientDistrict}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="size-3.5 text-crimson" aria-hidden />
                            {formatDonationDate(featuredRequest.donationDate)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock3 className="size-3.5 text-crimson" aria-hidden />
                            {formatTime(featuredRequest.donationTime)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ) : (
                  <div className="rounded-[1.5rem] border border-white/60 bg-cream p-5 text-oxblood shadow-lift">
                    <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-sage">
                      <CheckCircle2 className="size-4" aria-hidden />
                      All quiet for now
                    </p>
                    <p className="mt-2 text-sm font-semibold leading-6 text-ink/75">
                      There are no open requests at this moment. Join as a donor so you&apos;re ready the second
                      someone nearby needs you.
                    </p>
                    <Link href="/register" className="link-underline mt-2 inline-flex items-center gap-1 text-sm">
                      Become a donor
                      <ArrowRight className="size-3.5" aria-hidden />
                    </Link>
                  </div>
                )}
              </div>
            </div>

            <div className="absolute -left-4 top-[38%] hidden animate-float-delayed items-center gap-2.5 rounded-2xl border border-line bg-cream px-3.5 py-2.5 shadow-lift md:flex">
              <span className="flex size-9 items-center justify-center rounded-xl bg-sage-soft text-sage">
                <HeartPulse className="size-4" aria-hidden />
              </span>
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">Donor pledged</p>
                <p className="text-xs font-extrabold text-oxblood">A match is on the way</p>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mt-12 grid grid-cols-2 gap-3 rounded-[2rem] border border-line/80 bg-cream/85 p-4 shadow-card backdrop-blur sm:p-5 lg:mt-16 lg:grid-cols-4 lg:gap-4"
        >
          {STAT_ITEMS.map((item) => {
            const value = stats ? stats[item.key] : null;
            return (
              <div
                key={item.key}
                className="flex items-center gap-3.5 rounded-2xl px-2 py-3 sm:px-3 lg:border-r lg:border-line/70 lg:last:border-r-0"
              >
                <span className={cn("icon-tile", item.tone)}>
                  <item.icon className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="font-display text-[1.85rem] font-semibold leading-none text-oxblood sm:text-[2.1rem]">
                    {value === null ? <span className="inline-block h-7 w-12 animate-pulse rounded-lg bg-sand align-middle" /> : new Intl.NumberFormat("en-IN").format(value)}
                  </p>
                  <p className="mt-1.5 text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink/75">
                    {item.label}
                  </p>
                  <p className="mt-0.5 hidden text-[11px] text-muted xl:block">{item.hint}</p>
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
