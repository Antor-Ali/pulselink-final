"use client";

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  HeartHandshake,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth-provider";
import { useToast } from "@/components/toast-provider";
import {
  Avatar,
  EmptyState,
  Modal,
  PageIntro,
  Pagination,
  Skeleton,
  Spinner,
} from "@/components/ui";
import { api, buildQuery } from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { cn, extractErrorMessage } from "@/lib/utils";
import type { Funding, FundingMeta } from "@/types";

const PAGE_LIMIT = 8;
const PRESET_AMOUNTS = [250, 500, 1000, 2500, 5000];
const MIN_AMOUNT = 10;
const MAX_AMOUNT = 100000;

interface Banner {
  tone: "success" | "error";
  title: string;
  message: string;
  transactionId?: string;
}

interface InitiateResult {
  demo: boolean;
  transactionId: string;
  redirectUrl: string;
}

export default function FundingPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryHandled = useRef(false);

  const [fundings, setFundings] = useState<Funding[]>([]);
  const [meta, setMeta] = useState<FundingMeta | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [banner, setBanner] = useState<Banner | null>(null);

  const [giveOpen, setGiveOpen] = useState(false);
  const [amount, setAmount] = useState("1000");
  const [amountError, setAmountError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadFundings = useCallback(async (targetPage: number) => {
    setLoading(true);
    setError("");
    try {
      const data = await api.get<{ fundings: Funding[]; meta: FundingMeta }>(
        `/fundings${buildQuery({ page: targetPage, limit: PAGE_LIMIT })}`,
      );
      setFundings(data.fundings);
      setMeta(data.meta);
    } catch (err) {
      setError(extractErrorMessage(err, "We couldn't load the contribution list."));
      setFundings([]);
      setMeta(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFundings(page);
  }, [loadFundings, page]);

  // Handle the return redirect from SSLCommerz (and demo mode) exactly once.
  useEffect(() => {
    if (queryHandled.current) return;
    queryHandled.current = true;

    const params = new URLSearchParams(window.location.search);
    const payment = params.get("payment");
    if (!payment) return;

    const transactionId = params.get("tran_id") || undefined;
    const reason = params.get("reason");

    if (payment === "success") {
      setBanner({
        tone: "success",
        title: "Thank you — your contribution is confirmed.",
        message:
          "Your payment was verified securely and now appears in the contributions table below. Every taka helps keep blood donation moving across Bangladesh.",
        transactionId,
      });
      toast("Contribution confirmed — thank you for supporting PulseLink.", "success");
    } else {
      setBanner({
        tone: "error",
        title: reason === "canceled" ? "Checkout was canceled." : "That payment didn't go through.",
        message:
          "No money was taken. You can try again whenever you're ready — if the issue continues, contact our team and we'll help.",
        transactionId,
      });
      toast("Payment was not completed. No money was taken.", "info");
    }

    window.history.replaceState({}, "", "/dashboard/funding");
  }, [toast]);

  const openGiveModal = () => {
    setAmount("1000");
    setAmountError("");
    setSubmitError("");
    setGiveOpen(true);
  };

  const closeGiveModal = () => {
    if (submitting) return;
    setGiveOpen(false);
    setSubmitError("");
    setAmountError("");
  };

  const validateAmount = (): number | null => {
    const parsed = Number(amount);
    if (!amount.trim() || !Number.isFinite(parsed)) {
      setAmountError("Enter a contribution amount.");
      return null;
    }
    if (parsed < MIN_AMOUNT) {
      setAmountError(`The minimum online contribution is ${formatCurrency(MIN_AMOUNT)}.`);
      return null;
    }
    if (parsed > MAX_AMOUNT) {
      setAmountError(`The maximum online contribution is ${formatCurrency(MAX_AMOUNT)}.`);
      return null;
    }
    setAmountError("");
    return Math.round(parsed * 100) / 100;
  };

  const onSubmitContribution = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError("");
    const parsed = validateAmount();
    if (parsed === null) return;

    setSubmitting(true);
    try {
      const data = await api.post<InitiateResult>("/fundings/initiate", { amount: parsed });

      if (data.demo) {
        setGiveOpen(false);
        setBanner({
          tone: "success",
          title: "Thank you — your contribution is confirmed.",
          message:
            "Your contribution was recorded in demo mode and now appears in the contributions table. Every taka helps keep blood donation moving.",
          transactionId: data.transactionId,
        });
        toast("Contribution recorded — thank you for supporting PulseLink.", "success");
        if (page !== 1) {
          setPage(1);
        } else {
          await loadFundings(1);
        }
      } else {
        // Live SSLCommerz checkout: hand over to the secure gateway.
        window.location.href = data.redirectUrl;
        return;
      }
      setSubmitting(false);
    } catch (err) {
      setSubmitError(extractErrorMessage(err, "We couldn't start your contribution. Please try again."));
      setSubmitting(false);
    }
  };

  if (!user) return null;

  const totalRaised = meta?.totalAmount ?? 0;
  const averageAmount = meta?.averageAmount ?? 0;
  const supporters = meta?.total ?? 0;

  return (
    <>
      <PageIntro
        eyebrow="Community funding"
        title="Keep the blood network moving."
        description="Contributions to the PulseLink Community Blood Fund support screening drives, donor transport and camp supplies. Give securely through SSLCommerz — every paid contribution is listed openly below."
        action={
          <button type="button" onClick={openGiveModal} className="btn btn-lg btn-primary group">
            <HeartHandshake className="size-[18px]" aria-hidden />
            Give Fund
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </button>
        }
      />

      {banner ? (
        <div
          role="status"
          className={cn(
            "mt-6 flex items-start gap-3 rounded-2xl border px-4 py-4 sm:px-5",
            banner.tone === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900",
          )}
        >
          {banner.tone === "success" ? (
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" aria-hidden />
          ) : (
            <XCircle className="mt-0.5 size-5 shrink-0 text-red-600" aria-hidden />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-extrabold">{banner.title}</p>
            <p className="mt-1 text-xs leading-6 opacity-80">{banner.message}</p>
            {banner.transactionId ? (
              <p className="mt-2 inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-[11px] font-bold">
                Transaction:
                <span className="break-all font-mono">{banner.transactionId}</span>
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="flex size-8 shrink-0 items-center justify-center rounded-full transition hover:bg-black/5"
            aria-label="Dismiss payment message"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      ) : null}

      <div className="mt-7 grid grid-cols-1 gap-5 xl:grid-cols-[1.08fr_0.92fr]">
        <article className="relative flex flex-col overflow-hidden rounded-[2rem] bg-[radial-gradient(circle_at_10%_10%,#701b29_0%,#3d1018_48%,#27090e_100%)] p-6 text-cream shadow-lift sm:p-8">
          <div className="surface-dots pointer-events-none absolute inset-0 opacity-50" aria-hidden />
          <div className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-crimson/35 blur-3xl" aria-hidden />
          <div className="relative flex flex-1 flex-col">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-coral">PulseLink Community Blood Fund</p>
                <h2 className="mt-2 font-display text-[1.9rem] leading-tight text-cream sm:text-[2.2rem]">
                  Small gifts, steady supply.
                </h2>
              </div>
              <span className="hidden size-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-coral sm:flex">
                <HeartHandshake className="size-6" aria-hidden />
              </span>
            </div>

            <div className="mt-8">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-rose/55">Raised so far</p>
              <p className="mt-2 font-display text-[3rem] font-semibold leading-none tracking-[-0.04em] text-cream sm:text-[3.6rem]">
                {loading && !meta ? (
                  <span className="inline-block h-12 w-48 animate-pulse rounded-2xl bg-white/15 align-middle" />
                ) : (
                  formatCurrency(totalRaised)
                )}
              </p>
              <p className="mt-3 max-w-md text-sm leading-6 text-rose/70">
                From {supporters} paid contribution{supporters === 1 ? "" : "s"} by neighbours who want someone
                else&apos;s emergency to feel a little lighter.
              </p>
            </div>

            <div className="mt-8 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <button type="button" onClick={openGiveModal} className="btn btn-lg btn-light group">
                <HeartHandshake className="size-[18px]" aria-hidden />
                Give Fund
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </button>
              <p className="flex items-center gap-2 text-[11px] font-semibold text-rose/60">
                <ShieldCheck className="size-4 text-coral" aria-hidden />
                SSLCommerz secured · verified server-side
              </p>
            </div>
          </div>
        </article>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-1 xl:content-between">
          <div className="grid grid-cols-1 gap-4 sm:col-span-2 sm:grid-cols-2 xl:col-span-1">
            <div className="card-surface p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                  <Users className="size-4" aria-hidden />
                </span>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">Contributors</p>
              </div>
              <p className="mt-4 font-display text-[2.1rem] font-semibold leading-none text-oxblood">
                {loading && !meta ? (
                  <span className="inline-block h-8 w-16 animate-pulse rounded-lg bg-sand align-middle" />
                ) : (
                  supporters
                )}
              </p>
              <p className="mt-2 text-[11px] leading-5 text-muted">Paid contributions, newest first below.</p>
            </div>

            <div className="card-surface p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-sage-soft text-sage">
                  <CreditCard className="size-4" aria-hidden />
                </span>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">Average gift</p>
              </div>
              <p className="mt-4 font-display text-[2.1rem] font-semibold leading-none text-oxblood">
                {loading && !meta ? (
                  <span className="inline-block h-8 w-24 animate-pulse rounded-lg bg-sand align-middle" />
                ) : (
                  formatCurrency(Math.round(averageAmount))
                )}
              </p>
              <p className="mt-2 text-[11px] leading-5 text-muted">Calculated across every paid contribution.</p>
            </div>
          </div>

          <div className="card-surface p-5 sm:col-span-2 xl:col-span-1">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-crimson">Where your fund goes</p>
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 xl:grid-cols-1">
              {[
                { icon: Stethoscope, title: "Screening drives", body: "Group checks and camp screening supplies for first-time donors." },
                { icon: MapPin, title: "Donor transport", body: "Helping willing donors reach hospitals and camps on time." },
                { icon: Users, title: "Camp essentials", body: "Refreshments, sterile supplies and volunteer training materials." },
              ].map((item) => (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-rose text-crimson">
                    <item.icon className="size-3.5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-oxblood">{item.title}</p>
                    <p className="mt-0.5 text-[11px] leading-5 text-muted">{item.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <section className="mt-9">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-crimson">Transparency</p>
            <h2 className="mt-1 font-display text-[1.8rem] leading-tight tracking-[-0.025em] text-oxblood">
              Contributions table
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Every paid contribution to the fund. Pending or failed checkouts never appear here.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button type="button" onClick={() => void loadFundings(page)} disabled={loading} className="btn btn-md btn-outline">
              <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} aria-hidden />
              Refresh
            </button>
            <button type="button" onClick={openGiveModal} className="btn btn-md btn-primary">
              <HeartHandshake className="size-4" aria-hidden />
              Give Fund
            </button>
          </div>
        </div>

        {loading ? (
          <div className="card-surface overflow-hidden">
            <div className="hidden h-11 border-b border-line bg-paper/70 md:block" />
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4 border-b border-line/60 px-5 py-4 last:border-b-0">
                <Skeleton className="size-9 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-1/3" />
                  <Skeleton className="h-3 w-1/4" />
                </div>
                <Skeleton className="h-4 w-20" />
                <Skeleton className="hidden h-6 w-24 rounded-full sm:block" />
                <Skeleton className="hidden h-4 w-28 lg:block" />
              </div>
            ))}
          </div>
        ) : error ? (
          <EmptyState
            icon={AlertCircle}
            title="Contributions didn't load"
            description={error}
            action={
              <button type="button" onClick={() => void loadFundings(page)} className="btn btn-md btn-primary">
                <RefreshCw className="size-4" aria-hidden />
                Try again
              </button>
            }
          />
        ) : fundings.length === 0 ? (
          <EmptyState
            icon={HeartHandshake}
            title="No paid contributions yet"
            description="Be the first to support the Community Blood Fund. Whether it's ৳100 or ৳5,000, every contribution helps a donor get to the hospital."
            action={
              <button type="button" onClick={openGiveModal} className="btn btn-md btn-primary">
                <HeartHandshake className="size-4" aria-hidden />
                Give Fund
              </button>
            }
          />
        ) : (
          <>
            <div className="card-surface overflow-hidden">
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[720px] border-collapse text-left align-middle">
                  <thead>
                    <tr className="border-b border-line bg-paper/70 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
                      <th scope="col" className="px-5 py-3.5">Supporter</th>
                      <th scope="col" className="px-5 py-3.5 text-right">Amount</th>
                      <th scope="col" className="px-5 py-3.5">Payment method</th>
                      <th scope="col" className="px-5 py-3.5">Transaction ID</th>
                      <th scope="col" className="px-5 py-3.5">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fundings.map((item) => (
                      <tr key={item._id} className="border-b border-line/60 last:border-b-0 hover:bg-paper/50">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar name={item.userName} className="size-9 text-[11px]" />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-extrabold text-oxblood">{item.userName}</p>
                              <p className="text-[11px] font-semibold text-muted">Community supporter</p>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right">
                          <span className="font-display text-lg font-semibold text-oxblood">
                            {formatCurrency(item.amount, item.amount % 1 !== 0)}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-extrabold capitalize",
                              item.paymentMethod === "demo"
                                ? "border-amber-200 bg-amber-50 text-amber-800"
                                : "border-emerald-200 bg-emerald-50 text-emerald-800",
                            )}
                          >
                            <CreditCard className="size-3" aria-hidden />
                            {item.paymentMethod === "demo" ? "Demo" : "SSLCommerz"}
                          </span>
                        </td>
                        <td className="max-w-[220px] px-5 py-4">
                          <span className="block truncate font-mono text-[11px] font-semibold text-ink/65" title={item.transactionId}>
                            {item.transactionId}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-xs font-semibold text-muted">
                          {formatDateTime(item.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-line/70 md:hidden">
                {fundings.map((item) => (
                  <article key={item._id} className="flex flex-col gap-3 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar name={item.userName} className="size-10 text-xs" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold text-oxblood">{item.userName}</p>
                          <p className="text-[11px] font-semibold text-muted">{formatDateTime(item.createdAt)}</p>
                        </div>
                      </div>
                      <p className="shrink-0 font-display text-xl font-semibold text-oxblood">
                        {formatCurrency(item.amount, item.amount % 1 !== 0)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 rounded-xl bg-paper/70 px-3 py-2">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-extrabold",
                          item.paymentMethod === "demo"
                            ? "border-amber-200 bg-amber-50 text-amber-800"
                            : "border-emerald-200 bg-emerald-50 text-emerald-800",
                        )}
                      >
                        <CreditCard className="size-3" aria-hidden />
                        {item.paymentMethod === "demo" ? "Demo payment" : "SSLCommerz"}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-right font-mono text-[10px] font-semibold text-muted" title={item.transactionId}>
                        {item.transactionId}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
            {meta ? (
              <Pagination
                page={meta.page}
                totalPages={meta.totalPages}
                onPageChange={(next) => {
                  setPage(next);
                  window.scrollTo({ top: 420, behavior: "smooth" });
                }}
                className="mt-6"
              />
            ) : null}
          </>
        )}
      </section>

      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-line bg-cream/70 px-4 py-3.5 text-xs leading-6 text-muted">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-sage" aria-hidden />
        <p>
          <span className="font-extrabold text-oxblood">How payments stay safe:</span> in live mode you&apos;re sent
          to SSLCommerz&apos;s secure checkout, and a contribution is only recorded after PulseLink verifies the
          payment with SSLCommerz on the server. This demo deployment may record contributions in demo mode for
          evaluation without charging real money.
        </p>
      </div>

      <Modal
        open={giveOpen}
        onClose={closeGiveModal}
        title="Give to the Community Blood Fund"
        description="Choose an amount that feels right. Contributions are securely processed and listed openly once paid."
        size="md"
      >
        <form onSubmit={onSubmitContribution} noValidate className="space-y-5">
          <div className="rounded-2xl border border-line bg-paper/70 p-4">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">Your contribution</p>
            <div className="mt-2.5 flex items-center gap-2">
              <span className="font-display text-3xl font-semibold text-oxblood">৳</span>
              <input
                id="fund-amount"
                type="number"
                inputMode="decimal"
                min={MIN_AMOUNT}
                max={MAX_AMOUNT}
                step="1"
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value);
                  if (amountError) setAmountError("");
                  if (submitError) setSubmitError("");
                }}
                className={cn(
                  "w-full min-w-0 border-0 border-b-2 border-line bg-transparent px-0 pb-1 font-display text-[2.4rem] font-semibold leading-none text-oxblood outline-none transition focus:border-crimson",
                  amountError && "border-red-400",
                )}
                aria-label="Contribution amount in Bangladeshi Taka"
                aria-invalid={Boolean(amountError)}
                aria-describedby={amountError ? "fund-amount-error" : "fund-amount-hint"}
                autoFocus
              />
            </div>
            {amountError ? (
              <p id="fund-amount-error" className="mt-2.5 flex items-center gap-1.5 text-xs font-bold text-red-600">
                <AlertCircle className="size-3.5" aria-hidden />
                {amountError}
              </p>
            ) : (
              <p id="fund-amount-hint" className="mt-2.5 text-[11px] font-semibold text-muted">
                Minimum {formatCurrency(MIN_AMOUNT)} · maximum {formatCurrency(MAX_AMOUNT)} per online contribution.
              </p>
            )}
          </div>

          <div>
            <p className="field-label">Quick amounts</p>
            <div className="flex flex-wrap gap-2">
              {PRESET_AMOUNTS.map((preset) => {
                const active = Number(amount) === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setAmount(String(preset));
                      setAmountError("");
                      setSubmitError("");
                    }}
                    aria-pressed={active}
                    className={cn(
                      "h-10 rounded-full border px-4 text-xs font-extrabold transition",
                      active
                        ? "border-crimson bg-crimson text-white shadow-[0_10px_20px_-12px_rgba(201,32,60,0.85)]"
                        : "border-line bg-white text-oxblood hover:border-crimson/35 hover:bg-rose",
                    )}
                  >
                    ৳{preset.toLocaleString("en-IN")}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-line bg-white p-4 text-xs leading-6 text-ink/75">
            <HeartHandshake className="mt-0.5 size-4 shrink-0 text-crimson" aria-hidden />
            <p>
              Your gift supports screening drives, donor transport and camp supplies. In live mode you&apos;ll
              finish on SSLCommerz&apos;s secure checkout; in demo mode it&apos;s recorded instantly for evaluation.
            </p>
          </div>

          {submitError ? (
            <p role="alert" className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold leading-5 text-red-700">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
              {submitError}
            </p>
          ) : null}

          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
              <ShieldCheck className="size-3.5 text-sage" aria-hidden />
              Contribution as {user.name}
            </p>
            <div className="flex flex-col-reverse gap-2.5 sm:flex-row">
              <button type="button" onClick={closeGiveModal} disabled={submitting} className="btn btn-md btn-outline">
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="btn btn-md btn-primary sm:min-w-40">
                {submitting ? <Spinner /> : <HeartHandshake className="size-4" aria-hidden />}
                {submitting ? "Starting checkout…" : "Give Fund securely"}
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </>
  );
}
