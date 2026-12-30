"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Droplet,
  Hospital,
  LockKeyhole,
  Mail,
  MapPin,
  MessageSquareText,
  Pencil,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { useToast } from "@/components/toast-provider";
import {
  Avatar,
  BloodBadge,
  EmptyState,
  Modal,
  Skeleton,
  Spinner,
  StatusBadge,
} from "@/components/ui";
import { api } from "@/lib/api";
import { BLOOD_COMPATIBILITY } from "@/lib/constants";
import { formatDateTime, formatDonationDate, formatTime } from "@/lib/format";
import { cn, extractErrorMessage } from "@/lib/utils";
import type { DonationRequest } from "@/types";

export default function DonationRequestDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [donateOpen, setDonateOpen] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const [donating, setDonating] = useState(false);
  const [donateError, setDonateError] = useState("");

  const loadRequest = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      const data = await api.get<{ request: DonationRequest }>(`/donation-requests/${id}`);
      setRequest(data.request);
    } catch (err) {
      setError(extractErrorMessage(err, "We couldn't open this donation request."));
      setRequest(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    void loadRequest();
  }, [authLoading, user, loadRequest]);

  const closeDonateModal = () => {
    if (donating) return;
    setDonateOpen(false);
    setDonateError("");
    setAcknowledged(false);
  };

  const confirmDonate = async () => {
    if (!request || !acknowledged) return;
    setDonating(true);
    setDonateError("");
    try {
      const data = await api.patch<{ request: DonationRequest }>(`/donation-requests/${request._id}/donate`);
      setRequest(data.request);
      setDonateOpen(false);
      setAcknowledged(false);
      toast("You're on the list as the donor. The requester can now see your name and email.", "success");
    } catch (err) {
      setDonateError(extractErrorMessage(err, "We couldn't record your pledge. Please try again."));
    } finally {
      setDonating(false);
    }
  };

  if (authLoading) {
    return (
      <div className="container-page py-16">
        <DetailSkeleton />
      </div>
    );
  }

  if (!user) {
    const next = `/donation-requests/${id}`;
    return (
      <section className="surface-grid relative overflow-hidden py-16 sm:py-24">
        <div className="pointer-events-none absolute -left-24 top-10 size-72 rounded-full bg-rose blur-3xl" aria-hidden />
        <div className="container-page relative">
          <div className="card-surface mx-auto max-w-2xl p-7 text-center sm:p-12">
            <span className="mx-auto flex size-16 items-center justify-center rounded-3xl bg-oxblood text-cream">
              <LockKeyhole className="size-7" aria-hidden />
            </span>
            <p className="eyebrow mt-7">Private request details</p>
            <h1 className="mt-4 font-display text-[2.1rem] leading-[1.08] tracking-[-0.03em] text-oxblood sm:text-[2.7rem]">
              Sign in to see the full request.
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-muted">
              Hospital addresses, contact details and the family&apos;s message are only visible to signed-in
              members. That keeps patients safe from spam and keeps every pledge accountable.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href={`/login?next=${encodeURIComponent(next)}`} className="btn btn-lg btn-primary">
                Log in to view details
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link href={`/register?next=${encodeURIComponent(next)}`} className="btn btn-lg btn-outline">
                Create an account
              </Link>
            </div>
            <Link href="/donation-requests" className="mt-7 inline-flex items-center gap-1.5 text-xs font-bold text-muted transition hover:text-oxblood">
              <ArrowLeft className="size-3.5" aria-hidden />
              Back to open requests
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <div className="container-page py-12">
        <DetailSkeleton />
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={AlertCircle}
          title="This request isn't available"
          description={error || "It may have been removed or the link may be incomplete."}
          action={
            <div className="flex flex-wrap justify-center gap-2.5">
              <button type="button" onClick={() => void loadRequest()} className="btn btn-md btn-primary">
                Try again
              </button>
              <Link href="/donation-requests" className="btn btn-md btn-outline">
                Browse open requests
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  const isOwner = user._id === request.requester;
  const isBlocked = user.status === "blocked";
  const canDonate = request.donationStatus === "pending" && !isOwner && !isBlocked;
  const isDonor = request.donor === user._id;
  const isCompatible = BLOOD_COMPATIBILITY[user.bloodGroup]?.canDonateTo.includes(request.bloodGroup) ?? false;
  const isStaff = user.role === "admin" || user.role === "volunteer";

  return (
    <>
      <section className="border-b border-line/70 bg-[#f2eadf] pb-9 pt-7 sm:pb-11 sm:pt-9">
        <div className="container-page">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-muted transition hover:text-oxblood"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            Back
          </button>

          <div className="mt-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <BloodBadge group={request.bloodGroup} size="lg" className="size-[4.5rem] rounded-[38%_38%_48%_48%/28%_28%_62%_62%] text-2xl shadow-lift" />
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <StatusBadge status={request.donationStatus} />
                  <span className="chip">
                    <CalendarDays className="size-3.5 text-crimson" aria-hidden />
                    Needed {formatDonationDate(request.donationDate)} · {formatTime(request.donationTime)}
                  </span>
                </div>
                <h1 className="mt-3 font-display text-[2.2rem] leading-[1.05] tracking-[-0.035em] text-oxblood sm:text-[2.9rem]">
                  {request.bloodGroup} blood for {request.recipientName}
                </h1>
                <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-muted">
                  <MapPin className="size-4 text-crimson" aria-hidden />
                  {request.hospitalName} · {request.recipientUpazila}, {request.recipientDistrict}
                </p>
              </div>
            </div>
            <p className="text-xs font-semibold text-muted">
              Posted {formatDateTime(request.createdAt)}
            </p>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="container-page grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_0.85fr] lg:items-start">
          <div className="space-y-5">
            <article className="card-surface p-6 sm:p-7">
              <h2 className="font-display text-[1.7rem] leading-tight text-oxblood">Where and when to give</h2>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-line/80 bg-paper/70 p-4">
                  <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">
                    <Hospital className="size-4 text-crimson" aria-hidden />
                    Hospital
                  </div>
                  <p className="mt-2 text-sm font-extrabold leading-6 text-oxblood">{request.hospitalName}</p>
                  <p className="mt-1 text-[13px] leading-6 text-muted">
                    {request.fullAddress}
                    <br />
                    {request.recipientUpazila}, {request.recipientDistrict}
                  </p>
                </div>
                <div className="rounded-2xl border border-line/80 bg-paper/70 p-4">
                  <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">
                    <CalendarDays className="size-4 text-crimson" aria-hidden />
                    Date &amp; time
                  </div>
                  <p className="mt-2 font-display text-2xl leading-tight text-oxblood">
                    {formatDonationDate(request.donationDate)}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold text-muted">
                    <Clock3 className="size-4 text-crimson" aria-hidden />
                    {formatTime(request.donationTime)}
                  </p>
                  <p className="mt-3 text-xs leading-5 text-muted">
                    Please arrive 10–15 minutes early for screening. Call the hospital blood bank if you&apos;re running late.
                  </p>
                </div>
              </div>
            </article>

            <article className="card-surface p-6 sm:p-7">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-rose text-crimson">
                  <MessageSquareText className="size-4" aria-hidden />
                </span>
                <h2 className="font-display text-[1.7rem] leading-tight text-oxblood">The family&apos;s message</h2>
              </div>
              <blockquote className="mt-5 rounded-2xl border-l-4 border-crimson bg-paper/70 px-5 py-4 font-display text-[1.2rem] leading-8 text-ink/85">
                &ldquo;{request.requestMessage}&rdquo;
              </blockquote>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <UserRound className="size-3.5 text-crimson" aria-hidden />
                  Patient: {request.recipientName}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-crimson" aria-hidden />
                  {request.recipientUpazila}, {request.recipientDistrict}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Droplet className="size-3.5 text-crimson" aria-hidden />
                  Required group: {request.bloodGroup}
                </span>
              </div>
            </article>

            <div className="flex items-start gap-3 rounded-2xl border border-line bg-cream/70 px-4 py-3.5 text-xs leading-6 text-muted">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-sage" aria-hidden />
              <p>
                PulseLink is a community matching platform, not a blood bank. The hospital team confirms your
                eligibility and cross-matches every unit before transfusion. Never pay anyone for blood — report
                requests for money to our team.
              </p>
            </div>
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24">
            {request.donationStatus === "pending" ? (
              <div className="relative overflow-hidden rounded-[1.75rem] bg-oxblood p-6 text-cream shadow-lift">
                <div className="surface-dots pointer-events-none absolute inset-0 opacity-50" aria-hidden />
                <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-crimson/40 blur-3xl" aria-hidden />
                <div className="relative">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-coral">This request is open</p>
                  <h2 className="mt-2 font-display text-[1.75rem] leading-tight text-cream">
                    {isOwner ? "Waiting for a matching donor." : "Can you be the match?"}
                  </h2>

                  {isOwner ? (
                    <>
                      <p className="mt-3 text-sm leading-6 text-rose/70">
                        Your request is live and visible to signed-in donors. You&apos;ll see the donor&apos;s name
                        and email here the moment someone pledges.
                      </p>
                      <div className="mt-5 flex flex-col gap-2.5">
                        <Link href={`/dashboard/edit-donation-request/${request._id}`} className="btn btn-md btn-light">
                          <Pencil className="size-4" aria-hidden />
                          Edit request
                        </Link>
                        <Link href="/dashboard/my-donation-requests" className="btn btn-md btn-outline-light">
                          Manage my requests
                        </Link>
                      </div>
                    </>
                  ) : isBlocked ? (
                    <p className="mt-3 rounded-2xl border border-red-300/30 bg-red-500/15 px-4 py-3 text-sm leading-6 text-rose">
                      Your account is currently blocked, so you can&apos;t pledge to donate. Please contact the
                      PulseLink team to restore access.
                    </p>
                  ) : (
                    <>
                      <p className="mt-3 text-sm leading-6 text-rose/70">
                        Pledging tells the family you&apos;re coming. Your name and email are shared with them,
                        and the request moves to &ldquo;in progress&rdquo; so others know a donor is on the way.
                      </p>
                      <div
                        className={cn(
                          "mt-4 flex items-start gap-2.5 rounded-2xl border px-3.5 py-3 text-xs font-semibold leading-5",
                          isCompatible
                            ? "border-emerald-300/25 bg-emerald-400/10 text-emerald-100"
                            : "border-amber-300/25 bg-amber-400/10 text-amber-100",
                        )}
                      >
                        {isCompatible ? (
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-300" aria-hidden />
                        ) : (
                          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-300" aria-hidden />
                        )}
                        <span>
                          {isCompatible
                            ? `Your ${user.bloodGroup} blood group is a direct red-cell match for ${request.bloodGroup}.`
                            : `Your ${user.bloodGroup} group isn't a standard red-cell match for ${request.bloodGroup}. The hospital blood bank will confirm whether you can still help.`}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDonateOpen(true)}
                        className="btn btn-lg btn-light mt-5 w-full"
                      >
                        <Droplet className="size-[18px]" aria-hidden />
                        Donate — I can be there
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div
                className={cn(
                  "rounded-[1.75rem] border p-6 shadow-card",
                  request.donationStatus === "inprogress" && "border-sky-200 bg-sky-50",
                  request.donationStatus === "done" && "border-emerald-200 bg-emerald-50",
                  request.donationStatus === "canceled" && "border-line bg-cream",
                )}
              >
                <span
                  className={cn(
                    "flex size-11 items-center justify-center rounded-2xl",
                    request.donationStatus === "inprogress" && "bg-white text-sky-700",
                    request.donationStatus === "done" && "bg-white text-emerald-700",
                    request.donationStatus === "canceled" && "bg-paper text-muted",
                  )}
                >
                  {request.donationStatus === "done" ? (
                    <CheckCircle2 className="size-5" aria-hidden />
                  ) : request.donationStatus === "inprogress" ? (
                    <Droplet className="size-5" aria-hidden />
                  ) : (
                    <AlertCircle className="size-5" aria-hidden />
                  )}
                </span>
                <h2 className="mt-4 font-display text-[1.7rem] leading-tight text-oxblood">
                  {request.donationStatus === "inprogress"
                    ? isDonor
                      ? "You're the pledged donor. Thank you."
                      : "A donor is on the way."
                    : request.donationStatus === "done"
                      ? "This donation is complete."
                      : "This request was canceled."}
                </h2>
                <p className="mt-2 text-sm leading-6 text-ink/70">
                  {request.donationStatus === "inprogress"
                    ? "This request is no longer open for new pledges. Please reach the hospital blood bank directly if you have urgent questions."
                    : request.donationStatus === "done"
                      ? "Thank you to everyone who offered to help. The request has been marked as completed by the requester."
                      : "The requester is no longer collecting pledges for this request. Browse other open requests nearby."}
                </p>
                <div className="mt-5 flex flex-col gap-2.5">
                  {(isOwner || isStaff) && request.donationStatus !== "canceled" ? (
                    <Link href="/dashboard/my-donation-requests" className="btn btn-md btn-dark">
                      Manage in dashboard
                    </Link>
                  ) : null}
                  <Link href="/donation-requests" className="btn btn-md btn-outline">
                    See other open requests
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </div>
              </div>
            )}

            <div className="card-surface p-6">
              <h2 className="font-sans text-[11px] font-extrabold uppercase tracking-[0.16em] text-crimson">
                People on this request
              </h2>

              <div className="mt-5 space-y-5">
                <div className="flex items-start gap-3.5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-rose text-crimson">
                    <UserRound className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">Requested by</p>
                    <p className="mt-0.5 truncate text-sm font-extrabold text-oxblood">{request.requesterName}</p>
                    <a
                      href={`mailto:${request.requesterEmail}`}
                      className="mt-1 inline-flex items-center gap-1.5 break-all text-xs font-semibold text-crimson transition hover:underline"
                    >
                      <Mail className="size-3.5 shrink-0" aria-hidden />
                      {request.requesterEmail}
                    </a>
                  </div>
                </div>

                {request.donorName ? (
                  <div className="border-t border-line/70 pt-5">
                    <div className="flex items-start gap-3.5">
                      <Avatar name={request.donorName} className="size-11" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
                          Pledged donor
                        </p>
                        <p className="mt-0.5 truncate text-sm font-extrabold text-oxblood">{request.donorName}</p>
                        {request.donorEmail ? (
                          <a
                            href={`mailto:${request.donorEmail}`}
                            className="mt-1 inline-flex items-center gap-1.5 break-all text-xs font-semibold text-sage transition hover:underline"
                          >
                            <Mail className="size-3.5 shrink-0" aria-hidden />
                            {request.donorEmail}
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="mt-6 flex items-start gap-2.5 rounded-2xl bg-paper/80 px-4 py-3 text-[11px] leading-5 text-muted">
                <PhoneCall className="mt-0.5 size-3.5 shrink-0 text-crimson" aria-hidden />
                Please coordinate respectfully and only pledge if you genuinely intend to attend.
              </div>
            </div>
          </aside>
        </div>
      </section>

      <Modal
        open={donateOpen}
        onClose={closeDonateModal}
        title="Pledge to donate blood"
        description="The family will see your name and email right away. Only continue if you can attend."
        size="md"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3.5 rounded-2xl border border-line bg-paper/70 p-4">
            <BloodBadge group={request.bloodGroup} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-oxblood">
                {request.recipientName} · {request.bloodGroup}
              </p>
              <p className="mt-0.5 truncate text-xs text-muted">
                {request.hospitalName}, {request.recipientUpazila}
              </p>
              <p className="mt-1 text-xs font-bold text-crimson">
                {formatDonationDate(request.donationDate)} at {formatTime(request.donationTime)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-line/80 bg-white p-4 text-xs leading-6 text-ink/75">
            <p className="font-extrabold text-oxblood">Before you confirm</p>
            <ul className="mt-1.5 space-y-1">
              <li>• You are not the requester, and your account is active.</li>
              <li>• You can reach the hospital at the listed date and time.</li>
              <li>• The hospital team will run a quick health screening on arrival.</li>
            </ul>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-white p-4">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(event) => setAcknowledged(event.target.checked)}
              className="mt-0.5 size-4 shrink-0 accent-[#c9203c]"
            />
            <span className="text-sm font-semibold leading-6 text-ink/80">
              I confirm I intend to donate at this hospital, and I&apos;ll let the family know if anything changes.
            </span>
          </label>

          {donateError ? (
            <p className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold leading-5 text-red-700">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
              {donateError}
            </p>
          ) : null}

          <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
            <button type="button" onClick={closeDonateModal} disabled={donating} className="btn btn-md btn-outline">
              Not yet
            </button>
            <button
              type="button"
              onClick={() => void confirmDonate()}
              disabled={!acknowledged || donating}
              className="btn btn-md btn-primary"
            >
              {donating ? <Spinner /> : <Droplet className="size-4" aria-hidden />}
              {donating ? "Recording your pledge…" : "Confirm my pledge"}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}

function DetailSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_0.85fr]">
      <div className="space-y-5">
        <div className="card-surface p-7">
          <Skeleton className="h-7 w-2/5" />
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Skeleton className="h-36 rounded-2xl" />
            <Skeleton className="h-36 rounded-2xl" />
          </div>
        </div>
        <div className="card-surface p-7">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="mt-5 h-28 rounded-2xl" />
        </div>
      </div>
      <div className="space-y-5">
        <Skeleton className="h-64 rounded-[1.75rem]" />
        <Skeleton className="h-48 rounded-[1.75rem]" />
      </div>
    </div>
  );
}
