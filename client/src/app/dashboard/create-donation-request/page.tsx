"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  HeartHandshake,
  PhoneCall,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { RequestForm, type RequestFormValues } from "@/components/dashboard/request-form";
import { AccessDenied, BlockedNotice } from "@/components/dashboard/shared";
import { useToast } from "@/components/toast-provider";
import { PageIntro } from "@/components/ui";
import { api } from "@/lib/api";
import type { DonationRequest } from "@/types";

const CHECKLIST = [
  "The blood group and date match what the hospital asked for.",
  "The hospital name, ward and address are easy to find.",
  "Your message explains the situation calmly and honestly.",
  "You've added a reachable phone number in the message if needed — never share medical records.",
];

const NEXT_STEPS = [
  {
    icon: Sparkles,
    title: "Your request goes live",
    body: "It appears as Pending on the public feed instantly, with only the patient's first details and hospital area shown.",
    tone: "bg-rose text-crimson",
  },
  {
    icon: HeartHandshake,
    title: "A compatible donor pledges",
    body: "Signed-in donors can open the full address and pledge. Once someone does, they become the listed donor and status moves to In progress.",
    tone: "bg-amber-50 text-amber-700",
  },
  {
    icon: CalendarCheck,
    title: "You confirm the outcome",
    body: "After the donation, open My donation requests and mark the request Done or Canceled. The status is visible to everyone following it.",
    tone: "bg-sage-soft text-sage",
  },
];

export default function CreateDonationRequestPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();

  if (!user) return null;

  if (user.status === "blocked") {
    return <BlockedNotice />;
  }

  if (user.role === "volunteer") {
    return (
      <AccessDenied
        title="Volunteers can't create donation requests"
        description="Volunteer accounts are here to review requests and keep donation statuses up to date. Only donors and admins can post new requests."
      />
    );
  }

  const handleSubmit = async (values: RequestFormValues) => {
    const data = await api.post<{ request: DonationRequest }>("/donation-requests", values);
    toast("Your request is live — compatible donors can see it now.", "success");
    router.push("/dashboard/my-donation-requests");
    if (data.request?._id) {
      // Keep the new request visible even if the donor list is filtered.
      router.refresh();
    }
  };

  return (
    <>
      <Link
        href="/dashboard/my-donation-requests"
        className="mb-5 inline-flex items-center gap-1.5 text-xs font-bold text-muted transition hover:text-oxblood"
      >
        <ArrowLeft className="size-3.5" aria-hidden />
        Back to my requests
      </Link>

      <PageIntro
        eyebrow="New donation request"
        title="Ask for the blood someone needs."
        description="Give donors clear, accurate details: who needs blood, which group, where to go and when. A complete request gets a confident yes much faster."
      />

      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_330px] xl:items-start">
        <div className="min-w-0">
          <RequestForm mode="create" onSubmit={handleSubmit} cancelHref="/dashboard/my-donation-requests" />
        </div>

        <aside className="space-y-5 xl:sticky xl:top-8">
          <div className="card-surface p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-rose text-crimson">
                <ClipboardList className="size-4" aria-hidden />
              </span>
              <h2 className="font-sans text-sm font-extrabold text-oxblood">Before you publish</h2>
            </div>
            <ul className="mt-4 space-y-3">
              {CHECKLIST.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[13px] leading-6 text-ink/75">
                  <CheckCircle2 className="mt-1 size-3.5 shrink-0 text-sage" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="card-surface p-5 sm:p-6">
            <h2 className="font-sans text-sm font-extrabold text-oxblood">What happens next</h2>
            <ol className="mt-5 space-y-5">
              {NEXT_STEPS.map((step, index) => (
                <li key={step.title} className="relative flex gap-3.5">
                  {index < NEXT_STEPS.length - 1 ? (
                    <span className="absolute left-[17px] top-10 h-[calc(100%-0.75rem)] w-px bg-line" aria-hidden />
                  ) : null}
                  <span className={`relative flex size-9 shrink-0 items-center justify-center rounded-xl ${step.tone}`}>
                    <step.icon className="size-4" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-sans text-[13px] font-extrabold text-oxblood">{step.title}</h3>
                    <p className="mt-1 text-xs leading-5 text-muted">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-[1.75rem] bg-oxblood p-5 text-cream shadow-lift sm:p-6">
            <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-coral">
              <ShieldCheck className="size-4" aria-hidden />
              Privacy first
            </div>
            <p className="mt-3 text-[13px] leading-6 text-rose/75">
              Your email and the full hospital address are never shown on the public feed. Only signed-in
              PulseLink members can open the private details.
            </p>
            <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/[0.06] px-3.5 py-3 text-[11px] leading-5 text-rose/70">
              <PhoneCall className="mt-0.5 size-3.5 shrink-0 text-coral" aria-hidden />
              Emergency? Call 999 or go straight to the nearest emergency department — don&apos;t wait for a
              website pledge.
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
