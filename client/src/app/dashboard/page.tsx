"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ClipboardList,
  Clock3,
  Droplets,
  HeartHandshake,
  Hospital,
  ListChecks,
  MapPin,
  Pencil,
  PlusCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { RequestCharts, StatusBreakdownCard } from "@/components/dashboard/charts";
import {
  Avatar,
  BloodBadge,
  EmptyState,
  PageIntro,
  RoleBadge,
  Skeleton,
  StatusBadge,
} from "@/components/ui";
import { api } from "@/lib/api";
import {
  formatCompactNumber,
  formatCurrency,
  formatDonationDate,
  formatTime,
  greetingForNow,
} from "@/lib/format";
import { cn, extractErrorMessage } from "@/lib/utils";
import type { DashboardStats, DonationRequest, PaginationMeta, PublicStats } from "@/types";

export default function DashboardHomePage() {
  const { user } = useAuth();
  if (!user) return null;
  if (user.role === "donor") return <DonorOverview />;
  return <StaffOverview />;
}

function useGreeting() {
  const { user } = useAuth();
  const firstName = user?.name.split(" ")[0] ?? "there";
  return `${greetingForNow()}, ${firstName}`;
}

function StaffOverview() {
  const greeting = useGreeting();
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.get<{ stats: DashboardStats }>("/stats/dashboard");
      setStats(data.stats);
    } catch (err) {
      setError(extractErrorMessage(err, "We couldn't load the dashboard analytics."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  if (loading) return <StaffOverviewSkeleton greeting={greeting} />;

  if (error || !stats) {
    return (
      <>
        <PageIntro eyebrow={greeting} title="Operations overview." description="A calm, live view of the PulseLink network." />
        <div className="mt-8">
          <EmptyState
            icon={AlertCircle}
            title="Analytics couldn't load"
            description={error || "Please try again in a moment."}
            action={
              <button type="button" onClick={() => void loadStats()} className="btn btn-md btn-primary">
                <RefreshCw className="size-4" aria-hidden />
                Try again
              </button>
            }
          />
        </div>
      </>
    );
  }

  const statCards = [
    {
      label: "Total requests",
      value: new Intl.NumberFormat("en-IN").format(stats.totalRequests),
      hint: `${stats.statusBreakdown.pending ?? 0} still pending`,
      icon: ListChecks,
      tone: "bg-rose text-crimson",
    },
    {
      label: "Active donors",
      value: new Intl.NumberFormat("en-IN").format(stats.activeDonors),
      hint: `${stats.totalDonors} donor profiles · ${stats.totalUsers} total users`,
      icon: Users,
      tone: "bg-amber-50 text-amber-700",
    },
    {
      label: "Active volunteers",
      value: new Intl.NumberFormat("en-IN").format(stats.activeVolunteers),
      hint: "Reviewing and updating requests",
      icon: UserCheck,
      tone: "bg-sage-soft text-sage",
    },
    {
      label: "Community funding",
      value: formatCurrency(stats.totalFunding),
      hint: "Paid contributions via the fund",
      icon: HeartHandshake,
      tone: "bg-sky-50 text-sky-700",
    },
  ];

  const isAdmin = user?.role === "admin";

  return (
    <>
      <PageIntro
        eyebrow={greeting}
        title="Operations overview."
        description={
          isAdmin
            ? "Every request, member and contribution across PulseLink — live, in one calm place. Jump into users or content when you need to."
            : "Follow every blood request across the network and keep donation statuses current. Your updates help families know exactly where things stand."
        }
        action={
          <>
            <Link href="/dashboard/all-blood-donation-request" className="btn btn-md btn-dark">
              <ListChecks className="size-4" aria-hidden />
              Review requests
            </Link>
            {isAdmin ? (
              <Link href="/dashboard/all-users" className="btn btn-md btn-primary">
                <Users className="size-4" aria-hidden />
                Manage users
              </Link>
            ) : null}
          </>
        }
      />

      <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <article key={card.label} className="card-surface flex items-start gap-4 p-5">
            <span className={cn("icon-tile", card.tone)}>
              <card.icon className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="font-display text-[2rem] font-semibold leading-none tracking-[-0.03em] text-oxblood">
                {card.value}
              </p>
              <p className="mt-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-ink/70">{card.label}</p>
              <p className="mt-1 text-[11px] leading-4 text-muted">{card.hint}</p>
            </div>
          </article>
        ))}
      </div>

      <section className="mt-10">
        <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-crimson">Analytics</p>
            <h2 className="mt-1 font-display text-[1.8rem] leading-tight tracking-[-0.025em] text-oxblood">
              Request volume over time
            </h2>
          </div>
          <p className="text-xs font-semibold text-muted">
            Based on when each request was created · updates live on reload
          </p>
        </div>
        <RequestCharts charts={stats.charts} />
      </section>

      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-[0.78fr_1.22fr]">
        <StatusBreakdownCard breakdown={stats.statusBreakdown} />

        <article className="card-surface flex h-full flex-col p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-crimson">Latest activity</p>
              <h3 className="mt-1 font-display text-[1.4rem] leading-tight text-oxblood">Recently posted requests</h3>
            </div>
            <Link href="/dashboard/all-blood-donation-request" className="btn btn-sm btn-ghost shrink-0">
              View all
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>

          {stats.recentRequests.length === 0 ? (
            <div className="mt-6 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-paper/60 px-5 py-10 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-rose text-crimson">
                <Droplets className="size-5" aria-hidden />
              </span>
              <p className="mt-3 font-display text-xl text-oxblood">No requests yet</p>
              <p className="mt-1 max-w-sm text-xs leading-5 text-muted">
                As soon as a donor posts a request it will show up here for review.
              </p>
            </div>
          ) : (
            <ul className="mt-5 divide-y divide-line/70">
              {stats.recentRequests.map((request) => (
                <li key={request._id} className="flex flex-col gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3.5">
                    <BloodBadge group={request.bloodGroup} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-oxblood">{request.recipientName}</p>
                      <p className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] font-semibold text-muted">
                        <Hospital className="size-3 shrink-0" aria-hidden />
                        <span className="truncate">
                          {request.hospitalName} · {request.recipientUpazila}, {request.recipientDistrict}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 pl-[3.25rem] sm:pl-0">
                    <div className="text-right">
                      <p className="text-[11px] font-extrabold text-oxblood">{formatDonationDate(request.donationDate)}</p>
                      <p className="text-[10px] font-semibold text-muted">{formatTime(request.donationTime)}</p>
                    </div>
                    <StatusBadge status={request.donationStatus} />
                    <Link
                      href={`/donation-requests/${request._id}`}
                      className="flex size-8 items-center justify-center rounded-full border border-line bg-white text-ink/60 transition hover:border-oxblood/30 hover:text-oxblood"
                      aria-label={`View request for ${request.recipientName}`}
                    >
                      <ArrowUpRight className="size-4" aria-hidden />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>
    </>
  );
}

function StaffOverviewSkeleton({ greeting }: { greeting: string }) {
  return (
    <>
      <PageIntro
        eyebrow={greeting}
        title="Operations overview."
        description="Loading the latest requests, members and contributions across PulseLink."
      />
      <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="card-surface flex items-start gap-4 p-5">
            <Skeleton className="size-11 rounded-2xl" />
            <div className="flex-1 space-y-2.5">
              <Skeleton className="h-7 w-20" />
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-[340px] rounded-[1.75rem]" />
        ))}
      </div>
      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-[0.78fr_1.22fr]">
        <Skeleton className="h-80 rounded-[1.75rem]" />
        <Skeleton className="h-80 rounded-[1.75rem]" />
      </div>
    </>
  );
}

