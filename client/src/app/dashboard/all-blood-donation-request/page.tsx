"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ListChecks, PlusCircle, RefreshCw, ShieldCheck } from "lucide-react";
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
  status: DonationStatus;
}

export default function AllBloodDonationRequestsPage() {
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

  const allowed = user?.role === "admin" || user?.role === "volunteer";

  const loadRequests = useCallback(async () => {
    if (!allowed) return;
    setLoading(true);
    setError("");
    try {
      const data = await api.get<{ requests: DonationRequest[]; meta: PaginationMeta }>(
        `/donation-requests${buildQuery({
          page,
          limit: PAGE_LIMIT,
          status: statusFilter === "all" ? undefined : statusFilter,
        })}`,
      );
      setRequests(data.requests);
      setMeta(data.meta);
    } catch (err) {
      setError(extractErrorMessage(err, "We couldn't load the donation requests."));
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
        title="This overview is for admins and volunteers"
        description="As a donor you can follow the requests you've posted from My donation requests, or browse the public feed of open requests. Ask an admin if you'd like to help review requests as a volunteer."
      />
    );
  }

  const isAdmin = user.role === "admin";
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
        `Status updated to ${STATUS_META[statusTarget.status].label} for ${statusTarget.request.recipientName}.`,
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

  const statusLabel = statusFilter === "all" ? "requests" : `${STATUS_META[statusFilter].label.toLowerCase()} requests`;

  return (
    <>
      <PageIntro
        eyebrow={isAdmin ? "Admin · all requests" : "Volunteer · request desk"}
        title={isAdmin ? "Every request, one clear view." : "Review and update every request."}
        description={
          isAdmin
            ? "Filter requests by status, edit details, remove spam and keep the pipeline accurate. Volunteers can update statuses too, while admins can manage every field."
            : "See every blood request across PulseLink and keep its donation status current. Editing request details, deleting requests and posting new ones stay with donors and admins."
        }
        action={
          <>
            <button type="button" onClick={() => void loadRequests()} className="btn btn-md btn-outline" disabled={loading}>
              <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} aria-hidden />
              Refresh
            </button>
            {isAdmin ? (
              blocked ? (
                <span className="btn btn-md btn-primary cursor-not-allowed opacity-50" aria-disabled="true">
                  <PlusCircle className="size-4" aria-hidden />
                  Create request
                </span>
              ) : (
                <Link href="/dashboard/create-donation-request" className="btn btn-md btn-primary">
                  <PlusCircle className="size-4" aria-hidden />
                  Create request
                </Link>
              )
            ) : null}
          </>
        }
      />

      <div className="mt-7 flex flex-col justify-between gap-4 rounded-2xl border border-line/80 bg-cream px-4 py-3.5 shadow-card sm:flex-row sm:items-center sm:px-5">
        <FilterTabs options={STATUS_FILTERS} value={statusFilter} onChange={changeFilter} />
        <p className="text-xs font-semibold text-muted">
          {meta ? (
            <>
              <span className="font-extrabold text-oxblood">{meta.total}</span> {statusLabel} in total
              {meta.total > 0 ? ` · page ${meta.page} of ${meta.totalPages}` : ""}
            </>
          ) : (
            "Loading requests…"
          )}
        </p>
      </div>

      {error ? (
        <div className="mt-6">
          <EmptyState
            icon={AlertCircle}
            title="Requests didn't load"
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
            showRequester
            readOnly={blocked}
            onStatusChange={() => undefined}
          />
        </div>
      ) : requests.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={ListChecks}
            title={statusFilter === "all" ? "No donation requests have been posted yet" : `No ${statusLabel} right now`}
            description={
              statusFilter === "all"
                ? "When a donor or admin posts a request it will appear here immediately with full requester details."
                : "Try another status filter, or check back after the next request comes in."
            }
            action={
              statusFilter !== "all" ? (
                <button type="button" onClick={() => changeFilter("all")} className="btn btn-md btn-outline">
                  Show all statuses
                </button>
              ) : isAdmin && !blocked ? (
                <Link href="/dashboard/create-donation-request" className="btn btn-md btn-primary">
                  <PlusCircle className="size-4" aria-hidden />
                  Create a request
                </Link>
              ) : undefined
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
              showRequester
              readOnly={blocked}
              onEdit={isAdmin ? (request) => router.push(`/dashboard/edit-donation-request/${request._id}`) : undefined}
              onDelete={isAdmin ? (request) => setDeleteTarget(request) : undefined}
              onStatusChange={(request, status) => setStatusTarget({ request, status })}
            />
          </div>
          {meta ? (
            <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} className="mt-6" />
          ) : null}
        </>
      )}

      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-line bg-cream/70 px-4 py-3.5 text-xs leading-6 text-muted">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-sage" aria-hidden />
        <p>
          <span className="font-extrabold text-oxblood">Permissions reminder:</span>{" "}
          {isAdmin
            ? "Admins can edit any request field, delete requests and create new ones. Owner/admin status moves follow the workflow: In progress → Done or Canceled. To change any other status, promote a volunteer or ask one to update it."
            : "Volunteers can view all requests and update their donation status. Editing request details, deleting requests and creating new requests are not available for volunteer accounts."}
        </p>
      </div>

      <ConfirmDialog
        open={Boolean(statusTarget)}
        title="Update donation status?"
        description={
          statusTarget
            ? `Move ${statusTarget.request.recipientName}'s request from "${STATUS_META[statusTarget.request.donationStatus].label}" to "${STATUS_META[statusTarget.status].label}". Everyone following this request sees the change immediately.`
            : ""
        }
        confirmLabel="Update status"
        cancelLabel="Leave as is"
        tone={
          statusTarget?.status === "done"
            ? "success"
            : statusTarget?.status === "canceled"
              ? "danger"
              : "primary"
        }
        loading={submitting}
        onClose={() => {
          if (!submitting) setStatusTarget(null);
        }}
        onConfirm={() => void confirmStatusChange()}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this donation request?"
        description={
          deleteTarget
            ? `"${deleteTarget.recipientName}" posted by ${deleteTarget.requesterName} will be removed permanently, including its pledge information. This can't be undone.`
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
    </>
  );
}
