import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Check,
  ClipboardList,
  Clock,
  Coffee,
  CreditCard,
  HeartHandshake,
  HeartPulse,
  LayoutDashboard,
  MapPin,
  Search,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";
import { Reveal } from "@/components/reveal";
import { ELIGIBILITY_GUIDE } from "@/lib/constants";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    number: "01",
    title: "Find a request nearby",
    body: "Browse open, verified requests by blood group, district and hospital. No noisy group chats, no forwarded screenshots — just clear, current needs.",
    icon: Search,
    tone: "bg-rose text-crimson",
  },
  {
    number: "02",
    title: "Pledge in a few taps",
    body: "Sign in, open the request and tap Donate. Your name and email are attached instantly so the family knows exactly who is on the way.",
    icon: HeartHandshake,
    tone: "bg-amber-50 text-amber-700",
  },
  {
    number: "03",
    title: "Show up. Give. Follow up.",
    body: "Meet the hospital blood bank at the given time. Afterwards, mark the request done from your dashboard and keep your giving history tidy.",
    icon: CalendarCheck,
    tone: "bg-sage-soft text-sage",
  },
];

const FEATURES = [
  {
    title: "Near you, in minutes",
    body: "Filter by blood group, district and upazila so the first call you make is to someone who can actually reach the hospital in time.",
    tag: "64 districts",
    icon: MapPin,
    tone: "bg-rose text-crimson",
  },
  {
    title: "One profile, lifelong impact",
    body: "Your donor profile carries your blood group, area and giving history. Keep it current once and stay findable whenever a match is needed.",
    tag: "2-minute setup",
    icon: BadgeCheck,
    tone: "bg-sage-soft text-sage",
  },
  {
    title: "A dashboard that stays calm",
    body: "Track every request from pending to done, filter by status, edit details and see the whole picture with simple charts — on any screen.",
    tag: "Live status",
    icon: LayoutDashboard,
    tone: "bg-sky-50 text-sky-700",
  },
  {
    title: "Every taka goes further",
    body: "Contribute securely through SSLCommerz to support screening drives, donor transport and camp supplies. Every contribution is listed openly.",
    tag: "SSLCommerz secured",
    icon: HeartHandshake,
    tone: "bg-amber-50 text-amber-700",
  },
];

