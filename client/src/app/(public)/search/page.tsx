"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Download,
  Droplets,
  FileText,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth-provider";
import { useToast } from "@/components/toast-provider";
import { Avatar, BloodBadge, EmptyState, RoleBadge, Skeleton } from "@/components/ui";
import { api, buildQuery } from "@/lib/api";
import { districts, getUpazilas } from "@/lib/bangladesh-geo";
import { BLOOD_GROUPS } from "@/lib/constants";
import { extractErrorMessage } from "@/lib/utils";
import type { BloodGroup, DonorResult } from "@/types";

interface Filters {
  bloodGroup: BloodGroup | "";
  district: string;
  upazila: string;
}

const INITIAL_FILTERS: Filters = { bloodGroup: "", district: "", upazila: "" };
const PAGE_SIZE = 9;

export default function SearchDonorsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const reduceMotion = useReducedMotion();

  const [filters, setFilters] = useState<Filters>(INITIAL_FILTERS);
  const [applied, setApplied] = useState<Filters>(INITIAL_FILTERS);
  const [donors, setDonors] = useState<DonorResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(false);

  const upazilas = getUpazilas(filters.district);

  const loadDonors = useCallback(async (activeFilters: Filters) => {
    setLoading(true);
    setError("");
    try {
      const data = await api.get<{ donors: DonorResult[]; total: number }>(
        `/donors/search${buildQuery({
          bloodGroup: activeFilters.bloodGroup,
          district: activeFilters.district,
          upazila: activeFilters.upazila,
        })}`,
        { auth: false },
      );
      setDonors(data.donors);
      setPage(1);
    } catch (err) {
      setError(extractErrorMessage(err, "We couldn't search donors right now."));
      setDonors([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDonors(INITIAL_FILTERS);
  }, [loadDonors]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setApplied(filters);
    void loadDonors(filters);
  };

  const resetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setApplied(INITIAL_FILTERS);
    void loadDonors(INITIAL_FILTERS);
  };

  const exportPdf = async () => {
    if (donors.length === 0) {
      toast("Search first — there are no donors in this result to export.", "info");
      return;
    }
    setExporting(true);
    try {
      const { jsPDF } = await import("jspdf");
      const { default: autoTable } = await import("jspdf-autotable");
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      const pageWidth = doc.internal.pageSize.getWidth();

      doc.setFillColor(61, 16, 24);
      doc.rect(0, 0, pageWidth, 96, "F");
      doc.setFillColor(201, 32, 60);
      doc.circle(48, 48, 19, "F");
      doc.setTextColor(255, 250, 243);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("PL", 40, 52);
      doc.setFontSize(24);
      doc.text("PulseLink", 80, 46);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(251, 229, 227);
      doc.text("Donor search report  ·  Every drop finds its match.", 80, 64);

      doc.setTextColor(35, 20, 22);
      doc.setFontSize(10);
      let cursorY = 126;
      const summary = [
        `Blood group: ${applied.bloodGroup || "All groups"}`,
        `District: ${applied.district || "All districts"}`,
        `Upazila: ${applied.upazila || "All upazilas"}`,
      ];
      doc.text(summary.join("     |     "), 40, cursorY);
      cursorY += 16;
      doc.setTextColor(118, 106, 102);
      doc.text(
        `Generated ${new Date().toLocaleString("en-GB")}  ·  ${donors.length} active donor${donors.length === 1 ? "" : "s"} found`,
        40,
        cursorY,
      );

      autoTable(doc, {
        startY: cursorY + 18,
        head: [["#", "Donor name", "Blood group", "District", "Upazila", "Role"]],
        body: donors.map((donor, index) => [
          String(index + 1),
          donor.name,
          donor.bloodGroup,
          donor.district,
          donor.upazila,
          donor.role.charAt(0).toUpperCase() + donor.role.slice(1),
        ]),
        styles: {
          font: "helvetica",
          fontSize: 9.5,
          cellPadding: 8,
          textColor: [35, 20, 22],
          lineColor: [229, 217, 202],
          lineWidth: 0.5,
        },
        headStyles: {
          fillColor: [61, 16, 24],
          textColor: [255, 250, 243],
          fontStyle: "bold",
          fontSize: 9,
        },
        alternateRowStyles: { fillColor: [250, 246, 239] },
        columnStyles: {
          0: { cellWidth: 30 },
          2: { fontStyle: "bold", textColor: [201, 32, 60] },
        },
        margin: { left: 40, right: 40 },
      });

      const finalY = (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? cursorY + 80;
      const pageHeight = doc.internal.pageSize.getHeight();
      if (finalY > pageHeight - 70) doc.addPage();
      const footerY = doc.internal.pageSize.getHeight() - 36;
      doc.setFontSize(8.5);
      doc.setTextColor(118, 106, 102);
      doc.text(
        "PulseLink is a community matching platform. Donor contact details are kept private; always confirm eligibility with the hospital blood bank.",
        40,
        footerY,
        { maxWidth: pageWidth - 80 },
      );

      doc.save(`pulselink-donors-${new Date().toISOString().slice(0, 10)}.pdf`);
      toast("Donor list exported as a PDF.", "success");
    } catch {
      toast("We couldn't build the PDF. Please try again.", "error");
    } finally {
      setExporting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(donors.length / PAGE_SIZE));
  const visibleDonors = donors.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const hasActiveFilters = Boolean(applied.bloodGroup || applied.district || applied.upazila);

  return (
    <>
      <section className="relative overflow-hidden border-b border-line/70 bg-[#f2eadf] pb-12 pt-10 sm:pb-16 sm:pt-14">
        <div className="pointer-events-none absolute -right-24 top-0 size-80 rounded-full bg-rose/70 blur-3xl" aria-hidden />
        <div className="surface-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />
        <div className="container-page relative">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">
                <span className="size-1.5 rounded-full bg-crimson" aria-hidden />
                Find donors
              </p>
              <h1 className="section-title mt-4 text-balance">Search active donors near the hospital.</h1>
              <p className="section-copy mt-4 max-w-xl">
                Filter by blood group, district and upazila. Results only include active, verified PulseLink
                members — blocked accounts never appear.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button type="button" onClick={() => void exportPdf()} disabled={exporting || loading} className="btn btn-md btn-dark">
                {exporting ? (
                  <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden />
                ) : (
                  <FileText className="size-4" aria-hidden />
                )}
                {exporting ? "Building PDF…" : "Export results as PDF"}
              </button>
              <Link href={user ? "/dashboard/create-donation-request" : "/register?next=/dashboard/create-donation-request"} className="btn btn-md btn-primary">
                <Droplets className="size-4" aria-hidden />
                Post a request
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="container-page">
          <form
            onSubmit={onSubmit}
            className="rounded-[1.75rem] border border-line/80 bg-cream p-5 shadow-card sm:p-6"
            aria-label="Filter donors"
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-rose text-crimson">
                  <SlidersHorizontal className="size-4" aria-hidden />
                </span>
                <div>
                  <h2 className="font-sans text-sm font-extrabold text-oxblood">Narrow your search</h2>
                  <p className="text-xs text-muted">Every filter is optional — combine as many as you need.</p>
                </div>
              </div>
              {hasActiveFilters ? (
                <button type="button" onClick={resetFilters} className="btn btn-sm btn-ghost">
                  <RotateCcw className="size-3.5" aria-hidden />
                  Clear
                </button>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
              <div>
                <label htmlFor="search-blood" className="field-label">
                  Blood group
                </label>
                <select
                  id="search-blood"
                  value={filters.bloodGroup}
                  onChange={(event) => setFilters((current) => ({ ...current, bloodGroup: event.target.value as BloodGroup | "" }))}
                  className="input appearance-none"
                >
                  <option value="">Any blood group</option>
                  {BLOOD_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="search-district" className="field-label">
                  District
                </label>
                <select
                  id="search-district"
                  value={filters.district}
                  onChange={(event) =>
                    setFilters((current) => ({ ...current, district: event.target.value, upazila: "" }))
                  }
                  className="input appearance-none"
                >
                  <option value="">Any district</option>
                  {districts.map((district) => (
                    <option key={district.id} value={district.name}>
                      {district.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="search-upazila" className="field-label">
                  Upazila / Thana
                </label>
                <select
                  id="search-upazila"
                  value={filters.upazila}
                  onChange={(event) => setFilters((current) => ({ ...current, upazila: event.target.value }))}
                  disabled={!filters.district}
                  className="input appearance-none"
                >
                  <option value="">{filters.district ? "Any upazila" : "Pick a district first"}</option>
                  {upazilas.map((upazila) => (
                    <option key={upazila.id} value={upazila.name}>
                      {upazila.name}
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" disabled={loading} className="btn btn-md btn-primary w-full lg:w-auto lg:min-w-36">
                <Search className="size-4" aria-hidden />
                {loading ? "Searching…" : "Search donors"}
              </button>
            </div>
          </form>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-[1.65rem] leading-tight text-oxblood">
                {loading ? "Looking across Bangladesh…" : `${donors.length} active donor${donors.length === 1 ? "" : "s"} found`}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {hasActiveFilters ? (
                  <>
                    Showing matches for{" "}
                    <span className="font-bold text-oxblood">
                      {[applied.bloodGroup, applied.upazila, applied.district].filter(Boolean).join(" · ")}
                    </span>
                  </>
                ) : (
                  "Showing every active member — add a filter to narrow things down."
                )}
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-line bg-cream px-3.5 py-2.5 text-xs font-semibold leading-5 text-muted">
              <ShieldCheck className="size-4 shrink-0 text-sage" aria-hidden />
              Contact details stay private. Donors respond to requests themselves.
            </div>
          </div>

          {loading ? (
            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="rounded-[1.75rem] border border-line/80 bg-cream p-5 shadow-card">
                  <div className="flex items-center gap-3.5">
                    <Skeleton className="size-12 rounded-full" />
                    <div className="flex-1 space-y-2.5">
                      <Skeleton className="h-4 w-3/5" />
                      <Skeleton className="h-3 w-2/5" />
                    </div>
                  </div>
                  <Skeleton className="mt-5 h-3 w-4/5" />
                  <Skeleton className="mt-3 h-3 w-3/5" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="mt-7">
              <EmptyState
                icon={AlertCircle}
                title="Search hit a snag"
                description={error}
                action={
                  <button type="button" onClick={() => void loadDonors(applied)} className="btn btn-md btn-primary">
                    <RotateCcw className="size-4" aria-hidden />
                    Try again
                  </button>
                }
              />
            </div>
          ) : donors.length === 0 ? (
            <div className="mt-7">
              <EmptyState
                icon={Users}
                title="No donors match those filters yet"
                description="Try a wider area, remove the upazila filter or check a related blood group. You can also post a request so donors across the country can see it."
                action={
                  <div className="flex flex-wrap justify-center gap-2.5">
                    <button type="button" onClick={resetFilters} className="btn btn-md btn-outline">
                      Clear filters
                    </button>
                    <Link href={user ? "/dashboard/create-donation-request" : "/register"} className="btn btn-md btn-primary">
                      Post a request
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  </div>
                }
              />
            </div>
          ) : (
            <>
              <motion.div
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
              >
                {visibleDonors.map((donor, index) => (
                  <motion.article
                    key={donor._id}
                    initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: Math.min(index, 8) * 0.035 }}
                    className="group flex flex-col rounded-[1.75rem] border border-line/80 bg-cream p-5 shadow-card transition duration-300 hover:-translate-y-1 hover:border-crimson/20 hover:shadow-lift"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <Avatar src={donor.avatar} name={donor.name} className="size-12 text-sm ring-2 ring-rose" />
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-[1.25rem] leading-tight text-oxblood">{donor.name}</h3>
                          <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-muted">
                            <MapPin className="size-3.5 shrink-0 text-crimson" aria-hidden />
                            <span className="truncate">
                              {donor.upazila}, {donor.district}
                            </span>
                          </p>
                        </div>
                      </div>
                      <BloodBadge group={donor.bloodGroup} size="sm" />
                    </div>

                    <div className="mt-5 flex flex-1 flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-4">
                      <div className="flex items-center gap-2">
                        <RoleBadge role={donor.role} />
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-extrabold text-emerald-800">
                          <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden />
                          Active
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-muted">Verified member</span>
                    </div>
                  </motion.article>
                ))}
              </motion.div>

              {totalPages > 1 ? (
                <div className="mt-9 flex flex-col items-center justify-between gap-4 rounded-2xl border border-line bg-cream px-5 py-4 sm:flex-row">
                  <p className="text-xs font-semibold text-muted">
                    Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, donors.length)} of {donors.length} donors
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      disabled={page <= 1}
                      onClick={() => setPage((value) => Math.max(1, value - 1))}
                    >
                      Previous
                    </button>
                    <span className="px-2 text-xs font-extrabold text-oxblood">
                      {page} / {totalPages}
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      disabled={page >= totalPages}
                      onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
                    >
                      Next
                    </button>
                  </div>
                </div>
              ) : null}
            </>
          )}

          <div className="mt-12 flex flex-col items-start gap-4 rounded-[1.75rem] border border-dashed border-line bg-cream/70 px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-rose text-crimson">
                <Download className="size-5" aria-hidden />
              </span>
              <div>
                <h3 className="font-sans text-sm font-extrabold text-oxblood">Taking the list to your blood bank?</h3>
                <p className="mt-1 max-w-xl text-xs leading-6 text-muted">
                  Export the current results as a clean PDF with your filter summary. Donor phone numbers and emails are never included — coordinate through PulseLink.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void exportPdf()}
              disabled={exporting || loading || donors.length === 0}
              className="btn btn-md btn-dark shrink-0"
            >
              <FileText className="size-4" aria-hidden />
              {exporting ? "Building PDF…" : "Download PDF"}
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
