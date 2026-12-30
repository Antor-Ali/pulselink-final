"use client";

import Link from "next/link";
import { AlertCircle, ArrowRight, Droplets, HeartHandshake, RefreshCw, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { PublicRequestCard } from "@/components/public-request-card";
import { EmptyState, Pagination, Skeleton } from "@/components/ui";
import { useAuth } from "@/components/auth-provider";
import { api, buildQuery } from "@/lib/api";
import { extractErrorMessage } from "@/lib/utils";
import type { PaginationMeta, PublicDonationRequest } from "@/types";

const PAGE_LIMIT = 9;

export default function PublicDonationRequestsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<PublicDonationRequest[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRequests = useCallback(async (targetPage: number) => {
    setLoading(true);
    setError("");
    try {
      const data = await api.get<{ requests: PublicDonationRequest[]; meta: PaginationMeta }>(
        `/donation-requests/public${buildQuery({ page: targetPage, limit: PAGE_LIMIT })}`,
        { auth: false },
      );
      setRequests(data.requests);
      setMeta(data.meta);
    } catch (err) {
      setError(extractErrorMessage(err, "We couldn't load the open requests right now."));
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests(page);
  }, [loadRequests, page]);

  const goToPage = (nextPage: number) => {
    setPage(nextPage);
    window.scrollTo({ top: 260, behavior: "smooth" });
  };

  return (
    <>
      <section className="relative overflow-hidden border-b border-line/70 bg-[#f2eadf] pb-12 pt-10 sm:pb-16 sm:pt-14">
        <div className="pointer-events-none absolute -left-24 top-0 size-72 rounded-full bg-rose/70 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -right-20 bottom-0 size-72 rounded-full bg-[#f3dfc0]/70 blur-3xl" aria-hidden />
        <div className="container-page relative">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">
                <span className="size-1.5 rounded-full bg-crimson" aria-hidden />
                Open donation requests
              </p>
              <h1 className="section-title mt-4 text-balance">
                Someone near you is waiting for a match.
              </h1>
              <p className="section-copy mt-4 max-w-xl">
                Every request below is open and verified.{" "}
                {user
                  ? "Open any request to see the hospital address and full story, then pledge to donate if your blood group fits."
                  : "Sign in to see the hospital address and full story, then pledge to donate if your blood group fits."}{" "}
                Sharing details privately keeps patients safe.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {user?.role !== "volunteer" ? (
                <Link href={user ? "/dashboard/create-donation-request" : "/register?next=/dashboard/create-donation-request"} className="btn btn-md btn-primary">
                  <Droplets className="size-4" aria-hidden />
                  {user ? "Post a request" : "Register to post"}
                </Link>
              ) : null}
              <Link href="/search" className="btn btn-md btn-outline">
                <HeartHandshake className="size-4" aria-hidden />
                Find donors
              </Link>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-muted">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="size-4 text-sage" aria-hidden />
              Only pending requests are shown publicly
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-gold" aria-hidden />
              {meta ? `${meta.total} open ${meta.total === 1 ? "request" : "requests"} right now` : "Checking open requests…"}
            </span>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="container-page">
          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="rounded-[1.75rem] border border-line/80 bg-cream p-6 shadow-card">
                  <div className="flex gap-3.5">
                    <Skeleton className="size-12 rounded-[38%_38%_48%_48%/28%_28%_62%_62%]" />
                    <div className="flex-1 space-y-2.5">
                      <Skeleton className="h-3 w-1/3" />
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                  <Skeleton className="mt-5 h-24 w-full rounded-2xl" />
                  <div className="mt-5 flex justify-between">
                    <Skeleton className="h-8 w-2/5" />
                    <Skeleton className="h-9 w-28 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <EmptyState
              icon={AlertCircle}
              title="We lost the signal for a moment"
              description={error}
              action={
                <button type="button" onClick={() => void loadRequests(page)} className="btn btn-md btn-primary">
                  <RefreshCw className="size-4" aria-hidden />
                  Try again
                </button>
              }
            />
          ) : requests.length === 0 ? (
            <EmptyState
              icon={HeartHandshake}
              title="No open requests right now"
              description="That's good news for the community. Join as a donor so you're ready to respond the moment someone nearby needs your blood group."
              action={
                <Link href={user ? "/dashboard" : "/register"} className="btn btn-md btn-primary">
                  {user ? "Back to dashboard" : "Become a donor"}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {requests.map((request, index) => (
                  <div key={request._id} className="animate-fade-up">
                    <PublicRequestCard request={request} index={index} />
                  </div>
                ))}
              </div>
              {meta ? (
                <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={goToPage} className="mt-10" />
              ) : null}
            </>
          )}

          <div className="mt-14 flex flex-col items-center justify-between gap-5 rounded-[2rem] bg-oxblood px-6 py-7 text-cream shadow-lift sm:flex-row sm:px-9">
            <div className="relative max-w-xl">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-coral">Need blood for someone?</p>
              <h2 className="mt-2 font-display text-2xl leading-tight text-cream sm:text-[1.8rem]">
                Post a request and let nearby donors come to you.
              </h2>
              <p className="mt-2 text-sm leading-6 text-rose/70">
                It takes about two minutes. Your request goes live instantly and is visible to compatible donors across the country.
              </p>
            </div>
            <Link
              href={user ? "/dashboard/create-donation-request" : "/register?next=/dashboard/create-donation-request"}
              className="btn btn-lg btn-light shrink-0"
            >
              Create a request
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
