"use client";

import {
  AlertCircle,
  BadgeCheck,
  CalendarDays,
  Camera,
  CheckCircle2,
  Droplet,
  Lock,
  Mail,
  MapPin,
  Pencil,
  Save,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useAuth } from "@/components/auth-provider";
import { useToast } from "@/components/toast-provider";
import {
  AccountStatusBadge,
  Avatar,
  BloodBadge,
  PageIntro,
  RoleBadge,
  Spinner,
} from "@/components/ui";
import { api } from "@/lib/api";
import { districts, getUpazilas } from "@/lib/bangladesh-geo";
import { BLOOD_GROUPS } from "@/lib/constants";
import { formatDonationDate } from "@/lib/format";
import { cn, extractErrorMessage } from "@/lib/utils";
import type { BloodGroup, User } from "@/types";

interface ProfileForm {
  name: string;
  avatar: string;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
}

function fallbackAvatar(name: string) {
  return `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(name || "PulseLink Donor")}&backgroundColor=c9203c,3d1018,2f6f5e`;
}

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<ProfileForm>(() => ({
    name: user?.name ?? "",
    avatar: user?.avatar ?? "",
    bloodGroup: user?.bloodGroup ?? "O+",
    district: user?.district ?? "",
    upazila: user?.upazila ?? "",
  }));
  const [errors, setErrors] = useState<Partial<Record<keyof ProfileForm, string>>>({});
  const [formError, setFormError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing && user) {
      setForm({
        name: user.name,
        avatar: user.avatar,
        bloodGroup: user.bloodGroup,
        district: user.district,
        upazila: user.upazila,
      });
    }
  }, [editing, user]);

  if (!user) return null;

  const upazilas = getUpazilas(form.district);

  const updateField = <K extends keyof ProfileForm>(field: K, value: ProfileForm[K]) => {
    setForm((current) => {
      const next = { ...current, [field]: value };
      if (field === "district") next.upazila = "";
      return next;
    });
    setErrors((current) => ({
      ...current,
      [field]: undefined,
      ...(field === "district" ? { upazila: undefined } : {}),
    }));
    if (formError) setFormError("");
  };

  const startEditing = () => {
    setForm({
      name: user.name,
      avatar: user.avatar,
      bloodGroup: user.bloodGroup,
      district: user.district,
      upazila: user.upazila,
    });
    setErrors({});
    setFormError("");
    setUploadError("");
    setEditing(true);
  };

  const cancelEditing = () => {
    if (saving) return;
    setEditing(false);
    setErrors({});
    setFormError("");
    setUploadError("");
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
            ? "Photo uploads aren't configured on this deployment yet. Add IMGBB_API_KEY to the frontend server environment."
            : payload.message || "We couldn't upload that photo. Try again.",
        );
        return;
      }
      updateField("avatar", payload.data.url);
      toast("New photo uploaded — save your changes to keep it.", "success");
    } catch {
      setUploadError("The upload was interrupted. Check your connection and try again.");
    } finally {
      setUploading(false);
    }
  };

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof ProfileForm, string>> = {};
    if (form.name.trim().length < 2) nextErrors.name = "Please enter your full name.";
    if (form.district.trim().length < 2) nextErrors.district = "Choose your district.";
    if (form.upazila.trim().length < 2) nextErrors.upazila = "Choose your upazila.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError("");
    if (!validate()) return;

    setSaving(true);
    try {
      const data = await api.patch<{ user: User }>("/auth/me", {
        name: form.name.trim(),
        avatar: form.avatar || fallbackAvatar(form.name),
        bloodGroup: form.bloodGroup,
        district: form.district,
        upazila: form.upazila,
      });
      updateUser(data.user);
      setEditing(false);
      toast("Profile updated. Your new details are live across PulseLink.", "success");
    } catch (error) {
      setFormError(extractErrorMessage(error, "We couldn't save your profile. Please try again."));
    } finally {
      setSaving(false);
    }
  };

  const memberSince = formatDonationDate(user.createdAt);
  const activeStatus = user.status === "active";

  return (
    <>
      <PageIntro
        eyebrow="My profile"
        title="Your donor profile."
        description="Keep your blood group and area current so patients nearby can find the right match. Your email is your sign-in identity and stays fixed for the life of the account."
        action={
          !editing ? (
            <button type="button" onClick={startEditing} className="btn btn-md btn-primary">
              <Pencil className="size-4" aria-hidden />
              Edit profile
            </button>
          ) : (
            <span className="chip border-crimson/20 bg-rose text-crimson">
              <Pencil className="size-3.5" aria-hidden />
              Editing your profile
            </span>
          )
        }
      />

      <div className="mt-7 grid grid-cols-1 gap-6 xl:grid-cols-[0.88fr_1.12fr] xl:items-start">
        <aside className="space-y-5">
          <article className="relative overflow-hidden rounded-[2rem] bg-[radial-gradient(circle_at_15%_10%,#701b29_0%,#3d1018_48%,#27090e_100%)] p-6 text-cream shadow-lift sm:p-7">
            <div className="surface-dots pointer-events-none absolute inset-0 opacity-50" aria-hidden />
            <div className="pointer-events-none absolute -right-20 -top-20 size-56 rounded-full bg-crimson/35 blur-3xl" aria-hidden />
            <div className="relative flex flex-col items-center text-center">
              <div className="relative">
                <Avatar src={user.avatar} name={user.name} className="size-24 text-2xl ring-4 ring-white/15" />
                <span className="absolute -bottom-1 -right-1 flex size-8 items-center justify-center rounded-full border-2 border-oxblood bg-coral text-oxblood-deep">
                  <BadgeCheck className="size-4" aria-hidden />
                </span>
              </div>
              <p className="mt-5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-coral">
                {user.role === "donor" ? "PulseLink donor" : user.role === "volunteer" ? "PulseLink volunteer" : "PulseLink admin"}
              </p>
              <h2 className="mt-1.5 font-display text-[1.9rem] leading-tight text-cream">{user.name}</h2>
              <p className="mt-1 break-all text-xs font-semibold text-rose/60">{user.email}</p>

              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <RoleBadge role={user.role} className="border-white/10 bg-white/10 text-cream" />
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-extrabold capitalize",
                    activeStatus
                      ? "border-emerald-300/20 bg-emerald-400/10 text-emerald-200"
                      : "border-red-300/25 bg-red-500/15 text-red-200",
                  )}
                >
                  <span className={cn("size-1.5 rounded-full", activeStatus ? "bg-emerald-400" : "bg-red-400")} aria-hidden />
                  {user.status}
                </span>
              </div>

              <div className="mt-7 grid w-full grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-3 py-3.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-rose/50">Blood group</p>
                  <div className="mt-2 flex items-center justify-center gap-2">
                    <Droplet className="size-4 text-coral" aria-hidden />
                    <span className="font-display text-2xl leading-none text-cream">{user.bloodGroup}</span>
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-3 py-3.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-rose/50">Member since</p>
                  <div className="mt-2 flex items-center justify-center gap-2">
                    <CalendarDays className="size-4 text-coral" aria-hidden />
                    <span className="text-sm font-extrabold text-cream">{memberSince}</span>
                  </div>
                </div>
              </div>

              <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-rose/55">
                <MapPin className="size-3.5 text-coral" aria-hidden />
                {user.upazila}, {user.district}
              </p>
            </div>
          </article>

          <div className="card-surface p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-sage-soft text-sage">
                <ShieldCheck className="size-4" aria-hidden />
              </span>
              <h2 className="font-sans text-sm font-extrabold text-oxblood">Why keep this current?</h2>
            </div>
            <ul className="mt-4 space-y-3 text-[13px] leading-6 text-muted">
              <li className="flex gap-2.5">
                <CheckCircle2 className="mt-1 size-3.5 shrink-0 text-sage" aria-hidden />
                Donor search matches on your <span className="font-bold text-oxblood">blood group</span> and your{" "}
                <span className="font-bold text-oxblood">district / upazila</span>.
              </li>
              <li className="flex gap-2.5">
                <CheckCircle2 className="mt-1 size-3.5 shrink-0 text-sage" aria-hidden />
                Moving to a new area? Update your upazila so nearby requests reach you first.
              </li>
              <li className="flex gap-2.5">
                <CheckCircle2 className="mt-1 size-3.5 shrink-0 text-sage" aria-hidden />
                Only active accounts appear in donor search and can pledge to donate.
              </li>
            </ul>
          </div>
        </aside>

        <section className="card-surface p-5 sm:p-7">
          {editing ? (
            <form onSubmit={onSubmit} noValidate>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-[1.6rem] leading-tight text-oxblood">Edit your details</h2>
                  <p className="mt-1 text-xs leading-5 text-muted">
                    Changes go live the moment you save. Your email stays read-only.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={cancelEditing}
                  disabled={saving}
                  className="flex size-9 shrink-0 items-center justify-center rounded-full border border-line bg-white text-muted transition hover:border-oxblood/30 hover:text-oxblood disabled:opacity-50"
                  aria-label="Cancel editing"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </div>

              {formError ? (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold leading-6 text-red-700"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                  {formError}
                </div>
              ) : null}

              <div className="mt-6 space-y-6">
                <div className="flex flex-col gap-4 rounded-2xl border border-line/80 bg-paper/60 p-4 sm:flex-row sm:items-center">
                  <div className="relative shrink-0">
                    <Avatar
                      key={form.avatar || "fallback"}
                      src={form.avatar || undefined}
                      name={form.name || user.name}
                      className="size-20 text-xl ring-4 ring-white"
                    />
                    {uploading ? (
                      <span className="absolute inset-0 flex items-center justify-center rounded-full bg-oxblood/60 text-white">
                        <Spinner className="size-5" />
                      </span>
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink/55">Profile photo</p>
                    <p className="mt-1 text-xs leading-5 text-muted">
                      Upload a clear face photo (JPG, PNG or WEBP, up to 5 MB) or keep a letter avatar. Photos are
                      stored on ImageBB.
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="sr-only"
                      onChange={(event) => void onFileChange(event)}
                      aria-label="Upload new profile photo"
                    />
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading || saving}
                        className="btn btn-sm btn-outline"
                      >
                        {uploading ? <Spinner className="size-3.5" /> : <Camera className="size-3.5" aria-hidden />}
                        {uploading ? "Uploading…" : form.avatar ? "Change photo" : "Upload photo"}
                      </button>
                      {form.avatar ? (
                        <button
                          type="button"
                          onClick={() => {
                            updateField("avatar", fallbackAvatar(form.name));
                            setUploadError("");
                          }}
                          disabled={uploading || saving}
                          className="btn btn-sm btn-ghost"
                        >
                          Use initials instead
                        </button>
                      ) : null}
                    </div>
                    {uploadError ? (
                      <p className="mt-2.5 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-semibold leading-5 text-amber-800">
                        <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                        {uploadError}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div>
                  <label htmlFor="profile-name" className="field-label">
                    Full name
                  </label>
                  <div className="relative">
                    <UserRound className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted/70" aria-hidden />
                    <input
                      id="profile-name"
                      type="text"
                      autoComplete="name"
                      value={form.name}
                      onChange={(event) => updateField("name", event.target.value)}
                      maxLength={80}
                      className={cn("input pl-11", errors.name && "input-error")}
                      aria-invalid={Boolean(errors.name)}
                    />
                  </div>
                  {errors.name ? <p className="field-error">{errors.name}</p> : null}
                </div>

                <div>
                  <label htmlFor="profile-email" className="field-label">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted/60" aria-hidden />
                    <input
                      id="profile-email"
                      type="email"
                      value={user.email}
                      readOnly
                      disabled
                      aria-describedby="profile-email-hint"
                      className="input cursor-not-allowed pl-11 pr-11"
                    />
                    <Lock className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted/60" aria-hidden />
                  </div>
                  <p id="profile-email-hint" className="field-hint flex items-center gap-1.5">
                    <Lock className="size-3" aria-hidden />
                    Email is permanent and can never be edited — it identifies all your requests and pledges.
                  </p>
                </div>

                <div>
                  <span className="field-label" id="profile-blood-label">
                    Blood group
                  </span>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-8" role="group" aria-labelledby="profile-blood-label">
                    {BLOOD_GROUPS.map((group) => (
                      <button
                        key={group}
                        type="button"
                        onClick={() => updateField("bloodGroup", group)}
                        aria-pressed={form.bloodGroup === group}
                        className={cn(
                          "flex h-12 items-center justify-center rounded-2xl border font-display text-base font-bold transition duration-200",
                          form.bloodGroup === group
                            ? "border-crimson bg-rose text-crimson shadow-[inset_0_0_0_1px_rgba(201,32,60,0.35)]"
                            : "border-line bg-white text-ink/65 hover:border-crimson/35 hover:text-oxblood",
                        )}
                      >
                        {group}
                      </button>
                    ))}
                  </div>
                  <p className="field-hint">Update this if you were matched with a different group later.</p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="profile-district" className="field-label">
                      District
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted/70" aria-hidden />
                      <select
                        id="profile-district"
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
                      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-muted">▾</span>
                    </div>
                    {errors.district ? <p className="field-error">{errors.district}</p> : null}
                  </div>

                  <div>
                    <label htmlFor="profile-upazila" className="field-label">
                      Upazila / Thana
                    </label>
                    <div className="relative">
                      <select
                        id="profile-upazila"
                        value={form.upazila}
                        onChange={(event) => updateField("upazila", event.target.value)}
                        disabled={!form.district}
                        className={cn("input appearance-none pr-9", errors.upazila && "input-error")}
                        aria-invalid={Boolean(errors.upazila)}
                      >
                        <option value="">{form.district ? "Select upazila" : "Choose a district first"}</option>
                        {upazilas.map((upazila) => (
                          <option key={upazila.id} value={upazila.name}>
                            {upazila.name}
                          </option>
                        ))}
                      </select>
                      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-muted">▾</span>
                    </div>
                    {errors.upazila ? <p className="field-error">{errors.upazila}</p> : null}
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-line/70 pt-5 sm:flex-row sm:items-center sm:justify-end">
                <button type="button" onClick={cancelEditing} disabled={saving} className="btn btn-md btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={saving || uploading} className="btn btn-md btn-primary sm:min-w-44">
                  {saving ? <Spinner /> : <Save className="size-4" aria-hidden />}
                  {saving ? "Saving changes…" : "Save changes"}
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <h2 className="font-display text-[1.6rem] leading-tight text-oxblood">Account details</h2>
                  <p className="mt-1 text-xs leading-5 text-muted">
                    This is how other members see you on requests, donor search and pledges.
                  </p>
                </div>
                <button type="button" onClick={startEditing} className="btn btn-sm btn-outline shrink-0">
                  <Pencil className="size-3.5" aria-hidden />
                  Edit
                </button>
              </div>

              <dl className="mt-6 divide-y divide-line/70">
                <DetailRow icon={UserRound} label="Full name" value={user.name} />
                <DetailRow
                  icon={Mail}
                  label="Email address"
                  value={user.email}
                  hint="Permanent — can't be edited"
                  locked
                />
                <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <dt className="flex items-center gap-2.5 text-xs font-extrabold uppercase tracking-[0.1em] text-muted">
                    <span className="flex size-8 items-center justify-center rounded-xl bg-rose text-crimson">
                      <Droplet className="size-3.5" aria-hidden />
                    </span>
                    Blood group
                  </dt>
                  <dd className="pl-[2.6rem] sm:pl-0">
                    <BloodBadge group={user.bloodGroup} size="sm" />
                  </dd>
                </div>
                <DetailRow icon={MapPin} label="District" value={user.district} />
                <DetailRow icon={MapPin} label="Upazila / Thana" value={user.upazila} />
                <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <dt className="flex items-center gap-2.5 text-xs font-extrabold uppercase tracking-[0.1em] text-muted">
                    <span className="flex size-8 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                      <ShieldCheck className="size-3.5" aria-hidden />
                    </span>
                    Role &amp; status
                  </dt>
                  <dd className="flex flex-wrap items-center gap-2 pl-[2.6rem] sm:pl-0">
                    <RoleBadge role={user.role} />
                    <AccountStatusBadge status={user.status} />
                  </dd>
                </div>
                <DetailRow icon={CalendarDays} label="Member since" value={memberSince} />
              </dl>

              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-line bg-paper/70 px-4 py-3.5 text-xs leading-6 text-muted">
                <Lock className="mt-0.5 size-4 shrink-0 text-crimson" aria-hidden />
                <p>
                  Need to change your email or role? Email changes are disabled for everyone&apos;s security. An
                  admin can promote your role to volunteer or admin from the All users page.
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
  hint,
  locked,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
  hint?: string;
  locked?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
      <dt className="flex items-center gap-2.5 text-xs font-extrabold uppercase tracking-[0.1em] text-muted">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-rose text-crimson">
          <Icon className="size-3.5" aria-hidden />
        </span>
        {label}
      </dt>
      <dd className="pl-[2.6rem] text-left sm:pl-0 sm:text-right">
        <span className="break-all text-sm font-extrabold text-oxblood">{value}</span>
        {locked ? (
          <span className="mt-0.5 flex items-center gap-1.5 text-[11px] font-semibold text-muted sm:justify-end">
            <Lock className="size-3" aria-hidden />
            {hint}
          </span>
        ) : hint ? (
          <span className="mt-0.5 block text-[11px] font-semibold text-muted">{hint}</span>
        ) : null}
      </dd>
    </div>
  );
}
