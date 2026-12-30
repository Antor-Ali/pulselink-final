"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowDownLeft, ArrowUpRight, Info, Sparkles } from "lucide-react";
import { useState } from "react";
import { BLOOD_COMPATIBILITY, BLOOD_GROUPS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { BloodGroup } from "@/types";
import { BloodBadge } from "@/components/ui";

export function CompatibilitySection() {
  const [selected, setSelected] = useState<BloodGroup>("O-");
  const reduceMotion = useReducedMotion();
  const compatibility = BLOOD_COMPATIBILITY[selected];

  return (
    <section id="compatibility" className="scroll-mt-24 pb-16 sm:pb-20 lg:pb-24">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[2.25rem] border border-line/80 bg-cream shadow-soft sm:rounded-[2.75rem]">
          <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="relative overflow-hidden bg-oxblood p-6 text-cream sm:p-9 lg:p-11">
              <div className="surface-dots pointer-events-none absolute inset-0 opacity-50" aria-hidden />
              <div className="pointer-events-none absolute -bottom-24 -left-20 size-64 rounded-full bg-crimson/35 blur-3xl" aria-hidden />
              <div className="relative">
                <p className="eyebrow-light">
                  <Sparkles className="size-3.5 text-gold" aria-hidden />
                  Blood compatibility
                </p>
                <h2 className="mt-4 font-display text-[2rem] leading-[1.08] tracking-[-0.03em] text-cream sm:text-[2.5rem]">
                  Who can give to whom?
                </h2>
                <p className="mt-4 max-w-md text-sm leading-7 text-rose/70">
                  Pick a blood group to see who it can help and where a safe match can come from. Your hospital
                  blood bank will always confirm the final match before a transfusion.
                </p>

                <div className="mt-8">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-rose/55">
                    Choose a blood group
                  </p>
                  <div className="mt-3 grid grid-cols-4 gap-2 sm:gap-2.5" role="group" aria-label="Select donor blood group">
                    {BLOOD_GROUPS.map((group) => (
                      <button
                        key={group}
                        type="button"
                        onClick={() => setSelected(group)}
                        aria-pressed={selected === group}
                        className={cn(
                          "h-12 rounded-2xl border font-display text-lg font-semibold transition duration-200 sm:h-14 sm:text-xl",
                          selected === group
                            ? "border-cream bg-cream text-oxblood shadow-lg"
                            : "border-white/15 bg-white/[0.06] text-rose/85 hover:border-white/35 hover:bg-white/10",
                        )}
                      >
                        {group}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-7 flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-xs leading-5 text-rose/65">
                  <Info className="mt-0.5 size-4 shrink-0 text-coral" aria-hidden />
                  This chart is for red blood cells. Plasma and platelets follow a different matching pattern.
                </div>
              </div>
            </div>

            <div className="relative flex flex-col justify-center p-6 sm:p-9 lg:p-11">
              <div className="pointer-events-none absolute right-0 top-0 size-56 rounded-full bg-rose/60 blur-3xl" aria-hidden />
              <motion.div
                key={selected}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="relative"
              >
                <div className="flex flex-wrap items-center gap-4">
                  <BloodBadge group={selected} size="lg" className="size-[4.5rem] text-2xl shadow-lift" />
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-crimson">
                      Selected blood group
                    </p>
                    <h3 className="mt-1 font-display text-[1.9rem] leading-tight text-oxblood">
                      {selected} blood
                    </h3>
                    <p className="mt-1 text-sm text-muted">
                      {selected === "O-"
                        ? "The universal red-cell donor — welcome in every emergency."
                        : selected === "AB+"
                          ? "The universal red-cell recipient — can receive from every group."
                          : `Can give to ${compatibility.canDonateTo.length} of 8 groups and receive from ${compatibility.canReceiveFrom.length}.`}
                    </p>
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-[1.5rem] border border-line/80 bg-white p-5 shadow-card">
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-9 items-center justify-center rounded-xl bg-rose text-crimson">
                        <ArrowUpRight className="size-4" aria-hidden />
                      </span>
                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">Donor</p>
                        <h4 className="font-sans text-sm font-extrabold text-oxblood">Can donate to</h4>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {compatibility.canDonateTo.map((group) => (
                        <span
                          key={group}
                          className={cn(
                            "inline-flex h-9 min-w-12 items-center justify-center rounded-full px-3 font-display text-sm font-bold",
                            group === selected
                              ? "bg-oxblood text-cream"
                              : "border border-line bg-paper text-oxblood",
                          )}
                        >
                          {group}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[1.5rem] border border-line/80 bg-white p-5 shadow-card">
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-9 items-center justify-center rounded-xl bg-sage-soft text-sage">
                        <ArrowDownLeft className="size-4" aria-hidden />
                      </span>
                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">Patient</p>
                        <h4 className="font-sans text-sm font-extrabold text-oxblood">Can receive from</h4>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {compatibility.canReceiveFrom.map((group) => (
                        <span
                          key={group}
                          className={cn(
                            "inline-flex h-9 min-w-12 items-center justify-center rounded-full px-3 font-display text-sm font-bold",
                            group === selected
                              ? "bg-sage text-white"
                              : "border border-line bg-paper text-oxblood",
                          )}
                        >
                          {group}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-2.5 text-xs font-semibold text-muted">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden />
                  O− is the universal red-cell donor · AB+ is the universal red-cell recipient
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