function DonorOverview() {
  const greeting = useGreeting();
  const { user } = useAuth();
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    const [requestsResult, statsResult] = await Promise.allSettled([
      api.get<{ requests: DonationRequest[]; meta: PaginationMeta }>("/donation-requests/my?limit=3&page=1"),
      api.get<{ stats: PublicStats }>("/stats/public", { auth: false }),
    ]);
    if (requestsResult.status === "fulfilled") {
      setRequests(requestsResult.value.requests);
    } else {
      setError(extractErrorMessage(requestsResult.reason, "We couldn't load your recent requests."));
    }
    if (statsResult.status === "fulfilled") setStats(statsResult.value.stats);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (!user) return null;
  const blocked = user.status === "blocked";

  const impactItems = [
    { label: "Active donors", value: stats?.activeDonors, icon: Users },
    { label: "Open requests", value: stats?.openRequests, icon: Droplets },
    { label: "Donations completed", value: stats?.completedDonations, icon: HeartHandshake },
    { label: "Districts covered", value: stats?.districtsCovered, icon: MapPin },
  ];

  return (
    <>
      <PageIntro
        eyebrow={greeting}
        title="Your giving dashboard."
        description="See who needs your blood group, keep your three latest requests in view and stay ready for the call that matters."
        action={
          <>
            <Link href="/search" className="btn btn-md btn-outline">
              <Search className="size-4" aria-hidden />
              Find donors
            </Link>
            {blocked ? (
              <span className="btn btn-md btn-primary cursor-not-allowed opacity-50" aria-disabled="true">
                <PlusCircle className="size-4" aria-hidden />
                Create request
              </span>
            ) : (
              <Link href="/dashboard/create-donation-request" className="btn btn-md btn-primary">
                <PlusCircle className="size-4" aria-hidden />
                Create request
              </Link>
            )}
          </>
        }
      />

      <div className="mt-7 grid grid-cols-1 gap-5 xl:grid-cols-[1.02fr_0.98fr]">
        <article className="relative overflow-hidden rounded-[2rem] bg-[radial-gradient(circle_at_12%_10%,#701b29_0%,#3d1018_46%,#27090e_100%)] p-6 text-cream shadow-lift sm:p-7">
          <div className="surface-dots pointer-events-none absolute inset-0 opacity-50" aria-hidden />
          <div className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-crimson/35 blur-3xl" aria-hidden />
          <div className="relative">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <Avatar src={user.avatar} name={user.name} className="size-16 text-lg ring-4 ring-white/15" />
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-coral">Donor profile</p>
                  <h2 className="mt-1 truncate font-display text-[1.7rem] leading-tight text-cream">{user.name}</h2>
                  <p className="mt-1 truncate text-xs font-semibold text-rose/60">{user.email}</p>
                </div>
              </div>
              <BloodBadge group={user.bloodGroup} size="md" className="size-14 text-lg shadow-lift" />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <RoleBadge role={user.role} className="border-white/10 bg-white/10 text-cream" />
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-extrabold capitalize",
                  blocked
                    ? "border-red-300/25 bg-red-500/15 text-red-200"
                    : "border-emerald-300/20 bg-emerald-400/10 text-emerald-200",
                )}
              >
                <span className={cn("size-1.5 rounded-full", blocked ? "bg-red-400" : "bg-emerald-400")} aria-hidden />
                {user.status}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-bold text-rose/80">
                <MapPin className="size-3.5 text-coral" aria-hidden />
                {user.upazila}, {user.district}
              </span>
            </div>

            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <Link href="/dashboard/profile" className="btn btn-md btn-light">
                <Pencil className="size-4" aria-hidden />
                Edit my profile
              </Link>
              <Link href="/dashboard/funding" className="btn btn-md btn-outline-light">
                <HeartHandshake className="size-4" aria-hidden />
                Support the fund
              </Link>
            </div>
          </div>
        </article>

        <article className="card-surface flex flex-col p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-crimson">Community pulse</p>
              <h2 className="mt-1 font-display text-[1.55rem] leading-tight text-oxblood">The network right now</h2>
            </div>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-rose text-crimson">
              <ShieldCheck className="size-[18px]" aria-hidden />
            </span>
          </div>

          <dl className="mt-5 grid flex-1 grid-cols-2 gap-3">
            {impactItems.map((item) => (
              <div key={item.label} className="rounded-2xl border border-line/70 bg-paper/70 p-4">
                <item.icon className="size-4 text-crimson" aria-hidden />
                <dd className="mt-2.5 font-display text-[1.9rem] font-semibold leading-none text-oxblood">
                  {item.value === undefined ? (
                    <span className="inline-block h-7 w-12 animate-pulse rounded-lg bg-sand align-middle" />
                  ) : (
                    formatCompactNumber(item.value)
                  )}
                </dd>
                <dt className="mt-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink/65">
                  {item.label}
                </dt>
              </div>
            ))}
          </dl>

          <Link
            href="/donation-requests"
            className="mt-4 inline-flex items-center justify-between gap-2 rounded-2xl bg-sage-soft px-4 py-3 text-xs font-extrabold text-sage transition hover:bg-[#d8e8e0]"
          >
            Browse everyone who needs blood today
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </article>
      </div>

      <section className="mt-10">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-crimson">Your requests</p>
            <h2 className="mt-1 font-display text-[1.8rem] leading-tight tracking-[-0.025em] text-oxblood">
              Three most recent requests
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Requests you&apos;ve posted for family, friends or patients in your community.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/dashboard/my-donation-requests" className="btn btn-md btn-outline">
              <ClipboardList className="size-4" aria-hidden />
              View all my requests
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="card-surface p-6">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
                <Skeleton className="mt-5 h-6 w-3/4" />
                <Skeleton className="mt-3 h-4 w-1/2" />
                <Skeleton className="mt-5 h-16 w-full rounded-2xl" />
              </div>
            ))}
          </div>
        ) : error ? (
          <EmptyState
            icon={AlertCircle}
            title="Your requests didn't load"
            description={error}
            action={
              <button type="button" onClick={() => void loadDashboard()} className="btn btn-md btn-primary">
                <RefreshCw className="size-4" aria-hidden />
                Try again
              </button>
            }
          />
        ) : requests.length === 0 ? (
          <EmptyState
            icon={Droplets}
            title="You haven't posted a request yet"
            description="When someone you know needs blood, post a clear request with the hospital, date and time. Compatible donors nearby will see it right away."
            action={
              blocked ? (
                <span className="btn btn-md btn-primary cursor-not-allowed opacity-50" aria-disabled="true">
                  Create request
                </span>
              ) : (
                <Link href="/dashboard/create-donation-request" className="btn btn-md btn-primary">
                  <PlusCircle className="size-4" aria-hidden />
                  Create your first request
                </Link>
              )
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {requests.map((request) => (
              <article
                key={request._id}
                className="group flex h-full flex-col rounded-[1.75rem] border border-line/80 bg-cream p-5 shadow-card transition duration-300 hover:-translate-y-1 hover:border-crimson/20 hover:shadow-lift sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <BloodBadge group={request.bloodGroup} size="md" />
                  <StatusBadge status={request.donationStatus} />
                </div>
                <h3 className="mt-4 font-display text-[1.4rem] leading-tight text-oxblood">{request.recipientName}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-muted">
                  <MapPin className="size-3.5 shrink-0 text-crimson" aria-hidden />
                  <span className="truncate">
                    {request.recipientUpazila}, {request.recipientDistrict}
                  </span>
                </p>

                <div className="mt-4 space-y-2 rounded-2xl border border-line/70 bg-paper/70 p-3.5 text-xs font-semibold text-ink/70">
                  <p className="flex items-start gap-2">
                    <Hospital className="mt-0.5 size-3.5 shrink-0 text-oxblood/50" aria-hidden />
                    <span className="line-clamp-2">{request.hospitalName}</span>
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="size-3.5 text-oxblood/50" aria-hidden />
                      {formatDonationDate(request.donationDate)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 className="size-3.5 text-oxblood/50" aria-hidden />
                      {formatTime(request.donationTime)}
                    </span>
                  </div>
                </div>

                <p className="mt-4 line-clamp-3 flex-1 text-[13px] leading-6 text-muted">{request.requestMessage}</p>

                <div className="mt-5 flex items-center gap-2 border-t border-line/70 pt-4">
                  <Link href={`/donation-requests/${request._id}`} className="btn btn-sm btn-dark flex-1">
                    View details
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </Link>
                  {!blocked ? (
                    <Link
                      href={`/dashboard/edit-donation-request/${request._id}`}
                      className="btn btn-sm btn-outline"
                      aria-label={`Edit request for ${request.recipientName}`}
                    >
                      <Pencil className="size-3.5" aria-hidden />
                      Edit
                    </Link>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
