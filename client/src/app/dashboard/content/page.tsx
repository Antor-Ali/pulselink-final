"use client";

import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Megaphone,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth-provider";
import { AccessDenied } from "@/components/dashboard/shared";
import { useToast } from "@/components/toast-provider";
import {
  ConfirmDialog,
  EmptyState,
  Modal,
  PageIntro,
  Skeleton,
  Spinner,
} from "@/components/ui";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { cn, extractErrorMessage } from "@/lib/utils";
import type { Announcement } from "@/types";

interface AnnouncementForm {
  title: string;
  message: string;
  published: boolean;
}

const EMPTY_FORM: AnnouncementForm = { title: "", message: "", published: true };
const TITLE_LIMIT = 100;
const MESSAGE_LIMIT = 300;

export default function HomepageContentPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const allowed = user?.role === "admin";

  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [form, setForm] = useState<AnnouncementForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof AnnouncementForm, string>>>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Announcement | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadAnnouncements = useCallback(async () => {
    if (!allowed) return;
    setLoading(true);
    setError("");
    try {
      const data = await api.get<{ announcements: Announcement[] }>("/announcements");
      setAnnouncements(data.announcements);
    } catch (err) {
      setError(extractErrorMessage(err, "We couldn't load homepage announcements."));
      setAnnouncements([]);
    } finally {
      setLoading(false);
    }
  }, [allowed]);

  useEffect(() => {
    void loadAnnouncements();
  }, [loadAnnouncements]);

  if (!user) return null;

  if (!allowed) {
    return (
      <AccessDenied
        title="Homepage content is for admins only"
        description="Only PulseLink admins can publish, edit, hide or remove the announcements shown on the public home page."
      />
    );
  }

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setFormError("");
    setEditorOpen(true);
  };

  const openEdit = (announcement: Announcement) => {
    setEditing(announcement);
    setForm({
      title: announcement.title,
      message: announcement.message,
      published: announcement.published,
    });
    setErrors({});
    setFormError("");
    setEditorOpen(true);
  };

  const closeEditor = () => {
    if (saving) return;
    setEditorOpen(false);
    setEditing(null);
    setErrors({});
    setFormError("");
  };

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof AnnouncementForm, string>> = {};
    if (form.title.trim().length < 3) nextErrors.title = "Give the announcement a short, clear title (3+ characters).";
    if (form.message.trim().length < 5) nextErrors.message = "Write a message of at least 5 characters.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError("");
    if (!validate()) return;

    const payload = {
      title: form.title.trim(),
      message: form.message.trim(),
      published: form.published,
    };

    setSaving(true);
    try {
      if (editing) {
        const data = await api.patch<{ announcement: Announcement }>(`/announcements/${editing._id}`, payload);
        setAnnouncements((current) =>
          current.map((item) => (item._id === editing._id ? data.announcement : item)),
        );
        toast("Announcement updated.", "success");
      } else {
        const data = await api.post<{ announcement: Announcement }>("/announcements", payload);
        setAnnouncements((current) => [data.announcement, ...current]);
        toast(
          payload.published
            ? "Announcement published to the home page."
            : "Announcement saved as a hidden draft.",
          "success",
        );
      }
      setEditorOpen(false);
      setEditing(null);
    } catch (err) {
      setFormError(extractErrorMessage(err, "We couldn't save that announcement. Please try again."));
    } finally {
      setSaving(false);
    }
  };

  const togglePublished = async (announcement: Announcement) => {
    const nextPublished = !announcement.published;
    setBusyId(announcement._id);
    try {
      const data = await api.patch<{ announcement: Announcement }>(`/announcements/${announcement._id}`, {
        published: nextPublished,
      });
      setAnnouncements((current) =>
        current.map((item) => (item._id === announcement._id ? data.announcement : item)),
      );
      toast(
        nextPublished
          ? `"${announcement.title}" is now visible on the home page.`
          : `"${announcement.title}" is hidden from the home page.`,
        "success",
      );
    } catch (err) {
      toast(extractErrorMessage(err, "We couldn't change visibility. Please try again."), "error");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setBusyId(deleteTarget._id);
    try {
      await api.delete(`/announcements/${deleteTarget._id}`);
      setAnnouncements((current) => current.filter((item) => item._id !== deleteTarget._id));
      toast("Announcement removed.", "success");
      setDeleteTarget(null);
    } catch (err) {
      toast(extractErrorMessage(err, "We couldn't remove that announcement. Please try again."), "error");
    } finally {
      setDeleting(false);
      setBusyId(null);
    }
  };

  const publishedCount = announcements.filter((item) => item.published).length;

  return (
    <>
      <PageIntro
        eyebrow="Admin · homepage content"
        title="What the community sees first."
        description="Publish short announcements — camp dates, urgent appeals, thank-yous — that appear in the home page notice strip. Only published announcements are public, and the newest published one is highlighted."
        action={
          <>
            <button
              type="button"
              onClick={() => void loadAnnouncements()}
              disabled={loading}
              className="btn btn-md btn-outline"
            >
              <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} aria-hidden />
              Refresh
            </button>
            <button type="button" onClick={openCreate} className="btn btn-md btn-primary">
              <Plus className="size-4" aria-hidden />
              New announcement
            </button>
          </>
        }
      />

      <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card-surface flex items-center gap-4 p-5">
          <span className="icon-tile bg-rose text-crimson">
            <Megaphone className="size-5" aria-hidden />
          </span>
          <div>
            <p className="font-display text-[2rem] font-semibold leading-none text-oxblood">{announcements.length}</p>
            <p className="mt-1.5 text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink/65">Total announcements</p>
          </div>
        </div>
        <div className="card-surface flex items-center gap-4 p-5">
          <span className="icon-tile bg-sage-soft text-sage">
            <Eye className="size-5" aria-hidden />
          </span>
          <div>
            <p className="font-display text-[2rem] font-semibold leading-none text-oxblood">{publishedCount}</p>
            <p className="mt-1.5 text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink/65">Live on home page</p>
          </div>
        </div>
        <div className="card-surface flex items-center gap-4 p-5">
          <span className="icon-tile bg-amber-50 text-amber-700">
            <EyeOff className="size-5" aria-hidden />
          </span>
          <div>
            <p className="font-display text-[2rem] font-semibold leading-none text-oxblood">
              {announcements.length - publishedCount}
            </p>
            <p className="mt-1.5 text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink/65">Hidden drafts</p>
          </div>
        </div>
      </div>

      <div className="mt-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="card-surface p-6">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-6 w-24 rounded-full" />
                  <Skeleton className="h-4 w-28" />
                </div>
                <Skeleton className="mt-5 h-6 w-3/4" />
                <Skeleton className="mt-3 h-4 w-full" />
                <Skeleton className="mt-2 h-4 w-5/6" />
                <div className="mt-6 flex gap-2">
                  <Skeleton className="h-9 w-24 rounded-full" />
                  <Skeleton className="h-9 w-20 rounded-full" />
                  <Skeleton className="h-9 w-20 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <EmptyState
            icon={AlertCircle}
            title="Announcements didn't load"
            description={error}
            action={
              <button type="button" onClick={() => void loadAnnouncements()} className="btn btn-md btn-primary">
                <RefreshCw className="size-4" aria-hidden />
                Try again
              </button>
            }
          />
        ) : announcements.length === 0 ? (
          <EmptyState
            icon={Megaphone}
            title="No announcements yet"
            description="Share a blood camp date, an urgent appeal or a thank-you note with everyone visiting the home page. Announcements are short, text-only and easy to hide later."
            action={
              <button type="button" onClick={openCreate} className="btn btn-md btn-primary">
                <Plus className="size-4" aria-hidden />
                Write the first announcement
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {announcements.map((announcement) => {
              const busy = busyId === announcement._id;
              return (
                <article
                  key={announcement._id}
                  className={cn(
                    "card-surface flex h-full flex-col p-5 transition sm:p-6",
                    !announcement.published && "bg-paper/50",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em]",
                        announcement.published
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-line bg-paper text-muted",
                      )}
                    >
                      {announcement.published ? (
                        <CheckCircle2 className="size-3" aria-hidden />
                      ) : (
                        <EyeOff className="size-3" aria-hidden />
                      )}
                      {announcement.published ? "Published" : "Hidden draft"}
                    </span>
                    <p className="text-right text-[10px] font-semibold leading-4 text-muted">
                      {formatDateTime(announcement.createdAt)}
                      {announcement.updatedAt !== announcement.createdAt ? (
                        <span className="block">Edited {formatDateTime(announcement.updatedAt)}</span>
                      ) : null}
                    </p>
                  </div>

                  <h2 className="mt-4 font-display text-[1.45rem] leading-snug text-oxblood">{announcement.title}</h2>
                  <p className="mt-2 flex-1 text-sm leading-6 text-ink/70">{announcement.message}</p>

                  <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line/70 pt-4">
                    <button
                      type="button"
                      onClick={() => void togglePublished(announcement)}
                      disabled={busy || deleting}
                      className={cn("btn btn-sm", announcement.published ? "btn-outline" : "btn-success-soft")}
                    >
                      {busy ? (
                        <Spinner className="size-3.5" />
                      ) : announcement.published ? (
                        <EyeOff className="size-3.5" aria-hidden />
                      ) : (
                        <Eye className="size-3.5" aria-hidden />
                      )}
                      {announcement.published ? "Hide from home" : "Publish to home"}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(announcement)}
                      disabled={busy || deleting}
                      className="btn btn-sm btn-outline"
                    >
                      <Pencil className="size-3.5" aria-hidden />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(announcement)}
                      disabled={busy || deleting}
                      className="btn btn-sm btn-danger-soft ml-auto"
                    >
                      <Trash2 className="size-3.5" aria-hidden />
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-line bg-cream/70 px-4 py-3.5 text-xs leading-6 text-muted">
        <Megaphone className="mt-0.5 size-4 shrink-0 text-crimson" aria-hidden />
        <p>
          <span className="font-extrabold text-oxblood">Keep it brief and useful:</span> announcements appear on the
          public home page, so avoid personal medical details and never include another person&apos;s contact
          information without their consent.
        </p>
      </div>

      <Modal
        open={editorOpen}
        onClose={closeEditor}
        title={editing ? "Edit announcement" : "New homepage announcement"}
        description={
          editing
            ? "Update the wording or visibility. The change is live as soon as you save."
            : "Write a short notice for the public home page. You can keep it hidden until you're ready."
        }
        size="md"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {formError ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold leading-5 text-red-700"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
              {formError}
            </p>
          ) : null}

          <div>
            <label htmlFor="announcement-title" className="field-label">
              Title
            </label>
            <input
              id="announcement-title"
              type="text"
              value={form.title}
              onChange={(event) => {
                setForm((current) => ({ ...current, title: event.target.value }));
                if (errors.title) setErrors((current) => ({ ...current, title: undefined }));
              }}
              placeholder="e.g. Free blood grouping camp this Friday"
              maxLength={TITLE_LIMIT}
              className={cn("input", errors.title && "input-error")}
              aria-invalid={Boolean(errors.title)}
              autoFocus
            />
            <div className="mt-1.5 flex items-start justify-between gap-3">
              {errors.title ? (
                <p className="field-error mt-0">{errors.title}</p>
              ) : (
                <p className="field-hint">A clear headline — 3 to {TITLE_LIMIT} characters.</p>
              )}
              <span className="shrink-0 text-[11px] font-bold tabular-nums text-muted">
                {form.title.length}/{TITLE_LIMIT}
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="announcement-message" className="field-label">
              Message
            </label>
            <textarea
              id="announcement-message"
              rows={4}
              value={form.message}
              onChange={(event) => {
                setForm((current) => ({ ...current, message: event.target.value }));
                if (errors.message) setErrors((current) => ({ ...current, message: undefined }));
              }}
              placeholder="e.g. Join our volunteer team at Dhanmondi from 9 AM to 2 PM. Walk-ins welcome — bring a photo ID."
              maxLength={MESSAGE_LIMIT}
              className={cn("input resize-y", errors.message && "input-error")}
              aria-invalid={Boolean(errors.message)}
            />
            <div className="mt-1.5 flex items-start justify-between gap-3">
              {errors.message ? (
                <p className="field-error mt-0">{errors.message}</p>
              ) : (
                <p className="field-hint">Keep it to one or two short sentences.</p>
              )}
              <span className="shrink-0 text-[11px] font-bold tabular-nums text-muted">
                {form.message.length}/{MESSAGE_LIMIT}
              </span>
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-paper/70 px-4 py-3.5">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(event) => setForm((current) => ({ ...current, published: event.target.checked }))}
              className="mt-0.5 size-4 accent-[#c9203c]"
            />
            <span>
              <span className="block text-sm font-extrabold text-oxblood">Publish to the home page</span>
              <span className="mt-0.5 block text-[11px] leading-5 text-muted">
                Uncheck to save it as a hidden draft that only admins can see here.
              </span>
            </span>
          </label>

          <div className="flex flex-col-reverse gap-2.5 border-t border-line/70 pt-5 sm:flex-row sm:items-center sm:justify-end">
            <button type="button" onClick={closeEditor} disabled={saving} className="btn btn-md btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn btn-md btn-primary sm:min-w-44">
              {saving ? <Spinner /> : editing ? <Pencil className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
              {saving
                ? "Saving…"
                : editing
                  ? "Save changes"
                  : form.published
                    ? "Publish announcement"
                    : "Save as draft"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this announcement?"
        description={
          deleteTarget
            ? `"${deleteTarget.title}" will be removed permanently${deleteTarget.published ? " from the public home page" : ""}. This can't be undone.`
            : ""
        }
        confirmLabel="Yes, delete announcement"
        cancelLabel="Keep it"
        tone="danger"
        loading={deleting}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
}
