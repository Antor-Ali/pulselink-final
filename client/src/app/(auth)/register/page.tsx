"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Trash2,
  UserRound,
} from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { AuthArt } from "@/components/auth-art";
import { useAuth } from "@/components/auth-provider";
import { Brand } from "@/components/brand";
import { useToast } from "@/components/toast-provider";
import { Avatar, Spinner } from "@/components/ui";
import { districts, getUpazilas } from "@/lib/bangladesh-geo";
import { BLOOD_GROUPS } from "@/lib/constants";
import { cn, extractErrorMessage } from "@/lib/utils";
import type { BloodGroup } from "@/types";

interface RegisterFormState {
  name: string;
  email: string;
  avatar: string;
  bloodGroup: BloodGroup | "";
  district: string;
  upazila: string;
  password: string;
  confirmPassword: string;
}

type FieldErrors = Partial<Record<keyof RegisterFormState, string>>;

const INITIAL_FORM: RegisterFormState = {
  name: "",
  email: "",
  avatar: "",
  bloodGroup: "",
  district: "",
  upazila: "",
  password: "",
  confirmPassword: "",
};

const PASSWORD_RULES = [
  { label: "At least 6 characters", test: (value: string) => value.length >= 6 },
  { label: "One letter", test: (value: string) => /[A-Za-z]/.test(value) },
  { label: "One number", test: (value: string) => /\d/.test(value) },
];

