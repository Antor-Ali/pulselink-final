import Link from "next/link";
import { ArrowUpRight, CalendarDays, Clock3, Hospital, MapPin } from "lucide-react";
import { BloodBadge } from "@/components/ui";
import { formatDonationDate, formatTime } from "@/lib/format";
import type { PublicDonationRequest } from "@/types";

export function PublicRequestCard({ request, index = 0 }: { request: PublicDonationRequest; index?: number }) {
  return (
    <article
      className="group flex h-full flex-col rounded-[1.75rem] border border-line/80 bg-cream p-5 shadow-card transition duration-300 hover:-translate-y-1.5 hover:border-crimson/20 hover:shadow-lift sm:p-6"
      style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3.5">
          <BloodBadge group={request.bloodGroup} size="md" />
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-crimson">Needs blood</p>
            <h2 className="mt-0.5 truncate font-display text-xl leading-tight text-oxblood">
              {request.recipientName}
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-muted">
              <MapPin className="size-3.5 shrink-0 text-crimson" aria-hidden />
              <span className="truncate">
                {request.recipientUpazila}, {request.recipientDistrict}
              </span>
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-amber-800">
          <span className="size-1.5 rounded-full bg-amber-500" aria-hidden />
          Pending
        </span>
      </div>

      <div className="mt-5 space-y-2.5 rounded-2xl border border-line/70 bg-paper/70 p-3.5">
        <div className="flex items-start gap-2.5 text-[13px] leading-5 text-ink/75">
          <Hospital className="mt-0.5 size-4 shrink-0 text-oxblood/50" aria-hidden />
          <span className="font-semibold">{request.hospitalName}</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-ink/70">
            <CalendarDays className="size-4 shrink-0 text-oxblood/50" aria-hidden />
            {formatDonationDate(request.donationDate)}
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-ink/70">
            <Clock3 className="size-4 shrink-0 text-oxblood/50" aria-hidden />
            {formatTime(request.donationTime)}
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-1 items-end justify-between gap-3">
        <p className="text-[11px] leading-4 text-muted">
          Posted {formatDonationDate(request.createdAt.slice(0, 10))}
          <br />
          Full address is shared after you sign in.
        </p>
        <Link
          href={`/donation-requests/${request._id}`}
          className="btn btn-sm btn-dark group/btn shrink-0"
          aria-label={`View details for ${request.recipientName}`}
        >
          View details
          <ArrowUpRight className="size-3.5 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" aria-hidden />
        </Link>
      </div>
    </article>
  );
}
