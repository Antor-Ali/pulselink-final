"use client";

import {
  AlertCircle,
  Ban,
  ChevronDown,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth-provider";
import { AccessDenied } from "@/components/dashboard/shared";
import { useToast } from "@/components/toast-provider";
import {
  AccountStatusBadge,
  Avatar,
  BloodBadge,
  ConfirmDialog,
  EmptyState,
  PageIntro,
  Pagination,
  RoleBadge,
  Skeleton,
} from "@/components/ui";
import { api, buildQuery } from "@/lib/api";
import { ROLE_LABEL } from "@/lib/constants";
import { formatDonationDate } from "@/lib/format";
import { cn, extractErrorMessage } from "@/lib/utils";
import type { PaginationMeta, User, UserRole, UserStatus } from "@/types";

const PAGE_LIMIT = 8;

interface RoleTarget {
  user: User;
  role: UserRole;
}

interface StatusTarget {
  user: User;
  status: UserStatus;
}

export default function AllUsersPage() {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const allowed = currentUser?.role === "admin";

  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");
  const [statusFilter, setStatusFilter] = useState<UserStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [users, setUsers] = useState<User[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [roleTarget, setRoleTarget] = useState<RoleTarget | null>(null);
  const [statusTarget, setStatusTarget] = useState<StatusTarget | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadUsers = useCallback(async () => {
    if (!allowed) return;
    setLoading(true);
    setError("");
    try {
      const data = await api.get<{ users: User[]; meta: PaginationMeta }>(
        `/users${buildQuery({
          page,
          limit: PAGE_LIMIT,
          role: roleFilter === "all" ? undefined : roleFilter,
          status: statusFilter === "all" ? undefined : statusFilter,
          search: appliedSearch || undefined,
        })}`,
      );
      setUsers(data.users);
      setMeta(data.meta);
    } catch (err) {
      setError(extractErrorMessage(err, "We couldn't load the member list."));
      setUsers([]);
      setMeta(null);
    } finally {
      setLoading(false);
    }
  }, [allowed, page, roleFilter, statusFilter, appliedSearch]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  if (!currentUser) return null;

  if (!allowed) {
    return (
      <AccessDenied
        title="User management is for admins only"
        description="Only PulseLink admins can view the full member list, block or unblock accounts, or promote members to volunteer and admin roles."
      />
    );
  }

  const hasFilters = Boolean(appliedSearch || roleFilter !== "all" || statusFilter !== "all");

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
  };

  const changeRoleFilter = (value: UserRole | "all") => {
    setRoleFilter(value);
    setPage(1);
  };

  const changeStatusFilter = (value: UserStatus | "all") => {
    setStatusFilter(value);
    setPage(1);
  };

  const clearFilters = () => {
    setSearchInput("");
    setAppliedSearch("");
    setRoleFilter("all");
    setStatusFilter("all");
    setPage(1);
  };

  const confirmRoleChange = async () => {
    if (!roleTarget) return;
    setSubmitting(true);
    setBusyId(roleTarget.user._id);
    const { user: target, role } = roleTarget;
    try {
      await api.patch<{ user: User }>(`/users/${target._id}/role`, { role });
      toast(`${target.name} is now ${role === "admin" ? "an admin" : role === "volunteer" ? "a volunteer" : "a donor"}.`, "success");
      setRoleTarget(null);
      await loadUsers();
    } catch (err) {
      toast(extractErrorMessage(err, "We couldn't update that role. Please try again."), "error");
    } finally {
      setSubmitting(false);
      setBusyId(null);
    }
  };

  const confirmStatusChange = async () => {
    if (!statusTarget) return;
    setSubmitting(true);
    setBusyId(statusTarget.user._id);
    const { user: target, status } = statusTarget;
    try {
      await api.patch<{ user: User }>(`/users/${target._id}/status`, { status });
      toast(
        status === "blocked"
          ? `${target.name} has been blocked and removed from donor search.`
          : `${target.name} is active again.`,
        "success",
      );
      setStatusTarget(null);
      await loadUsers();
    } catch (err) {
      toast(extractErrorMessage(err, "We couldn't update that account. Please try again."), "error");
    } finally {
      setSubmitting(false);
      setBusyId(null);
    }
  };

  const renderRoleSelect = (member: User, compact?: boolean) => {
    const isSelf = member._id === currentUser._id;
    return (
      <div className={cn("relative inline-flex", compact && "w-full")}>
        <select
          aria-label={`Role for ${member.name}`}
          value={member.role}
          disabled={isSelf || busyId === member._id}
          title={isSelf ? "You can't change your own role" : "Change this member's role"}
          onChange={(event) => {
            const nextRole = event.target.value as UserRole;
            if (nextRole !== member.role) setRoleTarget({ user: member, role: nextRole });
          }}
          className={cn(
            "h-9 cursor-pointer appearance-none rounded-full border border-line bg-white py-1 pl-3.5 pr-8 text-[11px] font-extrabold text-oxblood transition hover:border-oxblood/30 focus:outline-none focus:ring-4 focus:ring-crimson/10 disabled:cursor-not-allowed disabled:border-line/70 disabled:bg-paper disabled:text-muted",
            compact && "w-full",
          )}
        >
          <option value="donor">Donor</option>
          <option value="volunteer">Volunteer</option>
          <option value="admin">Admin</option>
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-muted" aria-hidden />
      </div>
    );
  };

  const renderStatusButton = (member: User, compact?: boolean) => {
    const isSelf = member._id === currentUser._id;
    const nextStatus: UserStatus = member.status === "active" ? "blocked" : "active";
    return (
      <button
        type="button"
        disabled={isSelf || busyId === member._id}
        title={isSelf ? "You can't block your own account" : nextStatus === "blocked" ? "Block this member" : "Unblock this member"}
        onClick={() => setStatusTarget({ user: member, status: nextStatus })}
        className={cn(
          "btn btn-sm",
          member.status === "active" ? "btn-danger-soft" : "btn-success-soft",
          compact && "flex-1",
        )}
      >
        {member.status === "active" ? <Ban className="size-3.5" aria-hidden /> : <UserCheck className="size-3.5" aria-hidden />}
        {busyId === member._id ? "Working…" : member.status === "active" ? "Block" : "Unblock"}
      </button>
    );
  };

  return (
    <>
      <PageIntro
        eyebrow="Admin · user management"
        title="The people behind PulseLink."
        description="Search members, promote trusted donors to volunteers or admins, and block accounts that break the community's trust. You can't block or change the role of your own admin account."
        action={
          <button type="button" onClick={() => void loadUsers()} disabled={loading} className="btn btn-md btn-outline">
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} aria-hidden />
            Refresh list
          </button>
        }
      />

      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-line/80 bg-cream px-4 py-3.5 text-xs leading-6 text-muted shadow-card">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-sage" aria-hidden />
        <p>
          <span className="font-extrabold text-oxblood">Role guide:</span> Donors post and manage their own requests
          and can pledge to donate. Volunteers see every request and update donation statuses only. Admins manage
          every request, every member and homepage announcements. Blocked accounts can sign in but can&apos;t create
          requests, edit them or donate — and they disappear from public donor search.
        </p>
      </div>

      <form
        onSubmit={submitSearch}
        className="mt-6 rounded-[1.75rem] border border-line/80 bg-cream p-4 shadow-card sm:p-5"
        aria-label="Filter users"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_170px_170px_auto] md:items-end">
          <div>
            <label htmlFor="user-search" className="field-label">
              Search by name or email
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted/70" aria-hidden />
              <input
                id="user-search"
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="e.g. Sadia or sadia@pulselink.demo"
                className="input h-11 pl-11"
              />
            </div>
          </div>

          <div>
            <label htmlFor="user-role-filter" className="field-label">
              Role
            </label>
            <div className="relative">
              <select
                id="user-role-filter"
                value={roleFilter}
                onChange={(event) => changeRoleFilter(event.target.value as UserRole | "all")}
                className="input h-11 appearance-none pr-9"
              >
                <option value="all">All roles</option>
                <option value="donor">Donors</option>
                <option value="volunteer">Volunteers</option>
                <option value="admin">Admins</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            </div>
          </div>

          <div>
            <label htmlFor="user-status-filter" className="field-label">
              Account status
            </label>
            <div className="relative">
              <select
                id="user-status-filter"
                value={statusFilter}
                onChange={(event) => changeStatusFilter(event.target.value as UserStatus | "all")}
                className="input h-11 appearance-none pr-9"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="blocked">Blocked</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button type="submit" className="btn btn-md btn-primary flex-1 md:flex-none">
              <Search className="size-4" aria-hidden />
              Search
            </button>
            {hasFilters || searchInput ? (
              <button
                type="button"
                onClick={clearFilters}
                className="btn btn-md btn-ghost"
                aria-label="Clear all user filters"
                title="Clear filters"
              >
                <RotateCcw className="size-4" aria-hidden />
                <span className="md:hidden">Clear</span>
              </button>
            ) : null}
          </div>
        </div>
      </form>

      <div className="mt-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <p className="text-sm font-bold text-oxblood">
          {loading ? (
            "Loading members…"
          ) : (
            <>
              {meta?.total ?? 0} {meta?.total === 1 ? "member" : "members"} found
            </>
          )}
        </p>
        {meta && meta.total > 0 ? (
          <p className="text-xs font-semibold text-muted">
            Page {meta.page} of {meta.totalPages}
            {appliedSearch ? ` · matching “${appliedSearch}”` : ""}
          </p>
        ) : null}
      </div>

      <div className="mt-4">
        {loading ? (
          <div className="card-surface overflow-hidden">
            <div className="hidden xl:block">
              <div className="h-11 border-b border-line bg-paper/70" />
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="flex items-center gap-4 border-b border-line/60 px-5 py-4 last:border-b-0">
                  <Skeleton className="size-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-1/3" />
                    <Skeleton className="h-3 w-1/4" />
                  </div>
                  <Skeleton className="h-6 w-16 rounded-full" />
                  <Skeleton className="h-6 w-20 rounded-full" />
                  <Skeleton className="h-9 w-24 rounded-full" />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 xl:hidden">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="rounded-2xl border border-line/70 p-4">
                  <div className="flex items-center gap-3">
                    <Skeleton className="size-11 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-3 w-2/3" />
                    </div>
                  </div>
                  <Skeleton className="mt-4 h-9 w-full rounded-full" />
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <EmptyState
            icon={AlertCircle}
            title="Members didn't load"
            description={error}
            action={
              <button type="button" onClick={() => void loadUsers()} className="btn btn-md btn-primary">
                <RefreshCw className="size-4" aria-hidden />
                Try again
              </button>
            }
          />
        ) : users.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No members match those filters"
            description="Try a different search term, role or account status. Clear the filters to see every member again."
            action={
              <button type="button" onClick={clearFilters} className="btn btn-md btn-outline">
                <RotateCcw className="size-4" aria-hidden />
                Clear filters
              </button>
            }
          />
        ) : (
          <div className="card-surface overflow-hidden">
            <div className="hidden overflow-x-auto xl:block">
              <table className="w-full min-w-[980px] border-collapse text-left align-middle">
                <thead>
                  <tr className="border-b border-line bg-paper/70 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
                    <th scope="col" className="px-5 py-3.5">Member</th>
                    <th scope="col" className="px-5 py-3.5">Blood &amp; area</th>
                    <th scope="col" className="px-5 py-3.5">Role</th>
                    <th scope="col" className="px-5 py-3.5">Account status</th>
                    <th scope="col" className="px-5 py-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((member) => {
                    const isSelf = member._id === currentUser._id;
                    const busy = busyId === member._id;
                    return (
                      <tr key={member._id} className="border-b border-line/60 last:border-b-0 hover:bg-paper/50">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3.5">
                            <Avatar src={member.avatar} name={member.name} className="size-10 ring-2 ring-rose" />
                            <div className="min-w-0">
                              <p className="flex items-center gap-2 truncate text-sm font-extrabold text-oxblood">
                                {member.name}
                                {isSelf ? (
                                  <span className="rounded-full bg-oxblood px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-cream">
                                    You
                                  </span>
                                ) : null}
                              </p>
                              <p className="mt-0.5 truncate text-[11px] font-semibold text-muted">{member.email}</p>
                              <p className="mt-0.5 text-[10px] font-semibold text-muted/75">
                                Joined {formatDonationDate(member.createdAt)}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2.5">
                            <BloodBadge group={member.bloodGroup} size="sm" className="size-8 text-[11px]" />
                            <div>
                              <p className="text-[13px] font-extrabold text-oxblood">{member.bloodGroup}</p>
                              <p className="mt-0.5 text-[11px] font-semibold text-muted">
                                {member.upazila}, {member.district}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-col items-start gap-2">
                            <RoleBadge role={member.role} />
                            {renderRoleSelect(member)}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <AccountStatusBadge status={member.status} />
                          {isSelf ? (
                            <p className="mt-1.5 text-[10px] font-semibold text-muted">Manage from another admin</p>
                          ) : null}
                        </td>
                        <td className="px-5 py-4">{renderStatusButton(member)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-2 xl:hidden">
              {users.map((member) => {
                const isSelf = member._id === currentUser._id;
                return (
                  <article key={member._id} className="rounded-[1.5rem] border border-line/80 bg-cream p-5 shadow-card">
                    <div className="flex items-start gap-3.5">
                      <Avatar src={member.avatar} name={member.name} className="size-12 ring-2 ring-rose" />
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-center gap-2 text-sm font-extrabold text-oxblood">
                          <span className="truncate">{member.name}</span>
                          {isSelf ? (
                            <span className="rounded-full bg-oxblood px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-cream">
                              You
                            </span>
                          ) : null}
                        </p>
                        <p className="mt-0.5 break-all text-[11px] font-semibold text-muted">{member.email}</p>
                        <p className="mt-1 text-[10px] font-semibold text-muted/75">
                          Joined {formatDonationDate(member.createdAt)}
                        </p>
                      </div>
                      <BloodBadge group={member.bloodGroup} size="sm" />
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-line/70 bg-paper/70 px-3.5 py-3">
                      <RoleBadge role={member.role} />
                      <AccountStatusBadge status={member.status} />
                      <span className="ml-auto text-[11px] font-semibold text-muted">
                        {member.upazila}, {member.district}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      {renderRoleSelect(member, true)}
                      {renderStatusButton(member, true)}
                    </div>
                    {isSelf ? (
                      <p className="mt-2.5 text-[10px] font-semibold text-muted">
                        Your own admin account is protected — ask another admin to change your role or status.
                      </p>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {meta ? (
        <Pagination
          page={meta.page}
          totalPages={meta.totalPages}
          onPageChange={(next) => {
            setPage(next);
            window.scrollTo({ top: 220, behavior: "smooth" });
          }}
          className="mt-6"
        />
      ) : null}

      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-xs leading-6 text-amber-800">
        <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
        <p>
          <span className="font-extrabold">Promoting with care:</span> admins and volunteers can see private request
          details and member information. Only promote people you know and trust, and unblock an account only after
          resolving why it was blocked.
        </p>
      </div>

      <ConfirmDialog
        open={Boolean(roleTarget)}
        title={
          roleTarget
            ? roleTarget.role === "admin"
              ? `Make ${roleTarget.user.name} an admin?`
              : roleTarget.role === "volunteer"
                ? `Make ${roleTarget.user.name} a volunteer?`
                : `Change ${roleTarget.user.name} to a donor?`
            : ""
        }
        description={
          roleTarget
            ? roleTarget.role === "admin"
              ? "Admins can manage every request and every member, and publish homepage announcements. Only promote someone you fully trust with the whole network."
              : roleTarget.role === "volunteer"
                ? "Volunteers can view every donation request and update donation statuses. They can't edit request details, delete requests, post new ones or manage users."
                : "Donors can post and manage their own requests, pledge to donate and use the community fund. They lose any volunteer or admin access immediately."
            : ""
        }
        confirmLabel={roleTarget ? `Set role to ${ROLE_LABEL[roleTarget.role]}` : "Update role"}
        cancelLabel="Keep current role"
        tone="primary"
        loading={submitting}
        onClose={() => {
          if (!submitting) setRoleTarget(null);
        }}
        onConfirm={() => void confirmRoleChange()}
      />

      <ConfirmDialog
        open={Boolean(statusTarget)}
        title={
          statusTarget
            ? statusTarget.status === "blocked"
              ? `Block ${statusTarget.user.name}?`
              : `Unblock ${statusTarget.user.name}?`
            : ""
        }
        description={
          statusTarget
            ? statusTarget.status === "blocked"
              ? "Blocked members can still sign in and browse, but they can't create or edit requests, pledge to donate, or appear in public donor search. You can unblock them at any time."
              : "They'll be active again: able to create and manage requests, pledge to donate, and show up in donor search again if they're a donor."
            : ""
        }
        confirmLabel={
          statusTarget ? (statusTarget.status === "blocked" ? "Yes, block account" : "Yes, unblock account") : "Confirm"
        }
        cancelLabel="Cancel"
        tone={statusTarget?.status === "blocked" ? "danger" : "success"}
        loading={submitting}
        onClose={() => {
          if (!submitting) setStatusTarget(null);
        }}
        onConfirm={() => void confirmStatusChange()}
      />
    </>
  );
}
