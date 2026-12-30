import Link from "next/link";
import { ArrowLeft, HeartPulse } from "lucide-react";
import { Brand } from "@/components/brand";

export default function NotFound() {
  return (
    <main className="surface-grid relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-16">
      <div className="absolute -left-24 top-10 size-72 rounded-full bg-rose blur-3xl" aria-hidden />
      <div className="absolute -right-20 bottom-0 size-80 rounded-full bg-sand blur-3xl" aria-hidden />
      <div className="card-surface relative w-full max-w-xl px-6 py-10 text-center sm:px-12 sm:py-14">
        <Brand className="justify-center" />
        <p className="mt-10 font-display text-[6.5rem] font-semibold leading-none tracking-[-0.06em] text-crimson sm:text-[8rem]">
          404
        </p>
        <h1 className="mt-3 font-display text-3xl text-oxblood sm:text-4xl">This trail went cold.</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
          The page you were looking for has moved, been removed, or never existed. There are still people
          nearby who could use a hand — let&apos;s get you back on track.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="btn btn-md btn-primary">
            <ArrowLeft className="size-4" aria-hidden />
            Back to home
          </Link>
          <Link href="/donation-requests" className="btn btn-md btn-outline">
            <HeartPulse className="size-4" aria-hidden />
            View open requests
          </Link>
        </div>
      </div>
    </main>
  );
}
