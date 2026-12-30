"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Info, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { RequestForm, type RequestFormValues } from "@/components/dashboard/request-form";
import { AccessDenied, BlockedNotice } from "@/components/dashboard/shared";
import { useToast } from "@/components/toast-provider";
import { EmptyState, PageIntro, Skeleton, StatusBadge } from "@/components/ui";
import { api } from "@/lib/api";
import { extractErrorMessage } from "@/lib/utils";
import type { BloodGroup, DonationRequest } from "@/types";

export default function EditDonationRequestPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();

  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRequest = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      const data = await api.get<{ request: DonationRequest }>(`/donation-requests/${id}`);
      setRequest(data.request);
    } catch (err) {
      setError(extractErrorMessage(err, "We couldn't load this donation request."));
      setRequest(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!user) return;
    if (user.role === "volunteer" || user.status === "blocked") {
      setLoading(false);
      return;
    }
    void loadRequest();
  }, [user, loadRequest]);

  if (!user) return null;

  if (user.status === "blocked") {
    return <BlockedNotice />;
  }

  if (user.role === "volunteer") {
    return (
      <AccessDenied
        title="Volunteers can't edit request details"
        description="Volunteers can review every request and update its donation status only. Editing the patient's details, hospital or message is limited to the requester and admins."
      />
    );
  }

  if (loading) {
    return (
      <>
        <Skeleton className="h-4 w-36" />
        <div className="mt-5 space-y-3">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-11 w-2/3 max-w-xl" />
          <Skeleton className="h-4 w-full max-w-2xl" />
        </div>
        <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_330px]">
          <div className="space-y-6">
            <Skeleton className="h-72 rounded-[1.75rem]" />
            <Skeleton className="h-80 rounded-[1.75rem]" />
            <Skeleton className="h-64 rounded-[1.75rem]" />
          </div>
          <Skeleton className="h-80 rounded-[1.75rem]" />
        </div>
      </>
    );
  }

  if (error || !request) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="This request couldn't be opened"
        description={error || "It may have been deleted or the link may be incomplete."}
        action={
          <div className="flex flex-wrap justify-center gap-2.5">
            <button type="button" onClick={() => void loadRequest()} className="btn btn-md btn-primary">
              <RotateCcw className="size-4" aria-hidden />
              Try again
            </button>
            <Link href="/dashboard/my-donation-requests" className="btn btn-md btn-outline">
              Back to my requests
            </Link>
          </div>
        }
      />
    );
  }

  const isOwner = request.requester === user._id;
  const isAdmin = user.role === "admin";

  if (!isOwner && !isAdmin) {
    return (
      <AccessDenied
        title="You can only edit requests you created"
        description="This request belongs to another PulseLink member. You can still view its private details if you'd like to pledge to donate."
      />
    );
  }

  const backHref = isOwner ? "/dashboard/my-donation-requests" : "/dashboard/all-blood-donation-request";

  const initialValues: Partial<RequestFormValues> = {
    recipientName: request.recipientName,
    recipientDistrict: request.recipientDistrict,
    recipientUpazila: request.recipientUpazila,
    hospitalName: request.hospitalName,
    fullAddress: request.fullAddress,
    bloodGroup: request.bloodGroup as BloodGroup,
    donationDate: request.donationDate,
    donationTime: request.donationTime,
    requestMessage: request.requestMessage,
  };

  const handleSubmit = async (values: RequestFormValues) => {
    await api.patch<{ request: DonationRequest }>(`/donation-requests/${request._id}`, values);
    toast("Donation request updated.", "success");
    router.push(backHref);
  };

  return (
    <>
      <Link
        href={backHref}
        className="mb-5 inline-flex items-center gap-1.5 text-xs font-bold text-muted transition hover:text-oxblood"
      >
        <ArrowLeft className="size-3.5" aria-hidden />
        Back to {isOwner ? "my requests" : "all requests"}
      </Link>

      <PageIntro
        eyebrow="Edit donation request"
        title={`Update ${request.recipientName}'s request.`}
        description="Keep the details accurate so donors have the right hospital, date and time. Donation status is managed separately from the requests list."
        action={<StatusBadge status={request.donationStatus} className="px-3 py-1.5 text-xs" />}
      />

      {user.role === "admin" && !isOwner ? (
        <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-xs font-semibold leading-6 text-amber-800">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          You&apos;re editing this request as an administrator. Changes are saved immediately and attributed to
          your admin action in the request record.
        </div>
      ) : null}

      <div className="mt-8 max-w-4xl">
        <RequestForm
          key={request._id}
          mode="edit"
          initialValues={initialValues}
          onSubmit={handleSubmit}
          cancelHref={backHref}
        />
      </div>
    </>
  );
}
