"use client"

import { useState } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import { Icon } from "@/components/brand/Icons"
import { LogoMark } from "@/components/brand/Logo"
import { categories, services, tierFromPrice } from "@/data/services"
import {
  contactFormSchema,
  fieldErrors,
  type ContactFormInput,
} from "@/lib/schemas"
import { track } from "@/lib/analytics"
import { cn } from "@/lib/utils"

interface ContactFormProps {
  defaultService?: string
}

type Preferred = "email" | "phone" | "text"

const PREFERRED: { value: Preferred; label: string; icon: "mail" | "phone" | "message" }[] = [
  { value: "email", label: "Email", icon: "mail" },
  { value: "phone", label: "Phone call", icon: "phone" },
  { value: "text", label: "Text", icon: "message" },
]

function ErrorText({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-start gap-1.5 text-[0.8rem] font-medium text-red-700">
      <Icon name="alert" size={14} className="mt-0.5 shrink-0" />
      {message}
    </p>
  )
}

export function ContactForm({ defaultService }: ContactFormProps) {
  const reduce = useReducedMotion()
  const initialService =
    defaultService && (services.some((s) => s.slug === defaultService) || defaultService === "not-sure")
      ? defaultService
      : "not-sure"

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [serviceType, setServiceType] = useState(initialService)
  const [message, setMessage] = useState("")
  const [preferredContact, setPreferredContact] = useState<Preferred>("email")
  const [honeypot, setHoneypot] = useState("")

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<{ reference: string; delivery: "sent" | "saved" } | null>(null)

  const clearError = (key: string) => {
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }))
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setFormError(null)
    const payload: ContactFormInput = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      serviceType,
      message: message.trim(),
      preferredContact,
      honeypot,
    }
    const parsed = contactFormSchema.safeParse(payload)
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error))
      setFormError("Please fix the highlighted fields below.")
      return
    }
    setErrors({})
    setSubmitting(true)
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const json = (await res.json().catch(() => null)) as
        | { ok: boolean; reference?: string; delivery?: "sent" | "saved"; errors?: Record<string, string>; error?: string }
        | null

      if (!res.ok || !json?.ok || !json.reference) {
        if (res.status === 422 && json?.errors) {
          setErrors(json.errors)
          setFormError(json.error || "Please fix the highlighted fields below.")
        } else if (res.status === 429) {
          setFormError("You've sent a few messages already. Please wait a few minutes or call (503) 555-0123.")
        } else {
          setFormError(json?.error || "We couldn't send that just now. Your message is still here — please try again.")
        }
        return
      }
      setResult({ reference: json.reference, delivery: json.delivery ?? "saved" })
      track("contact_submitted", { serviceType, preferredContact })
    } catch {
      setFormError("We couldn't reach the server. Check your connection and try again — your message is still here.")
    } finally {
      setSubmitting(false)
    }
  }

  if (result) {
    return (
      <motion.div
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-card border border-ink/10 bg-white/80 p-7 shadow-lift sm:p-9"
        role="status"
        aria-live="polite"
      >
        <span className="relative inline-grid h-14 w-14 place-items-center rounded-full border border-ember/40 bg-ember/10 text-ember-deep">
          {!reduce ? (
            <motion.span
              aria-hidden="true"
              className="absolute inset-0 rounded-full border border-ember/60"
              initial={{ scale: 0.9, opacity: 0.7 }}
              animate={{ scale: 1.55, opacity: 0 }}
              transition={{ duration: 1.1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            />
          ) : null}
          <Icon name="check" size={26} />
        </span>
        <h2 className="mt-5 text-display-sm text-ink">
          Message received{name.trim() ? `, ${name.trim().split(/\s+/)[0]}` : ""}.
        </h2>
        {result.delivery === "sent" ? (
          <p className="mt-4 max-w-lg text-[1rem] leading-relaxed text-stone-dark">
            It&apos;s in Aaron&apos;s inbox now, reference{" "}
            <strong className="font-semibold text-ink">{result.reference}</strong>. You&apos;ll hear back within one
            business day — usually sooner. Prefer{" "}
            <span className="font-medium text-ink">
              {preferredContact === "phone" ? "a call" : preferredContact === "text" ? "a text" : "email"}
            </span>
            , as requested.
          </p>
        ) : (
          <p className="mt-4 max-w-lg text-[1rem] leading-relaxed text-stone-dark">
            We saved your message under reference{" "}
            <strong className="font-semibold text-ink">{result.reference}</strong>. Our email service is catching its
            breath, so the notification may arrive a little late — if it&apos;s urgent, call{" "}
            <a href="tel:+15035550123" className="font-semibold text-ember-deep underline-offset-2 hover:underline">
              (503) 555-0123
            </a>
            .
          </p>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setResult(null)
              setName("")
              setEmail("")
              setPhone("")
              setServiceType(initialService)
              setMessage("")
              setPreferredContact("email")
              setHoneypot("")
            }}
            className="btn btn-outline-dark"
          >
            Send another message
          </button>
          <Link href="/estimate" className="btn btn-ember">
            Get an instant estimate
            <Icon name="arrow-right" size={16} />
          </Link>
        </div>
        <p className="mt-7 flex items-center gap-2 text-[0.78rem] text-stone-dark">
          <LogoMark size={17} animate={false} title={null} className="text-ember-deep" />
          Heart &amp; Hammer · Portland, OR · Mon–Sat 10 AM–6 PM Pacific
        </p>
      </motion.div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-card border border-ink/10 bg-white/75 p-6 shadow-lift sm:p-8">
      {formError ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-2xl border border-red-300 bg-red-50 p-3.5 text-[0.84rem] leading-relaxed text-red-800"
        >
          <Icon name="alert" size={16} className="mt-0.5 shrink-0" />
          <span>{formError}</span>
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="block text-[0.86rem] font-semibold text-ink">
            Name <span className="text-ember-deep">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              clearError("name")
            }}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            placeholder="Your name"
            className={cn("field mt-2", errors.name && "field-error")}
          />
          <ErrorText id="contact-name-error" message={errors.name} />
        </div>

        <div>
          <label htmlFor="contact-email" className="block text-[0.86rem] font-semibold text-ink">
            Email <span className="text-ember-deep">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              clearError("email")
            }}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            placeholder="you@example.com"
            className={cn("field mt-2", errors.email && "field-error")}
          />
          <ErrorText id="contact-email-error" message={errors.email} />
        </div>

        <div>
          <label htmlFor="contact-phone" className="block text-[0.86rem] font-semibold text-ink">
            Phone <span className="font-normal text-stone-dark">(optional)</span>
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value)
              clearError("phone")
            }}
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={errors.phone ? "contact-phone-error" : undefined}
            placeholder="(503) 555-0123"
            className={cn("field mt-2", errors.phone && "field-error")}
          />
          <ErrorText id="contact-phone-error" message={errors.phone} />
        </div>

        <div>
          <label htmlFor="contact-service" className="block text-[0.86rem] font-semibold text-ink">
            What&apos;s it about? <span className="text-ember-deep">*</span>
          </label>
          <div className="relative mt-2">
            <select
              id="contact-service"
              name="serviceType"
              value={serviceType}
              onChange={(e) => {
                setServiceType(e.target.value)
                clearError("serviceType")
              }}
              aria-invalid={errors.serviceType ? true : undefined}
              aria-describedby={errors.serviceType ? "contact-service-error" : undefined}
              className={cn("field appearance-none pr-10", errors.serviceType && "field-error")}
            >
              <option value="not-sure">Not sure yet / something else</option>
              {categories.map((cat) => (
                <optgroup key={cat.slug} label={cat.name}>
                  {services
                    .filter((s) => s.category === cat.slug)
                    .map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.name} (from {tierFromPrice(s.slug)})
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
            <Icon
              name="chevron-down"
              size={16}
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink/45"
            />
          </div>
          <ErrorText id="contact-service-error" message={errors.serviceType} />
        </div>
      </div>

      <div className="mt-5">
        <div className="flex items-baseline justify-between gap-4">
          <label htmlFor="contact-message" className="block text-[0.86rem] font-semibold text-ink">
            Tell us about the job <span className="text-ember-deep">*</span>
          </label>
          <span className="text-[0.72rem] tabular-nums text-stone-dark">{message.length}/2000</span>
        </div>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          maxLength={2000}
          required
          value={message}
          onChange={(e) => {
            setMessage(e.target.value)
            clearError("message")
          }}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "contact-message-error" : "contact-message-help"}
          placeholder="What's going on, where in the house, and when you'd like it handled. A sentence or two is plenty."
          className={cn("field mt-2 resize-none", errors.message && "field-error")}
        />
        <p id="contact-message-help" className="mt-1.5 text-[0.76rem] text-stone-dark">
          Photos help — you can reply with pictures once Aaron emails you back.
        </p>
        <ErrorText id="contact-message-error" message={errors.message} />
      </div>

      <fieldset className="mt-5">
        <legend className="text-[0.86rem] font-semibold text-ink">
          Best way to reach you <span className="text-ember-deep">*</span>
        </legend>
        <div className="mt-2.5 grid grid-cols-3 gap-2.5">
          {PREFERRED.map((opt) => {
            const checked = preferredContact === opt.value
            return (
              <label
                key={opt.value}
                htmlFor={`contact-pref-${opt.value}`}
                className={cn(
                  "flex cursor-pointer items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-[0.86rem] font-semibold transition-all duration-200 focus-within:ring-2 focus-within:ring-ember-deep/60 focus-within:ring-offset-2",
                  checked
                    ? "border-ember-deep bg-ember/10 text-ink shadow-[0_0_0_1px_rgb(var(--ember)/0.35)]"
                    : "border-ink/12 bg-white/50 text-stone-dark hover:border-ink/30 hover:text-ink",
                )}
              >
                <input
                  id={`contact-pref-${opt.value}`}
                  type="radio"
                  name="preferredContact"
                  value={opt.value}
                  checked={checked}
                  onChange={() => setPreferredContact(opt.value)}
                  className="sr-only"
                />
                <Icon name={opt.icon} size={15} className={checked ? "text-ember-deep" : "text-stone-dark"} />
                {opt.label}
              </label>
            )
          })}
        </div>
        <ErrorText id="contact-preferred-error" message={errors.preferredContact} />
      </fieldset>

      {/* Honeypot — hidden from people, tempting to bots */}
      <div aria-hidden="true" className="pointer-events-none absolute -left-[9999px] top-0 h-0 w-0 overflow-hidden">
        <label htmlFor="contact-website">Leave this field empty</label>
        <input
          id="contact-website"
          type="text"
          name="honeypot"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="mt-7 flex flex-col gap-3 border-t border-ink/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex max-w-xs items-start gap-2 text-[0.76rem] leading-relaxed text-stone-dark">
          <Icon name="lock" size={14} className="mt-0.5 shrink-0 text-ember-deep" />
          We only use your info to answer this request. No lists, no spam, ever.
        </p>
        <button type="submit" disabled={submitting} className="btn btn-ember btn-lg shrink-0">
          {submitting ? (
            <>
              <Icon name="spinner" size={17} className="animate-spin" />
              Sending…
            </>
          ) : (
            <>
              Send message
              <Icon name="arrow-right" size={17} />
            </>
          )}
        </button>
      </div>
    </form>
  )
}
