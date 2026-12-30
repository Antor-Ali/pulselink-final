"use client";

import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Brand } from "@/components/brand";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="surface-grid flex min-h-screen items-center justify-center px-5 py-16">
      <div className="card-surface w-full max-w-xl px-6 py-10 text-center sm:px-12 sm:py-14">
        <Brand className="justify-center" />
        <span className="mx-auto mt-10 flex size-16 items-center justify-center rounded-3xl bg-rose text-crimson">
          <AlertCircle className="size-7" aria-hidden />
        </span>
        <h1 className="mt-5 font-display text-3xl text-oxblood sm:text-4xl">A small hiccup on our side.</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
          Something unexpected interrupted this page. Try loading it once more — if the issue continues, head
          back to the home page.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={reset} className="btn btn-md btn-primary">
            <RotateCcw className="size-4" aria-hidden />
            Try again
          </button>
          <Link href="/" className="btn btn-md btn-outline">
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