const DONATION_DAY = [
  { title: "Check in with photo ID", note: "Registration takes a couple of minutes.", icon: ClipboardList },
  { title: "Mini health check", note: "Haemoglobin, blood pressure, pulse and weight.", icon: Stethoscope },
  { title: "A short screening chat", note: "Share your health history and medicines honestly.", icon: ShieldCheck },
  { title: "The donation itself", note: "About 8–12 minutes, with a team beside you.", icon: HeartPulse },
  { title: "Rest and a snack", note: "Stay 10–15 minutes, hydrate, then head home gently.", icon: Coffee },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="scroll-mt-24 py-16 sm:py-20 lg:py-24">
      <div className="container-page">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal className="max-w-2xl">
            <p className="eyebrow">
              <span className="size-1.5 rounded-full bg-crimson" aria-hidden />
              How PulseLink works
            </p>
            <h2 className="section-title mt-4 text-balance">Three steps. One shared heartbeat.</h2>
          </Reveal>
          <Reveal delay={0.1} className="max-w-md">
            <p className="section-copy">
              No middlemen, no broker fees and no endless phone tag. PulseLink keeps the path between a patient
              and a willing donor short, human and transparent.
            </p>
          </Reveal>
        </div>

        <div className="relative mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          <div
            className="pointer-events-none absolute left-[16%] right-[16%] top-[4.25rem] hidden h-px border-t border-dashed border-oxblood/20 md:block"
            aria-hidden
          />
          {STEPS.map((step, index) => (
            <Reveal key={step.number} delay={index * 0.1}>
              <article className="group relative flex h-full flex-col rounded-[1.75rem] border border-line/80 bg-cream p-6 shadow-card transition duration-300 hover:-translate-y-1.5 hover:shadow-lift sm:p-7">
                <div className="flex items-center justify-between">
                  <span className="font-display text-[3.4rem] font-semibold leading-none tracking-[-0.05em] text-oxblood/12 transition-colors duration-300 group-hover:text-crimson/20">
                    {step.number}
                  </span>
                  <span className={cn("icon-tile size-12 rounded-2xl", step.tone)}>
                    <step.icon className="size-5" aria-hidden />
                  </span>
                </div>
                <h3 className="mt-7 font-display text-2xl leading-tight text-oxblood">{step.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-7 text-muted">{step.body}</p>
                <div className="mt-6 h-1 w-12 rounded-full bg-crimson/25 transition-all duration-300 group-hover:w-20 group-hover:bg-crimson" />
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.15} className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/donation-requests" className="btn btn-lg btn-dark group">
            See who needs blood today
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
          <Link href="/register" className="btn btn-lg btn-outline">
            Join as a donor
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

export function FeaturesSection() {
  return (
    <section className="relative overflow-hidden bg-[#f2eadf] py-16 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute -right-24 top-10 size-72 rounded-full bg-rose/70 blur-3xl" aria-hidden />
      <div className="container-page relative">
        <div className="mx-auto max-w-2xl text-center">
          <Reveal>
            <p className="eyebrow">
              <span className="size-1.5 rounded-full bg-crimson" aria-hidden />
              Why PulseLink
            </p>
            <h2 className="section-title mt-4 text-balance">Built for the moments that matter.</h2>
            <p className="section-copy mx-auto mt-4 max-w-xl">
              Every detail is shaped around one question: can a frightened family find the right donor before
              it&apos;s too late?
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 0.08} className="h-full">
              <article className="flex h-full flex-col rounded-[1.75rem] border border-line/80 bg-cream p-6 shadow-card transition duration-300 hover:-translate-y-1.5 hover:border-crimson/20 hover:shadow-lift">
                <div className="flex items-center justify-between">
                  <span className={cn("icon-tile size-12 rounded-2xl", feature.tone)}>
                    <feature.icon className="size-5" aria-hidden />
                  </span>
                  <span className="rounded-full border border-line bg-white/70 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted">
                    {feature.tag}
                  </span>
                </div>
                <h3 className="mt-7 font-display text-[1.45rem] leading-tight text-oxblood">{feature.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-7 text-muted">{feature.body}</p>
                <div className="mt-6 flex items-center gap-2 border-t border-line/70 pt-4 text-xs font-extrabold text-oxblood/70">
                  <Check className="size-4 text-sage" aria-hidden />
                  Included for every member
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function EligibilitySection() {
  return (
    <section id="eligibility" className="scroll-mt-24 py-16 sm:py-20 lg:py-24">
      <div className="container-page">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
          <div>
            <Reveal>
              <p className="eyebrow">
                <span className="size-1.5 rounded-full bg-crimson" aria-hidden />
                Good to know
              </p>
              <h2 className="section-title mt-4 max-w-xl text-balance">Before you roll up your sleeve.</h2>
              <p className="section-copy mt-4 max-w-xl">
                Most healthy adults can donate. These are the general guides — the blood bank&apos;s screening
                team always has the final say, because your safety comes before any pint.
              </p>
            </Reveal>

            <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {ELIGIBILITY_GUIDE.map((item, index) => (
                <Reveal key={item.title} delay={index * 0.07}>
                  <div className="flex h-full gap-3.5 rounded-2xl border border-line/80 bg-cream p-5 shadow-card">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-rose font-display text-sm font-bold text-crimson">
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="font-sans text-sm font-extrabold text-oxblood">{item.title}</h3>
                      <p className="mt-1.5 text-[13px] leading-6 text-muted">{item.detail}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.15} className="mt-7 flex flex-wrap items-center gap-4">
              <Link href="/register" className="btn btn-md btn-primary group">
                I&apos;m ready to give
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
              <p className="max-w-sm text-xs leading-5 text-muted">
                Unsure about a medicine or condition? Ask our{" "}
                <span className="font-bold text-oxblood">Pulse Guide</span> chat, then confirm with your doctor.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.12}>
            <aside className="relative overflow-hidden rounded-[2rem] bg-oxblood p-6 text-cream shadow-lift sm:p-8">
              <div className="surface-dots pointer-events-none absolute inset-0 opacity-50" aria-hidden />
              <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-crimson/40 blur-3xl" aria-hidden />
              <div className="relative">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-coral">
                      Donation day
                    </p>
                    <h3 className="mt-1.5 font-display text-[1.8rem] leading-tight text-cream">
                      Five calm steps, about 45 minutes.
                    </h3>
                  </div>
                  <span className="hidden size-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-cream sm:flex">
                    <Clock className="size-6" aria-hidden />
                  </span>
                </div>

                <ol className="mt-7 space-y-1">
                  {DONATION_DAY.map((step, index) => (
                    <li key={step.title} className="relative flex gap-4 pb-6 last:pb-0">
                      {index < DONATION_DAY.length - 1 ? (
                        <span className="absolute left-[19px] top-10 h-[calc(100%-2.25rem)] w-px bg-white/15" aria-hidden />
                      ) : null}
                      <span className="relative flex size-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-coral">
                        <step.icon className="size-4" aria-hidden />
                      </span>
                      <div className="pt-1">
                        <p className="text-sm font-extrabold text-cream">{step.title}</p>
                        <p className="mt-1 text-xs leading-5 text-rose/65">{step.note}</p>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="mt-6 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 text-xs leading-5 text-rose/75">
                  <CreditCard className="size-4 shrink-0 text-coral" aria-hidden />
                  Donating is always free. Never pay a broker for blood — report anyone who asks.
                </div>
              </div>
            </aside>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
