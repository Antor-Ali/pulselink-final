"use client";

import Link from "next/link";
import {
  CalendarDays,
  ChevronDown,
  Clock3,
  Eye,
  Hospital,
  MapPin,
  Pencil,
  Trash2,
  UserRound,
} from "lucide-react";
import { BloodBadge, Skeleton, Spinner, StatusBadge } from "@/components/ui";
import { STATUS_META } from "@/lib/constants";
import { formatDonationDate, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { DonationRequest, DonationStatus, UserRole } from "@/types";

interface RequestsTableProps {
  requests: DonationRequest[];
  role: UserRole;
  loading?: boolean;
  busyId?: string | null;
  showRequester?: boolean;
  readOnly?: boolean;
  onEdit?: (request: DonationRequest) => void;
  onDelete?: (request: DonationRequest) => void;
  onStatusChange: (request: DonationRequest, status: DonationStatus) => void;
}

const STATUS_ORDER: DonationStatus[] = ["pending", "inprogress", "done", "canceled"];

function StatusSelect({
  value,
  onChange,
  options,
  label,
  disabled,
  placeholder,
  tone = "default",
}: {
  value?: DonationStatus;
  onChange: (status: DonationStatus) => void;
  options: DonationStatus[];
  label: string;
  disabled?: boolean;
  placeholder?: string;
  tone?: "default" | "primary";
}) {
  const isPlaceholder = value === undefined;
  return (
    <div className="relative inline-flex min-w-0">
      <select
        aria-label={label}
        value={value ?? ""}
        disabled={disabled}
        onChange={(event) => {
          const next = event.target.value as DonationStatus | "";
          if (next) onChange(next);
        }}
        className={cn(
          "h-8 max-w-[170px] cursor-pointer appearance-none truncate rounded-full border py-1 pl-3 pr-7 text-[11px] font-extrabold transition focus:outline-none focus:ring-4 focus:ring-crimson/10 disabled:cursor-not-allowed disabled:opacity-50",
          tone === "primary"
            ? "border-sky-200 bg-sky-50 text-sky-800 hover:border-sky-300"
            : "border-line bg-white text-ink/70 hover:border-oxblood/30 hover:text-oxblood",
          isPlaceholder && "text-muted",
        )}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((status) => (
          <option key={status} value={status}>
            {value !== undefined && status === value ? `Status: ${STATUS_META[status].label}` : STATUS_META[status].label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted" aria-hidden />
    </div>
  );
}

function StatusAction({
  request,
  role,
  busy,
  onStatusChange,
}: {
  request: DonationRequest;
  role: UserRole;
  busy: boolean;
  onStatusChange: (request: DonationRequest, status: DonationStatus) => void;
}) {
  if (role === "volunteer") {
    return (
      <StatusSelect
        value={request.donationStatus}
        options={STATUS_ORDER}
        label={`Update status for ${request.recipientName}`}
        disabled={busy}
        onChange={(status) => {
          if (status !== request.donationStatus) onStatusChange(request, status);
        }}
      />
    );
  }

  if (request.donationStatus === "inprogress") {
    return (
      <StatusSelect
        value={undefined}
        placeholder="Update status…"
        options={["done", "canceled"]}
        label={`Update status for ${request.recipientName}`}
        disabled={busy}
        tone="primary"
        onChange={(status) => onStatusChange(request, status)}
      />
    );
  }

  return null;
}

function RowActions({
  request,
  role,
  busy,
  readOnly,
  onEdit,
  onDelete,
  onStatusChange,
  compact,
}: {
  request: DonationRequest;
  role: UserRole;
  busy: boolean;
  readOnly?: boolean;
  onEdit?: (request: DonationRequest) => void;
  onDelete?: (request: DonationRequest) => void;
  onStatusChange: (request: DonationRequest, status: DonationStatus) => void;
  compact?: boolean;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", compact && "w-full")}>
      {!readOnly ? <StatusAction request={request} role={role} busy={busy} onStatusChange={onStatusChange} /> : null}

      <Link
        href={`/donation-requests/${request._id}`}
        title="View full request"
        aria-label={`View details for ${request.recipientName}`}
        className="flex size-8 items-center justify-center rounded-full border border-line bg-white text-ink/60 transition hover:border-oxblood/30 hover:bg-oxblood hover:text-cream"
      >
        <Eye className="size-4" aria-hidden />
      </Link>

      {!readOnly && onEdit ? (
        <button
          type="button"
          title="Edit request"
          aria-label={`Edit request for ${request.recipientName}`}
          disabled={busy}
          onClick={() => onEdit(request)}
          className="flex size-8 items-center justify-center rounded-full border border-line bg-white text-ink/60 transition hover:border-oxblood/30 hover:bg-oxblood hover:text-cream disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Pencil className="size-4" aria-hidden />
        </button>
      ) : null}

      {!readOnly && onDelete ? (
        <button
          type="button"
          title="Delete request"
          aria-label={`Delete request for ${request.recipientName}`}
          disabled={busy}
          onClick={() => onDelete(request)}
          className="flex size-8 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {busy ? <Spinner className="size-3.5" /> : <Trash2 className="size-4" aria-hidden />}
        </button>
      ) : null}
    </div>
  );
}

function TableRow({
  request,
  role,
  busy,
  showRequester,
  readOnly,
  onEdit,
  onDelete,
  onStatusChange,
}: {
  request: DonationRequest;
  role: UserRole;
  busy: boolean;
  showRequester: boolean;
  readOnly?: boolean;
  onEdit?: (request: DonationRequest) => void;
  onDelete?: (request: DonationRequest) => void;
  onStatusChange: (request: DonationRequest, status: DonationStatus) => void;
}) {
  return (
    <tr className="group border-b border-line/60 last:border-b-0 hover:bg-paper/50">
      <td className="px-5 py-4">
        <div className="flex items-center gap-3.5">
          <BloodBadge group={request.bloodGroup} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold text-oxblood">{request.recipientName}</p>
            <p className="mt-0.5 truncate text-[11px] font-semibold text-muted">
              {showRequester ? `Posted by ${request.requesterName}` : request.bloodGroup + " needed"}
            </p>
          </div>
        </div>
      </td>
      <td className="max-w-[250px] px-5 py-4">
        <p className="flex items-center gap-1.5 truncate text-[13px] font-bold text-ink/80">
          <Hospital className="size-3.5 shrink-0 text-oxblood/45" aria-hidden />
          <span className="truncate">{request.hospitalName}</span>
        </p>
        <p className="mt-1 flex items-center gap-1.5 truncate pl-5 text-[11px] font-semibold text-muted">
          <MapPin className="size-3 shrink-0 text-crimson" aria-hidden />
          <span className="truncate">
            {request.recipientUpazila}, {request.recipientDistrict}
          </span>
        </p>
      </td>
      <td className="whitespace-nowrap px-5 py-4">
        <p className="flex items-center gap-1.5 text-[13px] font-extrabold text-oxblood">
          <CalendarDays className="size-3.5 text-crimson" aria-hidden />
          {formatDonationDate(request.donationDate)}
        </p>
        <p className="mt-1 flex items-center gap-1.5 pl-5 text-[11px] font-semibold text-muted">
          <Clock3 className="size-3 text-muted" aria-hidden />
          {formatTime(request.donationTime)}
        </p>
      </td>
      <td className="px-5 py-4">
        <StatusBadge status={request.donationStatus} />
        {request.donorName ? (
          <p className="mt-2 flex max-w-[160px] items-center gap-1.5 truncate text-[11px] font-semibold text-muted">
            <UserRound className="size-3 shrink-0 text-sage" aria-hidden />
            <span className="truncate">Donor: {request.donorName}</span>
          </p>
        ) : (
          <p className="mt-2 text-[11px] font-semibold text-muted/75">
            {request.donationStatus === "pending" ? "Awaiting a donor" : "No donor attached"}
          </p>
        )}
      </td>
      <td className="px-5 py-4">
        <RowActions
          request={request}
          role={role}
          busy={busy}
          readOnly={readOnly}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
        />
      </td>
    </tr>
  );
}

function RequestCard({
  request,
  role,
  busy,
  showRequester,
  readOnly,
  onEdit,
  onDelete,
  onStatusChange,
}: {
  request: DonationRequest;
  role: UserRole;
  busy: boolean;
  showRequester: boolean;
  readOnly?: boolean;
  onEdit?: (request: DonationRequest) => void;
  onDelete?: (request: DonationRequest) => void;
  onStatusChange: (request: DonationRequest, status: DonationStatus) => void;
}) {
  return (
    <article className="rounded-[1.5rem] border border-line/80 bg-cream p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3.5">
          <BloodBadge group={request.bloodGroup} size="sm" />
          <div className="min-w-0">
            <h3 className="truncate font-display text-[1.2rem] leading-tight text-oxblood">{request.recipientName}</h3>
            <p className="mt-0.5 truncate text-[11px] font-semibold text-muted">
              {showRequester ? `Posted by ${request.requesterName}` : `${request.bloodGroup} blood needed`}
            </p>
          </div>
        </div>
        <StatusBadge status={request.donationStatus} />
      </div>

      <div className="mt-4 grid gap-2.5 rounded-2xl border border-line/70 bg-paper/70 p-3.5 text-xs font-semibold text-ink/75">
        <p className="flex items-start gap-2">
          <Hospital className="mt-0.5 size-3.5 shrink-0 text-oxblood/50" aria-hidden />
          <span>
            {request.hospitalName}
            <span className="block text-[11px] font-medium text-muted">
              {request.recipientUpazila}, {request.recipientDistrict}
            </span>
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-3.5 text-crimson" aria-hidden />
            {formatDonationDate(request.donationDate)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="size-3.5 text-crimson" aria-hidden />
            {formatTime(request.donationTime)}
          </span>
        </div>
        {request.donorName ? (
          <p className="flex items-center gap-1.5 text-[11px] text-muted">
            <UserRound className="size-3.5 shrink-0 text-sage" aria-hidden />
            Pledged donor: <span className="font-extrabold text-oxblood">{request.donorName}</span>
          </p>
        ) : null}
      </div>

      <div className="mt-4">
        <RowActions
          request={request}
          role={role}
          busy={busy}
          readOnly={readOnly}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
          compact
        />
      </div>
    </article>
  );
}

export function RequestsTable({
  requests,
  role,
  loading = false,
  busyId = null,
  showRequester = false,
  readOnly = false,
  onEdit,
  onDelete,
  onStatusChange,
}: RequestsTableProps) {
  if (loading) {
    return (
      <div className="card-surface overflow-hidden">
        <div className="hidden xl:block">
          <div className="h-11 border-b border-line bg-paper/70" />
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center gap-4 border-b border-line/60 px-5 py-4 last:border-b-0">
              <Skeleton className="size-9 rounded-[38%_38%_48%_48%/28%_28%_62%_62%]" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-2/5" />
                <Skeleton className="h-3 w-1/4" />
              </div>
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="size-8 rounded-full" />
            </div>
          ))}
        </div>
        <div className="space-y-4 p-4 xl:hidden">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="rounded-2xl border border-line/70 p-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
              <Skeleton className="mt-4 h-20 w-full rounded-2xl" />
              <Skeleton className="mt-4 h-8 w-2/3 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (requests.length === 0) return null;

  return (
    <div className="card-surface overflow-hidden">
      <div className="hidden overflow-x-auto xl:block">
        <table className="w-full min-w-[980px] border-collapse text-left align-middle">
          <thead>
            <tr className="border-b border-line bg-paper/70 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
              <th scope="col" className="px-5 py-3.5 font-extrabold">Request</th>
              <th scope="col" className="px-5 py-3.5 font-extrabold">Hospital &amp; area</th>
              <th scope="col" className="px-5 py-3.5 font-extrabold">Schedule</th>
              <th scope="col" className="px-5 py-3.5 font-extrabold">Status</th>
              <th scope="col" className="px-5 py-3.5 font-extrabold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <TableRow
                key={request._id}
                request={request}
                role={role}
                busy={busyId === request._id}
                showRequester={showRequester}
                readOnly={readOnly}
                onEdit={onEdit}
                onDelete={onDelete}
                onStatusChange={onStatusChange}
              />
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 xl:hidden">
        {requests.map((request) => (
          <RequestCard
            key={request._id}
            request={request}
            role={role}
            busy={busyId === request._id}
            showRequester={showRequester}
            readOnly={readOnly}
            onEdit={onEdit}
            onDelete={onDelete}
            onStatusChange={onStatusChange}
          />
        ))}
      </div>
    </div>
  );
}