export default function RegisterPage() {
  const router = useRouter();
  const { register, user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<RegisterFormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const upazilas = getUpazilas(form.district);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace("/dashboard");
    }
  }, [authLoading, user, router]);

  const updateField = <K extends keyof RegisterFormState>(field: K, value: RegisterFormState[K]) => {
    setForm((current) => {
      const next = { ...current, [field]: value };
      if (field === "district") next.upazila = "";
      return next;
    });
    setErrors((current) => ({ ...current, [field]: undefined, ...(field === "district" ? { upazila: undefined } : {}) }));
    if (formError) setFormError("");
  };

  const onFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploadError("");
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      setUploadError("Choose a JPG, PNG, WEBP or GIF image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("That image is over 5 MB. Pick a smaller one.");
      return;
    }

    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      const response = await fetch("/api/upload", { method: "POST", body });
      const payload = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
        data?: { url?: string };
      };
      if (!response.ok || !payload.success || !payload.data?.url) {
        setUploadError(
          response.status === 503
            ? "Photo uploads aren't switched on here yet — you can still join with a letter avatar."
            : payload.message || "We couldn't upload that photo. Try again or skip it.",
        );
        return;
      }
      updateField("avatar", payload.data.url);
      toast("Photo uploaded — looking sharp.", "success");
    } catch {
      setUploadError("The upload was interrupted. Check your connection and try again.");
    } finally {
      setUploading(false);
    }
  };

  const validate = () => {
    const nextErrors: FieldErrors = {};
    if (form.name.trim().length < 2) nextErrors.name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = "Enter a valid email address.";
    if (!form.bloodGroup) nextErrors.bloodGroup = "Choose your blood group.";
    if (!form.district) nextErrors.district = "Choose your district.";
    if (!form.upazila) nextErrors.upazila = "Choose your upazila.";
    if (form.password.length < 6) nextErrors.password = "Use at least 6 characters.";
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      nextErrors.password = "Mix at least one letter and one number.";
    }
    if (form.confirmPassword !== form.password) nextErrors.confirmPassword = "Passwords do not match.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError("");
    if (!validate()) return;
    if (!form.bloodGroup) return;

    setSubmitting(true);
    try {
      const created = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        ...(form.avatar ? { avatar: form.avatar } : {}),
        bloodGroup: form.bloodGroup,
        district: form.district,
        upazila: form.upazila,
      });
      toast(`Welcome to PulseLink, ${created.name.split(" ")[0]}!`, "success");
      const next = new URLSearchParams(window.location.search).get("next");
      router.replace(next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
    } catch (error) {
      const message = extractErrorMessage(error, "We couldn't create your account. Please try again.");
      setFormError(message);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 min-h-screen lg:grid-cols-[1.06fr_0.94fr]">
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-14 xl:px-20">
        <div className="flex items-center justify-between">
          <Brand />
          <Link href="/" className="text-xs font-bold text-muted transition hover:text-oxblood">
            ← Back to home
          </Link>
        </div>

        <div className="flex flex-1 items-start justify-center py-8 sm:py-10">
          <div className="w-full max-w-[600px] animate-fade-up">
            <p className="eyebrow">
              <span className="size-1.5 rounded-full bg-crimson" aria-hidden />
              Join the network
            </p>
            <h1 className="mt-4 font-display text-[2.3rem] leading-[1.05] tracking-[-0.035em] text-oxblood sm:text-[2.75rem]">
              Become a PulseLink donor.
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-7 text-muted">
              Two minutes now means someone nearby can find you on the day they need a match. You choose
              which requests to answer — nothing is ever auto-assigned.
            </p>

            {formError ? (
              <div
                role="alert"
                className="mt-6 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold leading-6 text-red-700"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                {formError}
              </div>
            ) : null}

            <form onSubmit={onSubmit} noValidate className="mt-7 space-y-6">
              <section className="rounded-[1.75rem] border border-line/80 bg-cream p-5 shadow-card sm:p-6">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-sans text-[11px] font-extrabold uppercase tracking-[0.16em] text-crimson">
                      Step 1 · About you
                    </h2>
                    <p className="mt-1 text-sm font-bold text-oxblood">Your photo and name</p>
                  </div>
                  <span className="chip">Donor account</span>
                </div>

                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                  <div className="flex flex-col items-center gap-2">
                    <div className="relative">
                      <Avatar
                        key={form.avatar || "placeholder"}
                        src={form.avatar || undefined}
                        name={form.name.trim() || "New Donor"}
                        className="size-[5.5rem] text-xl ring-4 ring-rose"
                      />
                      {uploading ? (
                        <span className="absolute inset-0 flex items-center justify-center rounded-full bg-oxblood/60 text-white">
                          <Loader2 className="size-5 animate-spin" aria-hidden />
                        </span>
                      ) : null}
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="sr-only"
                      onChange={(event) => void onFileChange(event)}
                      aria-label="Upload profile photo"
                    />
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-extrabold text-oxblood transition hover:border-crimson/35 hover:bg-rose disabled:opacity-50"
                      >
                        <Camera className="size-3.5" aria-hidden />
                        {form.avatar ? "Change" : "Add photo"}
                      </button>
                      {form.avatar ? (
                        <button
                          type="button"
                          onClick={() => {
                            updateField("avatar", "");
                            setUploadError("");
                          }}
                          className="inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-[11px] font-bold text-muted transition hover:text-red-600"
                        >
                          <Trash2 className="size-3.5" aria-hidden />
                          Remove
                        </button>
                      ) : null}
                    </div>
                    <p className="max-w-[9.5rem] text-center text-[10px] leading-4 text-muted">
                      Optional · JPG, PNG or WEBP up to 5 MB
                    </p>
                  </div>

                  <div className="min-w-0 flex-1 space-y-4">
                    <div>
                      <label htmlFor="register-name" className="field-label">
                        Full name
                      </label>
                      <div className="relative">
                        <UserRound
                          className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted/70"
                          aria-hidden
                        />
                        <input
                          id="register-name"
                          type="text"
                          autoComplete="name"
                          value={form.name}
                          onChange={(event) => updateField("name", event.target.value)}
                          placeholder="e.g. Tanvir Ahmed"
                          className={cn("input pl-11", errors.name && "input-error")}
                          aria-invalid={Boolean(errors.name)}
                        />
                      </div>
                      {errors.name ? <p className="field-error">{errors.name}</p> : null}
                    </div>

                    <div>
                      <label htmlFor="register-email" className="field-label">
                        Email address
                      </label>
                      <div className="relative">
                        <Mail
                          className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted/70"
                          aria-hidden
                        />
                        <input
                          id="register-email"
                          type="email"
                          autoComplete="email"
                          value={form.email}
                          onChange={(event) => updateField("email", event.target.value)}
                          placeholder="you@example.com"
                          className={cn("input pl-11", errors.email && "input-error")}
                          aria-invalid={Boolean(errors.email)}
                        />
                      </div>
                      {errors.email ? (
                        <p className="field-error">{errors.email}</p>
                      ) : (
                        <p className="field-hint">This becomes your login and can never be changed later.</p>
                      )}
                    </div>
                  </div>
                </div>

                {uploadError ? (
                  <p className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs font-semibold leading-5 text-amber-800">
                    <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                    {uploadError}
                  </p>
                ) : null}
              </section>

              <section className="rounded-[1.75rem] border border-line/80 bg-cream p-5 shadow-card sm:p-6">
                <div className="mb-5">
                  <h2 className="font-sans text-[11px] font-extrabold uppercase tracking-[0.16em] text-crimson">
                    Step 2 · Donor details
                  </h2>
                  <p className="mt-1 text-sm font-bold text-oxblood">Where you are and what you can give</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="field-label" id="blood-group-label">
                      Blood group
                    </span>
                    <div
                      className="grid grid-cols-4 gap-2 sm:grid-cols-8"
                      role="group"
                      aria-labelledby="blood-group-label"
                    >
                      {BLOOD_GROUPS.map((group) => (
                        <button
                          key={group}
                          type="button"
                          onClick={() => updateField("bloodGroup", group)}
                          aria-pressed={form.bloodGroup === group}
                          className={cn(
                            "flex h-12 flex-col items-center justify-center rounded-2xl border font-display text-base font-bold transition duration-200",
                            form.bloodGroup === group
                              ? "border-crimson bg-rose text-crimson shadow-[inset_0_0_0_1px_rgba(201,32,60,0.35)]"
                              : "border-line bg-white text-ink/65 hover:border-crimson/35 hover:text-oxblood",
                          )}
                        >
                          {group}
                        </button>
                      ))}
                    </div>
                    {errors.bloodGroup ? (
                      <p className="field-error">{errors.bloodGroup}</p>
                    ) : (
                      <p className="field-hint">Not sure? Pick the group on your donor card or last blood test.</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="register-district" className="field-label">
                        District
                      </label>
                      <div className="relative">
                        <MapPin
                          className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted/70"
                          aria-hidden
                        />
                        <select
                          id="register-district"
                          value={form.district}
                          onChange={(event) => updateField("district", event.target.value)}
                          className={cn("input appearance-none pl-11 pr-9", errors.district && "input-error")}
                          aria-invalid={Boolean(errors.district)}
                        >
                          <option value="">Select district</option>
                          {districts.map((district) => (
                            <option key={district.id} value={district.name}>
                              {district.name}
                            </option>
                          ))}
                        </select>
                        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-muted">
                          ▾
                        </span>
                      </div>
                      {errors.district ? <p className="field-error">{errors.district}</p> : null}
                    </div>

                    <div>
                      <label htmlFor="register-upazila" className="field-label">
                        Upazila / Thana
                      </label>
                      <div className="relative">
                        <select
                          id="register-upazila"
                          value={form.upazila}
                          onChange={(event) => updateField("upazila", event.target.value)}
                          disabled={!form.district}
                          className={cn(
                            "input appearance-none pr-9",
                            errors.upazila && "input-error",
                          )}
                          aria-invalid={Boolean(errors.upazila)}
                        >
                          <option value="">{form.district ? "Select upazila" : "Choose a district first"}</option>
                          {upazilas.map((upazila) => (
                            <option key={upazila.id} value={upazila.name}>
                              {upazila.name}
                            </option>
                          ))}
                        </select>
                        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-muted">
                          ▾
                        </span>
                      </div>
                      {errors.upazila ? <p className="field-error">{errors.upazila}</p> : null}
                    </div>
                  </div>
                </div>
              </section>

              <section className="rounded-[1.75rem] border border-line/80 bg-cream p-5 shadow-card sm:p-6">
                <div className="mb-5">
                  <h2 className="font-sans text-[11px] font-extrabold uppercase tracking-[0.16em] text-crimson">
                    Step 3 · Secure your account
                  </h2>
                  <p className="mt-1 text-sm font-bold text-oxblood">Choose a password you don&apos;t use elsewhere</p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="register-password" className="field-label">
                      Password
                    </label>
                    <div className="relative">
                      <Lock
                        className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted/70"
                        aria-hidden
                      />
                      <input
                        id="register-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={form.password}
                        onChange={(event) => updateField("password", event.target.value)}
                        placeholder="At least 6 characters"
                        className={cn("input pl-11 pr-12", errors.password && "input-error")}
                        aria-invalid={Boolean(errors.password)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((value) => !value)}
                        className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted transition hover:bg-oxblood/5 hover:text-oxblood"
                        aria-label={showPassword ? "Hide passwords" : "Show passwords"}
                      >
                        {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                      </button>
                    </div>
                    {errors.password ? <p className="field-error">{errors.password}</p> : null}
                  </div>

                  <div>
                    <label htmlFor="register-confirm" className="field-label">
                      Confirm password
                    </label>
                    <div className="relative">
                      <Lock
                        className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted/70"
                        aria-hidden
                      />
                      <input
                        id="register-confirm"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={form.confirmPassword}
                        onChange={(event) => updateField("confirmPassword", event.target.value)}
                        placeholder="Repeat your password"
                        className={cn("input pl-11", errors.confirmPassword && "input-error")}
                        aria-invalid={Boolean(errors.confirmPassword)}
                      />
                    </div>
                    {errors.confirmPassword ? <p className="field-error">{errors.confirmPassword}</p> : null}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {PASSWORD_RULES.map((rule) => {
                    const passed = rule.test(form.password);
                    return (
                      <span
                        key={rule.label}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold transition",
                          passed
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-line bg-white text-muted",
                        )}
                      >
                        <CheckCircle2 className="size-3.5" aria-hidden />
                        {rule.label}
                      </span>
                    );
                  })}
                </div>
              </section>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-xs text-xs leading-5 text-muted">
                  By joining you agree to keep requests respectful and never charge for blood.
                </p>
                <button type="submit" disabled={submitting || uploading} className="btn btn-lg btn-primary group sm:min-w-52">
                  {submitting ? <Spinner className="size-[18px]" /> : null}
                  {submitting ? "Creating your account…" : "Create my donor account"}
                  {!submitting ? (
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                  ) : null}
                </button>
              </div>
            </form>

            <p className="mt-7 text-center text-sm text-muted">
              Already have an account?{" "}
              <Link href="/login" className="link-underline">
                Log in instead
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-[11px] font-semibold text-muted/70 lg:text-left">
          © {new Date().getFullYear()} PulseLink · Every drop finds its match.
        </p>
      </div>

      <div className="hidden p-4 lg:block">
        <div className="sticky top-4">
          <AuthArt variant="register" />
        </div>
      </div>
    </div>
  );
}
