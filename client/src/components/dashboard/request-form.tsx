"use client";

import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  Clock3,
  Droplet,
  Hospital,
  Info,
  MapPin,
  MessageSquareText,
  Send,
  UserRound,
  X,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Spinner } from "@/components/ui";
import { districts, getUpazilas } from "@/lib/bangladesh-geo";
import { BLOOD_GROUPS } from "@/lib/constants";
import { todayInputValue } from "@/lib/format";
import { cn, extractErrorMessage } from "@/lib/utils";
import type { BloodGroup } from "@/types";

export interface RequestFormValues {
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: BloodGroup | "";
  donationDate: string;
  donationTime: string;
  requestMessage: string;
}

type FieldErrors = Partial<Record<keyof RequestFormValues, string>>;

interface RequestFormProps {
  mode: "create" | "edit";
  initialValues?: Partial<RequestFormValues>;
  onSubmit: (values: RequestFormValues) => Promise<void>;
  cancelHref: string;
}

function buildInitialValues(mode: "create" | "edit", initial?: Partial<RequestFormValues>): RequestFormValues {
  return {
    recipientName: initial?.recipientName ?? "",
    recipientDistrict: initial?.recipientDistrict ?? "",
    recipientUpazila: initial?.recipientUpazila ?? "",
    hospitalName: initial?.hospitalName ?? "",
    fullAddress: initial?.fullAddress ?? "",
    bloodGroup: initial?.bloodGroup ?? "",
    donationDate: initial?.donationDate ?? (mode === "create" ? todayInputValue() : ""),
    donationTime: initial?.donationTime ?? "10:00",
    requestMessage: initial?.requestMessage ?? "",
  };
}

