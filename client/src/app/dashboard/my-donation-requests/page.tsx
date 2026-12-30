"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ClipboardList, PlusCircle, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { RequestsTable } from "@/components/dashboard/requests-table";
import { AccessDenied } from "@/components/dashboard/shared";
import { useToast } from "@/components/toast-provider";
import {
  ConfirmDialog,
  EmptyState,
  FilterTabs,
  PageIntro,
  Pagination,
} from "@/components/ui";
import { api, buildQuery } from "@/lib/api";
import { STATUS_FILTERS, STATUS_META } from "@/lib/constants";
import { extractErrorMessage } from "@/lib/utils";
import type { DonationRequest, DonationStatus, PaginationMeta } from "@/types";

const PAGE_LIMIT = 6;

interface StatusTarget {
  request: DonationRequest;
  status: "done" | "canceled";
}

export default function MyDonationRequestsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();

  const [statusFilter, setStatusFilter] = useState<DonationStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DonationRequest | null>(null);
  const [statusTarget, setStatusTarget] = useState<StatusTarget | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const allowed = user?.role === "donor" || user?.role === "admin";

  const loadRequests = useCallback(async () => {
    if (!allowed) return;
    setLoading(true);
    setError("");
    try {
      const data = await api.get<{ requests: DonationRequest[]; meta: PaginationMeta }>(
        `/donation-requests/my${buildQuery({
          page,
          limit: PAGE_LIMIT,
          status: statusFilter === "all" ? undefined : statusFilter,
        })}`,
      );
      setRequests(data.requests);
      setMeta(data.meta);
    } catch (err) {
      setError(extractErrorMessage(err, "We couldn't load your donation requests."));
      setRequests([]);
      setMeta(null);
    } finally {
      setLoading(false);
    }
  }, [allowed, page, statusFilter]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  if (!user) return null;

  if (!allowed) {
    return (
      <AccessDenied
        title="My requests is for donors and admins"
        description="Volunteer accounts review every request from the All blood donation requests page. If you're here to post a request, ask an admin to switch your role to donor."
      />
    );
  }

  const blocked = user.status === "blocked";

  const changeFilter = (value: DonationStatus | "all") => {
    setStatusFilter(value);
    setPage(1);
  };

  const confirmStatusChange = async () => {
    if (!statusTarget) return;
    setSubmitting(true);
    setBusyId(statusTarget.request._id);
    try {
      await api.patch<{ request: DonationRequest }>(`/donation-requests/${statusTarget.request._id}`, {
        donationStatus: statusTarget.status,
      });
      toast(
        statusTarget.status === "done"
          ? "Marked as done — thank you for seeing it through."
          : "Request canceled. It's no longer open for donors.",
        "success",
      );
      setStatusTarget(null);
      await loadRequests();
    } catch (err) {
      toast(extractErrorMessage(err, "We couldn't update the status. Please try again."), "error");
    } finally {
      setSubmitting(false);
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    setBusyId(deleteTarget._id);
    try {
      await api.delete(`/donation-requests/${deleteTarget._id}`);
      toast("Donation request deleted.", "success");
      setDeleteTarget(null);
      if (requests.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await loadRequests();
      }
    } catch (err) {
      toast(extractErrorMessage(err, "We couldn't delete that request. Please try again."), "error");
    } finally {
      setSubmitting(false);
      setBusyId(null);
    }
  };

  const filterLabel =
    statusFilter === "all" ? "requests" : `${STATUS_META[statusFilter].label.toLowerCase()} requests`;

  return (
    <>
      <PageIntro
        eyebrow="My donation requests"
        title="Requests you've posted."
        description="Filter by status, keep details current, and confirm the outcome once a donation is complete. Only Pending requests appear on the public feed."
        action={
          <>
            <button type="button" onClick={() => void loadRequests()} className="btn btn-md btn-outline" disabled={loading}>
              <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} aria-hidden />
              Refresh
            </button>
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

      <div className="mt-7 flex flex-col justify-between gap-4 rounded-2xl border border-line/80 bg-cream px-4 py-3.5 shadow-card sm:flex-row sm:items-center sm:px-5">
        <FilterTabs options={STATUS_FILTERS} value={statusFilter} onChange={changeFilter} />
        <p className="text-xs font-semibold text-muted">
          {meta ? (
            <>
              <span className="font-extrabold text-oxblood">{meta.total}</span> {filterLabel} in total
              {meta.total > 0 ? ` · page ${meta.page} of ${meta.totalPages}` : ""}
            </>
          ) : (
            "Loading your requests…"
          )}
        </p>
      </div>

      {error ? (
        <div className="mt-6">
          <EmptyState
            icon={AlertCircle}
            title="Your requests didn't load"
            description={error}
            action={
              <button type="button" onClick={() => void loadRequests()} className="btn btn-md btn-primary">
                <RefreshCw className="size-4" aria-hidden />
                Try again
              </button>
            }
          />
        </div>
      ) : loading ? (
        <div className="mt-6">
          <RequestsTable
            requests={[]}
            role={user.role}
            loading
            readOnly={blocked}
            onStatusChange={() => undefined}
          />
        </div>
      ) : requests.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={ClipboardList}
            title={statusFilter === "all" ? "You haven't posted any requests yet" : `No ${filterLabel} found`}
            description={
              statusFilter === "all"
                ? "When someone you know needs blood, post a clear request with the hospital, date and time. Compatible donors nearby will see it right away."
                : "Try another status filter to see your other requests, or post a new request when someone needs blood."
            }
            action={
              statusFilter !== "all" ? (
                <button type="button" onClick={() => changeFilter("all")} className="btn btn-md btn-outline">
                  Show all statuses
                </button>
              ) : blocked ? undefined : (
                <Link href="/dashboard/create-donation-request" className="btn btn-md btn-primary">
                  <PlusCircle className="size-4" aria-hidden />
                  Create your first request
                </Link>
              )
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-6">
            <RequestsTable
              requests={requests}
              role={user.role}
              busyId={busyId}
              readOnly={blocked}
              onEdit={(request) => router.push(`/dashboard/edit-donation-request/${request._id}`)}
              onDelete={(request) => setDeleteTarget(request)}
              onStatusChange={(request, status) => {
                if (status === "done" || status === "canceled") {
                  setStatusTarget({ request, status });
                }
              }}
            />
          </div>
          {meta ? (
            <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} className="mt-6" />
          ) : null}
        </>
      )}

      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-line bg-cream/70 px-4 py-3.5 text-xs leading-6 text-muted">
        <ClipboardList className="mt-0.5 size-4 shrink-0 text-crimson" aria-hidden />
        <p>
          <span className="font-extrabold text-oxblood">How status moves:</span> Pending until a donor pledges,
          then In progress. Once in progress, you (or an admin) can mark it Done or Canceled — terminal states
          can&apos;t be changed back.
        </p>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this donation request?"
        description={
          deleteTarget
            ? `"${deleteTarget.recipientName}" in ${deleteTarget.recipientUpazila} will be removed permanently. Donors will no longer be able to see or pledge to it.`
            : ""
        }
        confirmLabel="Yes, delete request"
        cancelLabel="Keep request"
        tone="danger"
        loading={submitting}
        onClose={() => {
          if (!submitting) setDeleteTarget(null);
        }}
        onConfirm={() => void confirmDelete()}
      />

      <ConfirmDialog
        open={Boolean(statusTarget)}
        title={statusTarget?.status === "done" ? "Mark this request as done?" : "Cancel this request?"}
        description={
          statusTarget?.status === "done"
            ? `Confirm the donation for ${statusTarget.request.recipientName} actually happened. The request will be recorded as completed and can't be reopened.`
            : `Donors will no longer be able to pledge to ${statusTarget?.request.recipientName ?? "this request"}. Canceling is permanent — you'd need to create a new request later.`
        }
        confirmLabel={statusTarget?.status === "done" ? "Yes, mark as done" : "Yes, cancel request"}
        cancelLabel="Go back"
        tone={statusTarget?.status === "done" ? "success" : "danger"}
        loading={submitting}
        onClose={() => {
          if (!submitting) setStatusTarget(null);
        }}
        onConfirm={() => void confirmStatusChange()}
      />
    </>
  );
}
