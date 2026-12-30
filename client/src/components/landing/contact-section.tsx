"use client";

import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import { SITE } from "@/lib/constants";
import { cn, extractErrorMessage } from "@/lib/utils";
import { useAuth } from "@/components/auth-provider";
import { useToast } from "@/components/toast-provider";
import { Spinner } from "@/components/ui";

interface ContactFormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const EMPTY_FORM: ContactFormState = { name: "", email: "", subject: "", message: "" };

export function ContactSection() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [form, setForm] = useState<ContactFormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  useEffect(() => {
    if (user && !prefilled) {
      setForm((current) => ({ ...current, name: current.name || user.name, email: current.email || user.email }));
      setPrefilled(true);
    }
  }, [user, prefilled]);

  const updateField = (field: keyof ContactFormState, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
    if (sent) setSent(false);
  };

  const validate = () => {
    const nextErrors: Partial<Record<keyof ContactFormState, string>> = {};
    if (form.name.trim().length < 2) nextErrors.name = "Please tell us your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = "Enter a valid email address.";
    if (form.subject.trim().length < 3) nextErrors.subject = "Add a short subject.";
    if (form.message.trim().length < 10) nextErrors.message = "Please write at least 10 characters.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await api.post(
        "/contact",
        {
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
        },
        { auth: false },
      );
      setSent(true);
      setForm({ ...EMPTY_FORM, name: user?.name ?? "", email: user?.email ?? "" });
      toast("Message sent — our community team will be in touch soon.", "success");
    } catch (error) {
      toast(extractErrorMessage(error), "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="scroll-mt-24 bg-[#f2eadf] py-16 sm:py-20 lg:py-24">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">
            <span className="size-1.5 rounded-full bg-crimson" aria-hidden />
            Contact us
          </p>
          <h2 className="section-title mt-4 text-balance">A question, a camp, a hand to hold?</h2>
          <p className="section-copy mx-auto mt-4 max-w-xl">
            Whether you want to organise a donation drive, report a problem or simply say hello, our community
            team reads every message.
          </p>
        </div>

        <div className="mt-11 overflow-hidden rounded-[2.25rem] border border-line/80 bg-cream shadow-soft sm:rounded-[2.75rem]">
          <div className="grid grid-cols-1 lg:grid-cols-[0.82fr_1.18fr]">
            <div className="relative overflow-hidden bg-oxblood p-7 text-cream sm:p-9 lg:p-10">
              <div className="surface-dots pointer-events-none absolute inset-0 opacity-50" aria-hidden />
              <div className="pointer-events-none absolute -right-16 bottom-0 size-56 rounded-full bg-crimson/35 blur-3xl" aria-hidden />
              <div className="relative flex h-full flex-col">
                <p className="eyebrow-light">Talk to a human</p>
                <h3 className="mt-4 font-display text-[2rem] leading-[1.1] text-cream">
                  We&apos;re here for the quiet questions too.
                </h3>
                <p className="mt-4 max-w-sm text-sm leading-7 text-rose/70">
                  Thinking about hosting a campus or office blood camp? Need help with a request? Call us — a
                  real person from our team will answer.
                </p>

                <ul className="mt-8 space-y-5">
                  <li className="flex gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-coral">
                      <Phone className="size-[18px]" aria-hidden />
                    </span>
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-rose/50">
                        Call our helpline
                      </p>
                      <a
                        href={SITE.phoneHref}
                        className="mt-0.5 block font-display text-2xl leading-tight text-cream transition hover:text-coral"
                      >
                        {SITE.phone}
                      </a>
                    </div>
                  </li>
                  <li className="flex gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-coral">
                      <Mail className="size-[18px]" aria-hidden />
                    </span>
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-rose/50">Email</p>
                      <a href={`mailto:${SITE.email}`} className="mt-0.5 block text-sm font-bold text-cream transition hover:text-coral">
                        {SITE.email}
                      </a>
                    </div>
                  </li>
                  <li className="flex gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-coral">
                      <MapPin className="size-[18px]" aria-hidden />
                    </span>
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-rose/50">Office</p>
                      <p className="mt-0.5 text-sm font-semibold leading-6 text-rose/85">{SITE.address}</p>
                    </div>
                  </li>
                  <li className="flex gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-coral">
                      <Clock className="size-[18px]" aria-hidden />
                    </span>
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-rose/50">Hours</p>
                      <p className="mt-0.5 text-sm font-semibold leading-6 text-rose/85">{SITE.hours}</p>
                    </div>
                  </li>
                </ul>

                <div className="mt-9 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3.5 text-xs leading-5 text-rose/65">
                  For a medical emergency, please call <span className="font-bold text-cream">999</span> or go to
                  the nearest hospital. PulseLink cannot provide emergency medical care.
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-9 lg:p-10">
              {sent ? (
                <div className="mb-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm font-semibold text-emerald-800">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />
                  <p className="leading-6">
                    Thank you — your message is safely with us. We usually reply within one working day.
                  </p>
                </div>
              ) : null}

              <form onSubmit={onSubmit} noValidate className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="field-label">
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={form.name}
                    onChange={(event) => updateField("name", event.target.value)}
                    placeholder="e.g. Ayesha Siddika"
                    className={cn("input", errors.name && "input-error")}
                    autoComplete="name"
                    aria-invalid={Boolean(errors.name)}
                  />
                  {errors.name ? <p className="field-error">{errors.name}</p> : null}
                </div>
                <div>
                  <label htmlFor="contact-email" className="field-label">
                    Email address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={(event) => updateField("email", event.target.value)}
                    placeholder="you@example.com"
                    className={cn("input", errors.email && "input-error")}
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                  />
                  {errors.email ? <p className="field-error">{errors.email}</p> : null}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="contact-subject" className="field-label">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={form.subject}
                    onChange={(event) => updateField("subject", event.target.value)}
                    placeholder="What would you like to talk about?"
                    className={cn("input", errors.subject && "input-error")}
                    aria-invalid={Boolean(errors.subject)}
                  />
                  {errors.subject ? <p className="field-error">{errors.subject}</p> : null}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="contact-message" className="field-label">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={form.message}
                    onChange={(event) => updateField("message", event.target.value)}
                    placeholder="Tell us a little more…"
                    className={cn("input resize-y", errors.message && "input-error")}
                    aria-invalid={Boolean(errors.message)}
                  />
                  {errors.message ? <p className="field-error">{errors.message}</p> : null}
                </div>
                <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="max-w-xs text-xs leading-5 text-muted">
                    We&apos;ll only use your details to reply to this message.
                  </p>
                  <button type="submit" disabled={submitting} className="btn btn-md btn-primary group sm:min-w-40">
                    {submitting ? <Spinner /> : <Send className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />}
                    {submitting ? "Sending…" : "Send message"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