export function RequestForm({ mode, initialValues, onSubmit, cancelHref }: RequestFormProps) {
  const [form, setForm] = useState<RequestFormValues>(() => buildInitialValues(mode, initialValues));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const upazilas = getUpazilas(form.recipientDistrict);

  const updateField = <K extends keyof RequestFormValues>(field: K, value: RequestFormValues[K]) => {
    setForm((current) => {
      const next = { ...current, [field]: value };
      if (field === "recipientDistrict") next.recipientUpazila = "";
      return next;
    });
    setErrors((current) => ({
      ...current,
      [field]: undefined,
      ...(field === "recipientDistrict" ? { recipientUpazila: undefined } : {}),
    }));
    if (formError) setFormError("");
  };

  const validate = (): boolean => {
    const nextErrors: FieldErrors = {};
    if (form.recipientName.trim().length < 2) nextErrors.recipientName = "Please enter the patient's name.";
    if (!form.bloodGroup) nextErrors.bloodGroup = "Choose the blood group needed.";
    if (!form.donationDate) {
      nextErrors.donationDate = "Choose the date blood is needed.";
    } else if (mode === "create" && form.donationDate < todayInputValue()) {
      nextErrors.donationDate = "Choose today or a future date.";
    }
    if (!form.donationTime) nextErrors.donationTime = "Choose a time.";
    if (!form.recipientDistrict) nextErrors.recipientDistrict = "Choose the district.";
    if (!form.recipientUpazila) nextErrors.recipientUpazila = "Choose the upazila or thana.";
    if (form.hospitalName.trim().length < 2) nextErrors.hospitalName = "Please enter the hospital name.";
    if (form.fullAddress.trim().length < 5) nextErrors.fullAddress = "Add a clearer address so donors can find the ward.";
    if (form.requestMessage.trim().length < 10) {
      nextErrors.requestMessage = "Tell donors at least a sentence about why this request matters.";
    } else if (form.requestMessage.trim().length > 1500) {
      nextErrors.requestMessage = "Keep the message under 1500 characters.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError("");
    if (!validate()) {
      const firstError = document.querySelector<HTMLElement>("[data-field-error='true']");
      firstError?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        recipientName: form.recipientName.trim(),
        recipientDistrict: form.recipientDistrict,
        recipientUpazila: form.recipientUpazila,
        hospitalName: form.hospitalName.trim(),
        fullAddress: form.fullAddress.trim(),
        bloodGroup: form.bloodGroup,
        donationDate: form.donationDate,
        donationTime: form.donationTime,
        requestMessage: form.requestMessage.trim(),
      });
    } catch (error) {
      setFormError(extractErrorMessage(error, "We couldn't save your request. Please try again."));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {formError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm font-semibold leading-6 text-red-700"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {formError}
        </div>
      ) : null}

      <section className="card-surface p-5 sm:p-7">
        <div className="mb-6 flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-rose text-crimson">
            <Droplet className="size-[18px]" aria-hidden />
          </span>
          <div>
            <h2 className="font-display text-[1.5rem] leading-tight text-oxblood">Who needs blood, and when?</h2>
            <p className="mt-1 text-xs leading-5 text-muted">
              Clear, accurate details help compatible donors decide quickly.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="request-recipient" className="field-label">
                Patient / recipient name
              </label>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted/70" aria-hidden />
                <input
                  id="request-recipient"
                  type="text"
                  value={form.recipientName}
                  onChange={(event) => updateField("recipientName", event.target.value)}
                  placeholder="e.g. Rokeya Begum"
                  maxLength={100}
                  className={cn("input pl-11", errors.recipientName && "input-error")}
                  aria-invalid={Boolean(errors.recipientName)}
                />
              </div>
              {errors.recipientName ? (
                <p className="field-error" data-field-error="true">{errors.recipientName}</p>
              ) : null}
            </div>

            <div>
              <span className="field-label" id="request-blood-label">
                Blood group needed
              </span>
              <div className="grid grid-cols-4 gap-2" role="group" aria-labelledby="request-blood-label">
                {BLOOD_GROUPS.map((group) => (
                  <button
                    key={group}
                    type="button"
                    onClick={() => updateField("bloodGroup", group)}
                    aria-pressed={form.bloodGroup === group}
                    className={cn(
                      "h-11 rounded-xl border font-display text-base font-bold transition duration-200",
                      form.bloodGroup === group
                        ? "border-crimson bg-crimson text-white shadow-[0_10px_20px_-12px_rgba(201,32,60,0.9)]"
                        : "border-line bg-white text-ink/65 hover:border-crimson/35 hover:text-oxblood",
                    )}
                  >
                    {group}
                  </button>
                ))}
              </div>
              {errors.bloodGroup ? (
                <p className="field-error" data-field-error="true">{errors.bloodGroup}</p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="request-date" className="field-label">
                Date blood is needed
              </label>
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted/70" aria-hidden />
                <input
                  id="request-date"
                  type="date"
                  value={form.donationDate}
                  min={mode === "create" ? todayInputValue() : undefined}
                  onChange={(event) => updateField("donationDate", event.target.value)}
                  className={cn("input pl-11", errors.donationDate && "input-error")}
                  aria-invalid={Boolean(errors.donationDate)}
                />
              </div>
              {errors.donationDate ? (
                <p className="field-error" data-field-error="true">{errors.donationDate}</p>
              ) : (
                <p className="field-hint">The date the donor should attend the hospital.</p>
              )}
            </div>

            <div>
              <label htmlFor="request-time" className="field-label">
                Preferred time
              </label>
              <div className="relative">
                <Clock3 className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted/70" aria-hidden />
                <input
                  id="request-time"
                  type="time"
                  value={form.donationTime}
                  onChange={(event) => updateField("donationTime", event.target.value)}
                  className={cn("input pl-11", errors.donationTime && "input-error")}
                  aria-invalid={Boolean(errors.donationTime)}
                />
              </div>
              {errors.donationTime ? (
                <p className="field-error" data-field-error="true">{errors.donationTime}</p>
              ) : (
                <p className="field-hint">Ask the hospital blood bank which slot they prefer.</p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="card-surface p-5 sm:p-7">
        <div className="mb-6 flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-sage-soft text-sage">
            <Hospital className="size-[18px]" aria-hidden />
          </span>
          <div>
            <h2 className="font-display text-[1.5rem] leading-tight text-oxblood">Where should the donor go?</h2>
            <p className="mt-1 text-xs leading-5 text-muted">
              This stays private — only signed-in members can see the hospital and full address.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="request-district" className="field-label">
              District
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted/70" aria-hidden />
              <select
                id="request-district"
                value={form.recipientDistrict}
                onChange={(event) => updateField("recipientDistrict", event.target.value)}
                className={cn("input appearance-none pl-11 pr-9", errors.recipientDistrict && "input-error")}
                aria-invalid={Boolean(errors.recipientDistrict)}
              >
                <option value="">Select district</option>
                {districts.map((district) => (
                  <option key={district.id} value={district.name}>
                    {district.name}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-muted">▾</span>
            </div>
            {errors.recipientDistrict ? (
              <p className="field-error" data-field-error="true">{errors.recipientDistrict}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="request-upazila" className="field-label">
              Upazila / Thana
            </label>
            <div className="relative">
              <select
                id="request-upazila"
                value={form.recipientUpazila}
                onChange={(event) => updateField("recipientUpazila", event.target.value)}
                disabled={!form.recipientDistrict}
                className={cn("input appearance-none pr-9", errors.recipientUpazila && "input-error")}
                aria-invalid={Boolean(errors.recipientUpazila)}
              >
                <option value="">{form.recipientDistrict ? "Select upazila" : "Choose a district first"}</option>
                {upazilas.map((upazila) => (
                  <option key={upazila.id} value={upazila.name}>
                    {upazila.name}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-muted">▾</span>
            </div>
            {errors.recipientUpazila ? (
              <p className="field-error" data-field-error="true">{errors.recipientUpazila}</p>
            ) : null}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="request-hospital" className="field-label">
              Hospital / clinic name
            </label>
            <div className="relative">
              <Hospital className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted/70" aria-hidden />
              <input
                id="request-hospital"
                type="text"
                value={form.hospitalName}
                onChange={(event) => updateField("hospitalName", event.target.value)}
                placeholder="e.g. Dhaka Medical College Hospital"
                maxLength={160}
                className={cn("input pl-11", errors.hospitalName && "input-error")}
                aria-invalid={Boolean(errors.hospitalName)}
              />
            </div>
            {errors.hospitalName ? (
              <p className="field-error" data-field-error="true">{errors.hospitalName}</p>
            ) : null}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="request-address" className="field-label">
              Full address (ward, floor, road, landmark)
            </label>
            <textarea
              id="request-address"
              rows={3}
              value={form.fullAddress}
              onChange={(event) => updateField("fullAddress", event.target.value)}
              placeholder="e.g. Blood Transfusion Department, 3rd floor, Emergency Building, Dhaka Medical College, Bakshibazar"
              maxLength={240}
              className={cn("input resize-y", errors.fullAddress && "input-error")}
              aria-invalid={Boolean(errors.fullAddress)}
            />
            {errors.fullAddress ? (
              <p className="field-error" data-field-error="true">{errors.fullAddress}</p>
            ) : (
              <p className="field-hint">Include the ward or cabin and a nearby landmark so the donor doesn&apos;t get lost.</p>
            )}
          </div>
        </div>
      </section>

      <section className="card-surface p-5 sm:p-7">
        <div className="mb-6 flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <MessageSquareText className="size-[18px]" aria-hidden />
          </span>
          <div>
            <h2 className="font-display text-[1.5rem] leading-tight text-oxblood">Tell donors the story</h2>
            <p className="mt-1 text-xs leading-5 text-muted">
              A few honest lines about the patient and the situation help donors respond with confidence.
            </p>
          </div>
        </div>

        <div>
          <label htmlFor="request-message" className="field-label">
            Request message
          </label>
          <textarea
            id="request-message"
            rows={5}
            value={form.requestMessage}
            onChange={(event) => updateField("requestMessage", event.target.value)}
            placeholder="e.g. My aunt is scheduled for surgery on Friday morning and the hospital has asked us to arrange one unit of O-negative blood. She is in Ward 4, Bed 12. Please come to the 3rd floor blood transfusion desk."
            maxLength={1500}
            className={cn("input resize-y", errors.requestMessage && "input-error")}
            aria-invalid={Boolean(errors.requestMessage)}
          />
          <div className="mt-1.5 flex flex-wrap items-start justify-between gap-2">
            {errors.requestMessage ? (
              <p className="field-error mt-0" data-field-error="true">{errors.requestMessage}</p>
            ) : (
              <p className="field-hint">Minimum 10 characters. Avoid sharing sensitive medical records publicly.</p>
            )}
            <p
              className={cn(
                "text-[11px] font-bold tabular-nums",
                form.requestMessage.length > 1400 ? "text-amber-700" : "text-muted",
              )}
            >
              {form.requestMessage.length} / 1500
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-line bg-paper/70 px-4 py-3.5 text-xs leading-6 text-muted">
          <Info className="mt-0.5 size-4 shrink-0 text-crimson" aria-hidden />
          <p>
            New requests start as <span className="font-extrabold text-oxblood">Pending</span> and appear on the
            public feed without your email or the full address. Signed-in members can open the full details and
            pledge to donate. {mode === "edit" ? "Donation status changes are handled from My donation requests." : ""}
          </p>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link href={cancelHref} className="btn btn-md btn-ghost">
          <X className="size-4" aria-hidden />
          Cancel
        </Link>
        <button type="submit" disabled={submitting} className="btn btn-lg btn-primary group sm:min-w-56">
          {submitting ? <Spinner className="size-[18px]" /> : <Send className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />}
          {submitting
            ? mode === "create"
              ? "Publishing your request…"
              : "Saving changes…"
            : mode === "create"
              ? "Publish donation request"
              : "Save changes"}
        </button>
      </div>
    </form>
  );
}
