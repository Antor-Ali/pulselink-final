import { HeartPulse, MapPin, ShieldCheck } from "lucide-react";

const COPY = {
  login: {
    label: "Why PulseLink",
    title: "The right donor is often someone just a few roads away.",
    body: "Pick up where you left off — check your requests, answer someone's call, or keep your donor profile ready for the day it matters.",
    quote: "A request went up at 9pm. By 7am, three neighbours had already offered. That's PulseLink.",
    author: "Community story, Savar",
  },
  register: {
    label: "Join the network",
    title: "One short visit. Someone else's whole year.",
    body: "Create your donor profile in two minutes. Your blood group and area stay searchable for patients nearby, and you decide which requests to answer.",
    quote: "I never knew my blood type mattered to anyone until a family I'd never met called me their miracle.",
    author: "First-time donor, Chattogram",
  },
} as const;

export function AuthArt({ variant }: { variant: "login" | "register" }) {
  const copy = COPY[variant];

  return (
    <div className="relative hidden min-h-[calc(100vh-2rem)] overflow-hidden rounded-[2.5rem] bg-[radial-gradient(circle_at_25%_15%,#701b29_0%,#3d1018_45%,#27090e_100%)] p-10 text-cream lg:flex lg:flex-col xl:p-12">
      <div className="surface-dots pointer-events-none absolute inset-0 opacity-50" aria-hidden />
      <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-crimson/30 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-24 -left-24 size-80 rounded-full bg-coral/15 blur-3xl" aria-hidden />

      <svg
        viewBox="0 0 520 520"
        className="pointer-events-none absolute -right-24 top-1/2 size-[420px] -translate-y-1/2 text-white/[0.07] xl:size-[520px]"
        aria-hidden
      >
        <circle cx="260" cy="260" r="110" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="260" cy="260" r="180" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 10" />
        <circle cx="260" cy="260" r="250" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M260 130c48 58 86 101 86 151a86 86 0 1 1-172 0c0-50 38-93 86-151Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M190 288h36l18-42 26 76 18-40h52"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="relative flex items-center justify-between gap-3">
        <span className="eyebrow-light">
          <HeartPulse className="size-3.5 text-coral" aria-hidden />
          {copy.label}
        </span>
        <div className="hidden gap-1.5 xl:flex">
          {["A+", "O-", "B+", "AB+"].map((group) => (
            <span
              key={group}
              className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-display text-xs text-rose/80"
            >
              {group}
            </span>
          ))}
        </div>
      </div>

      <div className="relative mt-auto pt-16">
        <h2 className="max-w-lg font-display text-[2.6rem] font-semibold leading-[1.08] tracking-[-0.035em] text-cream xl:text-[3.1rem]">
          {copy.title}
        </h2>
        <p className="mt-5 max-w-md text-sm leading-7 text-rose/70">{copy.body}</p>

        <div className="mt-9 max-w-md rounded-[1.75rem] border border-white/12 bg-white/[0.07] p-5 backdrop-blur-sm">
          <p className="font-display text-lg leading-7 text-cream">&ldquo;{copy.quote}&rdquo;</p>
          <p className="mt-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral">{copy.author}</p>
        </div>
      </div>

      <div className="relative mt-10 grid grid-cols-3 gap-3 border-t border-white/10 pt-7">
        <div>
          <p className="font-display text-2xl text-cream">64</p>
          <p className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-rose/60">
            <MapPin className="size-3.5 text-coral" aria-hidden />
            districts covered
          </p>
        </div>
        <div>
          <p className="font-display text-2xl text-cream">8</p>
          <p className="mt-1 text-[11px] font-semibold text-rose/60">blood groups linked</p>
        </div>
        <div>
          <p className="flex items-center gap-1.5 font-display text-2xl text-cream">
            <ShieldCheck className="size-5 text-coral" aria-hidden />
            Free
          </p>
          <p className="mt-1 text-[11px] font-semibold text-rose/60">to give &amp; receive</p>
        </div>
      </div>
    </div>
  );
}
