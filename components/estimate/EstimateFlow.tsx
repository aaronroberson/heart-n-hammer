"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Icon } from "@/components/brand/Icons"
import { LogoMark } from "@/components/brand/Logo"
import { ServiceCombobox } from "@/components/estimate/ServiceCombobox"
import { QuoteReveal } from "@/components/estimate/QuoteReveal"
import type { DeliveryState } from "@/components/estimate/BookingPanel"
import type { BookingRecord } from "@/lib/booking"
import type { QuoteResult } from "@/lib/quote"
import { tripFeeStandard, tripFeeWaived } from "@/config/pricing"
import {
  baseFromPrice,
  categories,
  priceRow,
  servicesBySlug,
  tierFromPrice,
  type PricingRow,
  type Service,
  type UnitSpec,
} from "@/data/services"
import {
  fieldErrors,
  quoteRequestSchema,
  type Access,
  type Condition,
  type Materials,
  type Urgency,
} from "@/lib/schemas"
import { track } from "@/lib/analytics"
import { suggestServices } from "@/lib/service-match"
import { clamp, cn, formatUsd } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/* Constants & option sets                                                     */
/* -------------------------------------------------------------------------- */

type Step = 0 | 1 | 2 | 3

const STEPS: { n: string; label: string }[] = [
  { n: "01", label: "Scope" },
  { n: "02", label: "Details" },
  { n: "03", label: "Email" },
  { n: "04", label: "Your price" },
]

const POPULAR = [
  "gutter-cleaning-and-repair",
  "drywall-patching-and-painting",
  "faucet-toilet-fixture-repair",
  "tv-mounting",
]

interface Option<T extends string> {
  value: T
  title: string
  hint: string
}

const MATERIAL_OPTIONS: Option<Materials>[] = [
  {
    value: "we-supply",
    title: "We supply materials",
    hint: "Caulk, fasteners, sealant and the basics — included in your price.",
  },
  {
    value: "customer-supplied",
    title: "I'll supply materials",
    hint: "You already have the paint, parts or tile. We bring the tools and know-how.",
  },
]

const CONDITION_OPTIONS: Option<Condition>[] = [
  { value: "easy", title: "Light wear", hint: "Simple fix, clean surfaces, nothing hidden." },
  { value: "typical", title: "Typical", hint: "Normal wear and tear for a Portland home." },
  { value: "tough", title: "Heavy damage", hint: "Rot, layered patches, or stubborn problems." },
]

const ACCESS_OPTIONS: Option<Access>[] = [
  { value: "indoor", title: "Indoor", hint: "Standard room, hallway or bathroom." },
  { value: "outdoor", title: "Outdoor", hint: "Porch, siding or yard — weather exposed." },
  { value: "ladder", title: "Ladder / height", hint: "Roof line, gutters, high ceilings, second story." },
]

const URGENCY_OPTIONS: Option<Urgency>[] = [
  { value: "standard", title: "Standard", hint: "Pick a time that works this week or next." },
  { value: "priority", title: "Priority", hint: "Within 48 hours." },
  { value: "emergency", title: "Same-day / ASAP", hint: "Active leak or safety issue — we'll call to confirm." },
]

const LABELS: Record<string, string> = {
  "we-supply": "We supply materials",
  "customer-supplied": "You supply materials",
  easy: "Light wear",
  typical: "Typical condition",
  tough: "Heavy damage",
  indoor: "Indoor access",
  outdoor: "Outdoor access",
  ladder: "Ladder / height work",
  standard: "Standard scheduling",
  priority: "Priority (48 hrs)",
  emergency: "Same-day / ASAP",
}

/* -------------------------------------------------------------------------- */
/* Photo helper                                                                */
/* -------------------------------------------------------------------------- */

function resizePhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const image = new window.Image()
    image.onload = () => {
      try {
        const maxDim = 1280
        const scale = Math.min(1, maxDim / Math.max(image.naturalWidth || 1, image.naturalHeight || 1))
        const w = Math.max(1, Math.round((image.naturalWidth || 1) * scale))
        const h = Math.max(1, Math.round((image.naturalHeight || 1) * scale))
        const canvas = document.createElement("canvas")
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext("2d")
        if (!ctx) throw new Error("Canvas unavailable")
        ctx.drawImage(image, 0, 0, w, h)
        let out = canvas.toDataURL("image/jpeg", 0.82)
        for (const q of [0.72, 0.62, 0.5]) {
          if (out.length <= 2_800_000) break
          out = canvas.toDataURL("image/jpeg", q)
        }
        URL.revokeObjectURL(objectUrl)
        resolve(out)
      } catch (err) {
        URL.revokeObjectURL(objectUrl)
        reject(err)
      }
    }
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error("Could not decode image"))
    }
    image.src = objectUrl
  })
}

/* -------------------------------------------------------------------------- */
/* Small building blocks                                                       */
/* -------------------------------------------------------------------------- */

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-start gap-1.5 text-[0.8rem] font-medium text-red-300">
      <Icon name="alert" size={14} className="mt-0.5 shrink-0" />
      {message}
    </p>
  )
}

function RadioCards<T extends string>({
  legend,
  legendHint,
  name,
  value,
  options,
  onChange,
  columns = 3,
}: {
  legend: string
  legendHint?: string
  name: string
  value: T
  options: Option<T>[]
  onChange: (v: T) => void
  columns?: 2 | 3
}) {
  return (
    <fieldset>
      <legend className="text-[0.92rem] font-semibold text-mist">{legend}</legend>
      {legendHint ? <p className="mt-0.5 text-[0.8rem] leading-relaxed text-mist/50">{legendHint}</p> : null}
      <div className={cn("mt-3 grid gap-2.5", columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
        {options.map((opt) => {
          const id = `${name}-${opt.value}`
          const checked = value === opt.value
          return (
            <label
              key={opt.value}
              htmlFor={id}
              className={cn(
                "flex cursor-pointer flex-col rounded-2xl border p-3.5 transition-all duration-200 focus-within:ring-2 focus-within:ring-ember/70 focus-within:ring-offset-2 focus-within:ring-offset-ink",
                checked
                  ? "border-ember bg-ember/10 shadow-[0_0_0_1px_rgb(var(--ember)/0.35),0_0_30px_-14px_rgb(var(--ember)/0.7)]"
                  : "border-mist/12 bg-mist/[0.03] hover:border-mist/30 hover:bg-mist/[0.05]",
              )}
            >
              <input
                id={id}
                type="radio"
                name={name}
                value={opt.value}
                checked={checked}
                onChange={() => onChange(opt.value)}
                className="sr-only"
              />
              <span className="flex items-center gap-2.5 text-[0.9rem] font-semibold text-mist">
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid h-4 w-4 shrink-0 place-items-center rounded-full border transition-colors",
                    checked ? "border-ember bg-ember" : "border-mist/30",
                  )}
                >
                  {checked ? <span className="h-1.5 w-1.5 rounded-full bg-ink" /> : null}
                </span>
                {opt.title}
              </span>
              <span className="mt-1.5 pl-[1.625rem] text-[0.78rem] leading-relaxed text-mist/55">{opt.hint}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function MiniSummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5">
      <dt className="shrink-0 text-[0.78rem] text-mist/45">{label}</dt>
      <dd className="text-right text-[0.86rem] font-medium text-mist">{value}</dd>
    </div>
  )
}

function QuantityControl({
  id,
  unit,
  median,
  value,
  error,
  onChange,
  onBlur,
  onNudge,
}: {
  id: string
  unit: UnitSpec
  median: number
  value: string
  error?: string
  onChange: (value: string) => void
  onBlur: () => void
  onNudge: (direction: 1 | -1) => void
}) {
  const describedBy = error ? `${id}-error` : `${id}-help`
  return (
    <div>
      <label htmlFor={id} className="block text-[0.92rem] font-semibold text-mist">
        How much? <span className="font-normal text-mist/50">({unit.label})</span>
      </label>
      <div className="mt-2.5 flex max-w-xs items-stretch gap-2">
        <button
          type="button"
          onClick={() => onNudge(-1)}
          aria-label={`Decrease quantity by ${unit.step}`}
          className="grid w-12 shrink-0 place-items-center rounded-2xl border border-mist/15 bg-mist/[0.04] text-mist transition-colors hover:border-ember hover:text-ember-bright"
        >
          <Icon name="minus" size={16} />
        </button>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => {
            const v = e.target.value
            if (/^\d*\.?\d{0,2}$/.test(v)) onChange(v)
          }}
          onBlur={onBlur}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "field-dark !w-auto min-w-0 flex-1 px-2 text-center font-display text-[1.35rem] font-semibold tabular-nums !py-2.5",
            error && "field-error",
          )}
        />
        <button
          type="button"
          onClick={() => onNudge(1)}
          aria-label={`Increase quantity by ${unit.step}`}
          className="grid w-12 shrink-0 place-items-center rounded-2xl border border-mist/15 bg-mist/[0.04] text-mist transition-colors hover:border-ember hover:text-ember-bright"
        >
          <Icon name="plus" size={16} />
        </button>
      </div>
      <p id={`${id}-help`} className="mt-2 text-[0.8rem] text-mist/50">
        {unit.short} · most jobs are around {unit.default} · typical Oregon median {formatUsd(median)}
      </p>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  )
}

interface SelectedItem {
  slug: string
  quantity: string
}

interface ResolvedItem extends SelectedItem {
  service: Service
  row: PricingRow
}

/* -------------------------------------------------------------------------- */
/* Sticky live-estimate / trust sidebar (≥1200px)                              */
/* -------------------------------------------------------------------------- */

function EstimateSidebar({
  step,
  items,
  matching,
  description,
}: {
  step: Step
  items: ResolvedItem[]
  matching: boolean
  description: string
}) {
  const count = items.length
  const medianTotal = items.reduce((sum, it) => sum + it.row.median, 0)
  const fromTotal = Math.max(
    0,
    items.reduce((sum, it) => sum + baseFromPrice(it.slug), 0) -
      (tripFeeWaived && count > 0 ? tripFeeStandard : 0),
  )
  const hasDescription = description.trim().length > 0
  const currentStep = STEPS[step] ?? STEPS[0]!

  return (
    <aside
      aria-label="Live estimate preview"
      className="relative overflow-hidden rounded-card border border-mist/12 bg-ink/70 p-5 shadow-lift"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(90%_60%_at_100%_0%,rgb(var(--ember)/0.14),transparent_60%)]" />
      </div>

      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-ember">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full rounded-full bg-ember/60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-ember" />
            </span>
            Live estimate
          </p>
          <span className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-mist/40">
            Step {step + 1}/4 · {currentStep.label}
          </span>
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-3">
          <h2 className="font-display text-[1.2rem] font-medium leading-tight tracking-[-0.02em] text-mist">
            {count === 0 ? "Your estimate" : matching ? "Matched services" : "Selected services"}
          </h2>
          {count > 1 ? <span className="chip chip-ember shrink-0">One visit</span> : null}
        </div>

        {count === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-mist/15 bg-mist/[0.02] p-4 text-[0.82rem] leading-relaxed text-mist/55">
            {hasDescription
              ? "Keep typing — services we match from your description appear here as you go."
              : "Describe the job or pick a service on the left. Everything you select appears here with pricing."}
          </div>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {items.map((it) => (
              <li
                key={it.slug}
                className="flex items-start justify-between gap-3 rounded-2xl border border-mist/10 bg-mist/[0.03] p-3"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-ember/30 bg-ember/10 text-ember">
                    <Icon name={it.service.icon} size={15} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[0.86rem] font-semibold leading-snug text-mist">{it.service.name}</p>
                    <p className="mt-0.5 text-[0.72rem] text-mist/50">
                      {step >= 1
                        ? `${it.quantity || "—"} ${it.row.unit.short}`
                        : `${categories.find((c) => c.slug === it.service.category)?.name ?? "Service"}${
                            it.service.seasonal ? " · Seasonal" : ""
                          }`}
                    </p>
                  </div>
                </div>
                <p className="shrink-0 text-right font-display text-[0.98rem] font-semibold tabular-nums leading-tight text-ember-bright">
                  from {count === 1 ? tierFromPrice(it.slug) : formatUsd(baseFromPrice(it.slug))}
                </p>
              </li>
            ))}
          </ul>
        )}

        {count > 0 ? (
          <div className="mt-4 rounded-2xl border border-ember/25 bg-ember/[0.07] p-4">
            <p className="text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-mist/45">
              {count > 1 ? "Combined estimate" : "Estimate"}
            </p>
            <div className="mt-2 space-y-1.5">
              <p className="flex items-baseline justify-between gap-3 text-[0.78rem] text-mist/55">
                <span>{count > 1 ? "Combined Oregon median" : "Typical Oregon median"}</span>
                <span className="tabular-nums line-through decoration-mist/35">{formatUsd(medianTotal)}</span>
              </p>
              <p className="flex items-baseline justify-between gap-3">
                <span className="text-[0.8rem] text-mist/70">Heart &amp; Hammer from</span>
                <span className="font-display text-[1.55rem] font-semibold tabular-nums leading-none tracking-[-0.02em] text-mist">
                  {formatUsd(fromTotal)}
                </span>
              </p>
            </div>
            <p className="mt-2.5 flex items-start gap-2 text-[0.74rem] leading-relaxed text-mist/50">
              <Icon name="spark" size={13} className="mt-0.5 shrink-0 text-ember" />
              {count > 1
                ? `${count} services, one visit${tripFeeWaived ? ", trip fee waived" : ", one trip fee"}. `
                : tripFeeWaived
                  ? `Trip fee waived — ${formatUsd(tripFeeStandard)} off. `
                  : ""}
              {tripFeeWaived
                ? "Final itemized price on step 4 — 20–30% below the median, with the trip fee waived."
                : "Final itemized price on step 4 — always 20–30% below the Oregon median."}
            </p>
          </div>
        ) : null}

        <div className="mt-5 border-t border-mist/10 pt-4">
          <p className="text-[0.64rem] font-semibold uppercase tracking-[0.18em] text-mist/40">
            Why Heart &amp; Hammer
          </p>
          <ul className="mt-3 space-y-2.5 text-[0.81rem] leading-snug text-mist/70">
            <li className="flex items-start gap-2.5">
              <Icon name="shield" size={15} className="mt-0.5 shrink-0 text-ember" />
              {tripFeeWaived
                ? "20–30% below the Oregon median, with the trip fee waived"
                : "20–30% below the Oregon median — every estimate"}
            </li>
            <li className="flex items-start gap-2.5">
              <Icon name="quote" size={15} className="mt-0.5 shrink-0 text-ember" />
              {tripFeeWaived
                ? "Itemized: labor, materials and waived trip fee"
                : "Itemized: labor, materials and trip fee"}
            </li>
            <li className="flex items-start gap-2.5">
              <Icon name="lock" size={15} className="mt-0.5 shrink-0 text-ember" />
              No account or phone number needed
            </li>
            <li className="flex items-start gap-2.5">
              <Icon name="clock" size={15} className="mt-0.5 shrink-0 text-ember" />
              Sun–Fri · 10 AM–6 PM Pacific
            </li>
            <li className="flex items-start gap-2.5">
              <Icon name="map" size={15} className="mt-0.5 shrink-0 text-ember" />
              Locally owned in Portland, Oregon
            </li>
          </ul>
        </div>

        <p className="mt-4 rounded-xl border border-mist/10 bg-mist/[0.02] p-3.5 text-[0.78rem] leading-relaxed text-mist/55">
          Not sure what to call it? Call Aaron at{" "}
          <a href="tel:+15035550123" className="link-wipe font-semibold text-mist">
            (503) 555-0123
          </a>
          .
        </p>
      </div>
    </aside>
  )
}

/* -------------------------------------------------------------------------- */
/* Estimate flow                                                               */
/* -------------------------------------------------------------------------- */

export function EstimateFlow({
  initialService = null,
  initialRef = null,
}: {
  initialService?: string | null
  initialRef?: string | null
} = {}) {
  const reduce = useReducedMotion()

  const [step, setStep] = useState<Step>(0)
  const [items, setItems] = useState<SelectedItem[]>([])
  const [materials, setMaterials] = useState<Materials>("we-supply")
  const [condition, setCondition] = useState<Condition>("typical")
  const [access, setAccess] = useState<Access>("indoor")
  const [urgency, setUrgency] = useState<Urgency>("standard")
  const [description, setDescription] = useState("")
  const [photo, setPhoto] = useState<{ dataUrl: string; name?: string } | null>(null)
  const [photoBusy, setPhotoBusy] = useState(false)
  const [photoError, setPhotoError] = useState<string | null>(null)

  const [email, setEmail] = useState("")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [consent, setConsent] = useState(false)
  const [honeypot, setHoneypot] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const [quote, setQuote] = useState<QuoteResult | null>(null)
  const [delivery, setDelivery] = useState<DeliveryState>({ customer: "queued", owner: "queued" })
  const [submittedEmail, setSubmittedEmail] = useState("")
  const [initialBooking, setInitialBooking] = useState<BookingRecord | null>(null)
  const [refLoading, setRefLoading] = useState(false)
  const [refError, setRefError] = useState<string | null>(null)

  const booted = useRef(false)
  const prevStep = useRef<Step>(0)
  const photoInputRef = useRef<HTMLInputElement>(null)

  const plainQuery = description.trim()
  const plainMatches = useMemo(() => {
    if (plainQuery.length < 3) return []
    return suggestServices(plainQuery, 3)
  }, [plainQuery])
  const matchedSlugs = useMemo(() => plainMatches.map((m) => m.service.slug), [plainMatches])
  const matchedKey = matchedSlugs.join("|")
  const selectedSlugs = useMemo(() => new Set(items.map((it) => it.slug)), [items])
  const lastMatchedKey = useRef("")
  const autoSlugsRef = useRef<Set<string>>(new Set())
  const manualSlugsRef = useRef<Set<string>>(new Set())
  const dismissedRef = useRef<Set<string>>(new Set())

  // Every service matched from the plain-English description is included automatically.
  // Editing the description adds new matches and drops ones that were only auto-added;
  // anything the customer picked or toggled themselves is left alone.
  useEffect(() => {
    if (lastMatchedKey.current === matchedKey) return
    lastMatchedKey.current = matchedKey
    const nextMatched = matchedKey ? matchedKey.split("|") : []
    const prevAuto = autoSlugsRef.current
    for (const s of Array.from(dismissedRef.current)) {
      if (!nextMatched.includes(s)) dismissedRef.current.delete(s)
    }
    const newlyAuto = nextMatched.filter((s) => !dismissedRef.current.has(s) && !manualSlugsRef.current.has(s))
    setItems((prev) => {
      const present = new Set(prev.map((i) => i.slug))
      const kept = prev.filter((i) => {
        if (manualSlugsRef.current.has(i.slug)) return true
        if (newlyAuto.includes(i.slug)) return true
        return !prevAuto.has(i.slug)
      })
      const additions: SelectedItem[] = newlyAuto
        .filter((s) => !present.has(s))
        .map((s) => ({ slug: s, quantity: String(priceRow(s).unit.default) }))
      return [...kept, ...additions]
    })
    autoSlugsRef.current = new Set(newlyAuto)
  }, [matchedKey])

  /* ------------------------------ boot / params ----------------------------- */

  useEffect(() => {
    if (booted.current) return
    booted.current = true
    const refParam = initialRef
    const serviceParam = initialService
    track("estimate_started", { source: refParam ? "email_link" : serviceParam ? "service_page" : "estimate_page" })

    if (refParam && /^HH-[A-Z2-9]{6}$/.test(refParam)) {
      setRefLoading(true)
      fetch(`/api/quote/${refParam}`, { cache: "no-store" })
        .then(async (res) => {
          const json = (await res.json().catch(() => null)) as
            | {
                ok: boolean
                quote?: QuoteResult
                booking?: BookingRecord | null
                delivery?: DeliveryState | null
                error?: string
              }
            | null
          if (!res.ok || !json?.ok || !json.quote) {
            throw new Error(json?.error || "We couldn't find that estimate.")
          }
          return json
        })
        .then((json) => {
          const saved = json.quote!
          setQuote(saved)
          setDelivery(json.delivery ?? { customer: "queued", owner: "queued" })
          setInitialBooking(json.booking ?? null)
          const restored: SelectedItem[] =
            saved.items && saved.items.length > 0
              ? saved.items.map((it) => ({
                  slug: it.service.slug,
                  quantity: String(it.inputs.quantity),
                }))
              : [{ slug: saved.service.slug, quantity: String(saved.inputs.quantity) }]
          manualSlugsRef.current = new Set(restored.map((it) => it.slug))
          setItems(restored)
          setMaterials(saved.inputs.materials)
          setCondition(saved.inputs.condition)
          setAccess(saved.inputs.access)
          setUrgency(saved.inputs.urgency)
          setDescription(saved.inputs.description ?? "")
          setSubmittedEmail("")
          setStep(3)
        })
        .catch((err: unknown) => {
          setRefError(err instanceof Error ? err.message : "We couldn't find that estimate.")
        })
        .finally(() => setRefLoading(false))
      return
    }

    if (serviceParam && servicesBySlug[serviceParam]) {
      manualSlugsRef.current = new Set([serviceParam])
      setItems([{ slug: serviceParam, quantity: String(priceRow(serviceParam).unit.default) }])
      setStep(1)
    }
  }, [initialRef, initialService])

  /* --------------------------- step change side effects --------------------- */

  useEffect(() => {
    if (prevStep.current === step) return
    prevStep.current = step
    track("estimate_step", { step: STEPS[step]!.label.toLowerCase(), index: step })
    if (step === 3) return
    if (typeof window !== "undefined") {
      if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true })
      else window.scrollTo(0, 0)
    }
  }, [step])

  /* --------------------------------- actions -------------------------------- */

  const addService = (nextSlug: string, manual = true) => {
    if (!servicesBySlug[nextSlug]) return
    if (manual) {
      manualSlugsRef.current.add(nextSlug)
      dismissedRef.current.delete(nextSlug)
    }
    setItems((prev) =>
      prev.some((it) => it.slug === nextSlug)
        ? prev
        : [...prev, { slug: nextSlug, quantity: String(priceRow(nextSlug).unit.default) }],
    )
    setErrors({})
    setFormError(null)
  }

  const removeService = (nextSlug: string) => {
    manualSlugsRef.current.delete(nextSlug)
    autoSlugsRef.current.delete(nextSlug)
    if (matchedSlugs.includes(nextSlug)) dismissedRef.current.add(nextSlug)
    setItems((prev) => prev.filter((it) => it.slug !== nextSlug))
    setErrors((prev) => {
      const nextErr = { ...prev }
      delete nextErr[`quantity:${nextSlug}`]
      return nextErr
    })
  }

  const toggleService = (nextSlug: string) => {
    if (selectedSlugs.has(nextSlug)) removeService(nextSlug)
    else addService(nextSlug, true)
  }

  const addServiceAndReveal = (nextSlug: string) => {
    addService(nextSlug, true)
    if (typeof window === "undefined") return
    window.setTimeout(() => {
      document.getElementById("estimate-selection")?.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "center",
      })
    }, 90)
  }

  const goToDetails = () => {
    if (items.length === 0) {
      setFormError("Choose or describe at least one service to continue.")
      return
    }
    setErrors({})
    setFormError(null)
    setStep(1)
  }

  const updateQuantity = (targetSlug: string, value: string) => {
    setItems((prev) => prev.map((it) => (it.slug === targetSlug ? { ...it, quantity: value } : it)))
    if (errors[`quantity:${targetSlug}`]) {
      setErrors((e) => ({ ...e, [`quantity:${targetSlug}`]: "" }))
    }
  }

  const nudgeQuantity = (targetSlug: string, direction: 1 | -1) => {
    const item = items.find((it) => it.slug === targetSlug)
    if (!item) return
    const unit = priceRow(targetSlug).unit
    const current = Number(item.quantity)
    const base = Number.isFinite(current) && item.quantity.trim() !== "" ? current : unit.default
    const next = clamp(base + direction * unit.step, unit.min, unit.max)
    // Snap to the unit step when the current value is off-grid.
    const snapped = unit.step > 1 ? Math.round(next / unit.step) * unit.step : next
    const clamped = clamp(snapped, unit.min, unit.max)
    updateQuantity(targetSlug, String(clamped))
  }

  const blurQuantity = (targetSlug: string) => {
    const item = items.find((it) => it.slug === targetSlug)
    if (!item || item.quantity.trim() === "") return
    const unit = priceRow(targetSlug).unit
    const n = Number(item.quantity)
    if (!Number.isFinite(n)) return
    const clamped = clamp(unit.step > 1 ? Math.round(n / unit.step) * unit.step : n, unit.min, unit.max)
    if (clamped !== n) updateQuantity(targetSlug, String(clamped))
  }

  const validateDetails = (): boolean => {
    const next: Record<string, string> = {}
    if (items.length === 0) {
      next.scope = "Choose at least one service to continue"
    }
    for (const item of items) {
      const unit = priceRow(item.slug).unit
      const q = item.quantity
      const n = Number(q)
      if (q.trim() === "" || !Number.isFinite(n) || n <= 0) {
        next[`quantity:${item.slug}`] = "Enter a quantity to continue"
      } else if (n < unit.min) {
        next[`quantity:${item.slug}`] = `The smallest job we quote online is ${unit.min} ${unit.short} — call for smaller fixes.`
      } else if (n > unit.max) {
        next[`quantity:${item.slug}`] = `For more than ${unit.max} ${unit.short}, call (503) 555-0123 for a custom quote.`
      }
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const onPhotoPicked = async (file: File | undefined) => {
    if (!file) return
    setPhotoError(null)
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      setPhotoError("Choose a JPEG, PNG or WebP photo.")
      return
    }
    if (file.size > 15 * 1024 * 1024) {
      setPhotoError("That photo is over 15 MB — pick a smaller one.")
      return
    }
    setPhotoBusy(true)
    try {
      const dataUrl = await resizePhoto(file)
      if (dataUrl.length > 2_900_000) {
        setPhotoError("That photo is still too large after resizing — try a different photo.")
        return
      }
      setPhoto({ dataUrl, name: file.name.slice(0, 100) })
    } catch {
      setPhotoError("We couldn't read that photo. Try a JPEG or PNG.")
    } finally {
      setPhotoBusy(false)
      if (photoInputRef.current) photoInputRef.current.value = ""
    }
  }

  const submitQuote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0 || submitting) return
    setFormError(null)
    const serviceSlugs = items.map((it) => it.slug)
    const payload = {
      items: items.map((it) => {
        const qty = Number(it.quantity)
        return { service: it.slug, quantity: Number.isFinite(qty) ? qty : 0 }
      }),
      materials,
      condition,
      access,
      urgency,
      description: description.trim(),
      photo: photo ? { dataUrl: photo.dataUrl, name: photo.name } : null,
      contact: {
        email: email.trim(),
        name: name.trim() || undefined,
        phone: phone.trim() || undefined,
        consent,
      },
      honeypot,
      source: initialRef ? "email_link" : "website",
    }
    const parsed = quoteRequestSchema.safeParse(payload)
    const nextErrors = parsed.success ? {} : fieldErrors(parsed.error)
    if (!consent) nextErrors["contact.consent"] = "Please agree to receive your estimate by email"
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setFormError("Please fix the highlighted fields.")
      return
    }
    setErrors({})
    setSubmitting(true)
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const json = (await res.json().catch(() => null)) as
        | {
            ok: boolean
            quote?: QuoteResult
            delivery?: DeliveryState
            errors?: Record<string, string>
            error?: string
          }
        | null

      if (!res.ok || !json?.ok || !json.quote) {
        if (res.status === 422 && json?.errors) {
          setErrors(json.errors)
          setFormError(json.error || "Please fix the highlighted fields.")
        } else if (res.status === 429) {
          setFormError(
            "You've requested several estimates in a short time. Please wait a few minutes and try again, or call (503) 555-0123.",
          )
        } else {
          setFormError(json?.error || "Something went wrong on our end. Please try again — your answers are still here.")
        }
        return
      }

      setQuote(json.quote)
      setDelivery(json.delivery ?? { customer: "queued", owner: "queued" })
      setSubmittedEmail(email.trim().toLowerCase())
      setInitialBooking(null)
      setStep(3)
      track("email_captured", { service: serviceSlugs.join("+") })
      track("quote_viewed", {
        service: serviceSlugs.join("+"),
        reference: json.quote.reference,
        price: json.quote.price.amount,
        savings_percent: Math.round(json.quote.savings.percent),
      })
    } catch {
      setFormError("We couldn't reach the server. Check your connection and try again — your answers are still here.")
    } finally {
      setSubmitting(false)
    }
  }

  const resetAll = () => {
    setStep(0)
    setItems([])
    autoSlugsRef.current = new Set()
    manualSlugsRef.current = new Set()
    dismissedRef.current = new Set()
    lastMatchedKey.current = ""
    setMaterials("we-supply")
    setCondition("typical")
    setAccess("indoor")
    setUrgency("standard")
    setDescription("")
    setPhoto(null)
    setPhotoError(null)
    setEmail("")
    setName("")
    setPhone("")
    setConsent(false)
    setHoneypot("")
    setErrors({})
    setFormError(null)
    setQuote(null)
    setInitialBooking(null)
    setRefError(null)
    setSubmittedEmail("")
    setRefLoading(false)
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", "/estimate")
      window.__lenis?.scrollTo(0, { immediate: true })
      if (!window.__lenis) window.scrollTo(0, 0)
    }
    track("estimate_started", { source: "restart" })
  }

  const err = (key: string): string | undefined => errors[key] || errors[`contact.${key}`]

  const resolvedItems = items
    .map((it) => {
      const service = servicesBySlug[it.slug]
      const row = priceRow(it.slug)
      return service && row ? { ...it, service, row } : null
    })
    .filter((it): it is NonNullable<typeof it> => it !== null)
  const multi = resolvedItems.length > 1
  const primaryItem = resolvedItems[0] ?? null
  const primaryCategoryName = primaryItem
    ? categories.find((c) => c.slug === primaryItem.service.category)?.name ?? ""
    : ""
  const medianTotal = resolvedItems.reduce((sum, it) => sum + it.row.median, 0)

  const stepMotion = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -12 } }

  /* --------------------------------- render --------------------------------- */

  return (
    <section className="section-dark grain relative min-h-[100svh] !overflow-visible pb-24 pt-[calc(var(--nav-h)+clamp(2.25rem,5vw,3.75rem))]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(100%_80%_at_90%_-10%,rgb(var(--teal)/0.38),transparent_55%),radial-gradient(80%_70%_at_0%_100%,rgb(var(--fir)/0.65),transparent_60%)]" />
        <div className="deco-lines absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,#000,transparent_80%)]" />
        <div className="glow-ember absolute -right-24 top-16 h-[26rem] w-[26rem] blur-2xl opacity-70" />
      </div>

      <div className="container-x relative">
        {refLoading ? (
          <div className="mx-auto max-w-xl py-16 text-center" role="status" aria-live="polite">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-ember/40 bg-ember/10 text-ember">
              <LogoMark size={32} animate title={null} />
            </span>
            <p className="mt-5 font-display text-[1.5rem] font-medium tracking-[-0.02em] text-mist">
              Pulling up your saved estimate…
            </p>
            <p className="mt-2 text-[0.88rem] text-mist/55">One moment while we connect the dots.</p>
          </div>
        ) : step === 3 && quote ? (
          <QuoteReveal
            key={quote.reference}
            quote={quote}
            delivery={delivery}
            email={submittedEmail || undefined}
            initialBooking={initialBooking}
            onReset={resetAll}
          />
        ) : (
          <div className="min-[1200px]:grid min-[1200px]:grid-cols-3 min-[1200px]:gap-8">
            <div className="min-w-0 min-[1200px]:col-span-2">
            <div className="max-w-3xl">
              <p className="eyebrow flex items-center gap-3">
                <span aria-hidden="true" className="inline-block h-px w-8 bg-ember/70" />
                Instant estimate · about 60 seconds
              </p>
              <h1 className="mt-4 text-display-md text-mist sm:text-display-lg">
                Know the price. <span className="italic text-ember">Before</span> the truck rolls.
              </h1>
              <p className="lead mt-5 max-w-2xl">
                Answer a few quick questions and see a real, itemized price built on Oregon benchmarks — always
                20–30% below the typical median
                {tripFeeWaived ? `, and the trip fee is waived (${formatUsd(tripFeeStandard)} off)` : ""}. No account,
                no phone calls, no pressure.
              </p>
            </div>

            {/* Progress */}
            <nav aria-label="Estimate progress" className="mt-10 max-w-2xl">
              <ol className="grid grid-cols-4 gap-2 sm:gap-3">
                {STEPS.map((s, i) => {
                  const done = i < step
                  const current = i === step
                  const clickable = done && step < 3
                  return (
                    <li key={s.label}>
                      <button
                        type="button"
                        disabled={!clickable}
                        onClick={() => {
                          if (clickable) setStep(i as Step)
                        }}
                        aria-current={current ? "step" : undefined}
                        className={cn("group block w-full text-left", clickable ? "cursor-pointer" : "cursor-default")}
                      >
                        <span
                          className={cn(
                            "block h-1 w-full rounded-pill transition-colors duration-500",
                            i <= step ? "bg-ember" : "bg-mist/12",
                            clickable && "group-hover:bg-ember-bright",
                          )}
                        />
                        <span
                          className={cn(
                            "mt-2 block text-[0.64rem] font-semibold uppercase tracking-[0.16em] transition-colors sm:text-[0.7rem]",
                            current ? "text-ember" : done ? "text-mist/70 group-hover:text-ember-bright" : "text-mist/35",
                          )}
                        >
                          <span className="font-sans tabular-nums">{s.n}</span>
                          <span className="mx-1.5 opacity-50">·</span>
                          {s.label}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            </nav>

            <div className="mt-8 max-w-4xl">
              <AnimatePresence mode="wait" initial={false}>
                {/* ------------------------------ STEP 0: SCOPE ----------------------------- */}
                {step === 0 ? (
                  <motion.div
                    key="step-scope"
                    {...stepMotion}
                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {refError ? (
                      <div
                        role="status"
                        className="mb-5 flex items-start gap-3 rounded-2xl border border-ember/35 bg-ember/[0.08] p-4 text-[0.86rem] leading-relaxed text-mist/80"
                      >
                        <Icon name="alert" size={17} className="mt-0.5 shrink-0 text-ember" />
                        <span>
                          {refError} It may have expired — start a fresh estimate below, it only takes a minute.
                        </span>
                      </div>
                    ) : null}

                    <div className="card-dark !p-6 sm:!p-8">
                      <p className="font-display text-[1.35rem] font-medium leading-tight tracking-[-0.02em] text-mist">
                        What needs fixing?
                      </p>
                      <p className="mt-1.5 max-w-xl text-[0.88rem] leading-relaxed text-mist/55">
                        Describe it in plain English — we&apos;ll match the service and set sensible defaults. You can
                        fine-tune everything on the next step.
                      </p>

                      <div className="mt-5">
                        <div className="flex items-baseline justify-between gap-4">
                          <label htmlFor="estimate-plain" className="text-[0.92rem] font-semibold text-mist">
                            Describe the problem
                          </label>
                          <span className="text-[0.72rem] tabular-nums text-mist/40">{description.length}/600</span>
                        </div>
                        <textarea
                          id="estimate-plain"
                          value={description}
                          onChange={(e) => setDescription(e.target.value.slice(0, 600))}
                          rows={3}
                          maxLength={600}
                          placeholder="e.g. My kitchen faucet is dripping and the toilet keeps running…"
                          aria-describedby="estimate-plain-help"
                          className="field-dark mt-2 resize-none"
                        />
                        <p id="estimate-plain-help" className="mt-2 text-[0.8rem] leading-relaxed text-mist/50">
                          A dripping pipe, a door that sticks, a wall that needs patching — say it however you&apos;d
                          tell a friend.
                        </p>

                        {plainMatches.length > 0 ? (
                          <div className="mt-4" aria-live="polite">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                              <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-ember">
                                {plainMatches.length > 1
                                  ? `Matched ${plainMatches.length} services`
                                  : "Matched from your description"}
                              </p>
                              <p className="text-[0.76rem] text-mist/50">
                                {plainMatches.length > 1
                                  ? "All included — toggle any off before continuing."
                                  : "Included — toggle off or add another below."}
                              </p>
                            </div>
                            <div className="mt-2.5 grid gap-2.5">
                              {plainMatches.map((match) => {
                                const matched = match.service
                                const included = selectedSlugs.has(matched.slug)
                                return (
                                  <button
                                    key={matched.slug}
                                    type="button"
                                    aria-pressed={included}
                                    onClick={() => toggleService(matched.slug)}
                                    className={cn(
                                      "group flex items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember focus-visible:ring-offset-2 focus-visible:ring-offset-ink",
                                      included
                                        ? "border-ember/60 bg-ember/[0.08] hover:border-ember hover:bg-ember/[0.12]"
                                        : "border-mist/12 bg-mist/[0.03] hover:border-ember/45 hover:bg-ember/[0.06]",
                                    )}
                                  >
                                    <span className="flex min-w-0 items-center gap-3.5">
                                      <span
                                        className={cn(
                                          "grid h-10 w-10 shrink-0 place-items-center rounded-full border",
                                          included
                                            ? "border-ember/40 bg-ember/15 text-ember-bright"
                                            : "border-mist/12 bg-ink/50 text-mist/50",
                                        )}
                                      >
                                        <Icon name={matched.icon} size={18} />
                                      </span>
                                      <span className="min-w-0">
                                        <span className="flex flex-wrap items-center gap-2">
                                          {included ? (
                                            <span className="chip chip-ember inline-flex items-center gap-1">
                                              <Icon name="check" size={11} strokeWidth={2.4} />
                                              Included
                                            </span>
                                          ) : null}
                                          <span
                                            className={cn(
                                              "text-[0.95rem] font-semibold",
                                              included ? "text-ember-bright" : "text-mist group-hover:text-ember-bright",
                                            )}
                                          >
                                            {matched.name}
                                          </span>
                                        </span>
                                        <span className="mt-1 block text-[0.78rem] leading-relaxed text-mist/55">
                                          {matched.cardBenefit}
                                        </span>
                                      </span>
                                    </span>
                                    <span className="flex shrink-0 flex-col items-end gap-1">
                                      <span className="flex items-center gap-2 text-[0.78rem] font-semibold tabular-nums text-mist/60">
                                        from {tierFromPrice(matched.slug)}
                                      </span>
                                      <span
                                        className={cn(
                                          "inline-flex items-center gap-1.5 text-[0.76rem] font-semibold",
                                          included ? "text-ember-bright" : "text-mist/45 group-hover:text-mist/80",
                                        )}
                                      >
                                        <span
                                          aria-hidden="true"
                                          className={cn(
                                            "grid h-5 w-5 place-items-center rounded-md border transition-colors",
                                            included ? "border-ember bg-ember text-ink" : "border-mist/30 bg-mist/5",
                                          )}
                                        >
                                          {included ? (
                                            <Icon name="check" size={12} strokeWidth={2.4} />
                                          ) : (
                                            <Icon name="plus" size={11} />
                                          )}
                                        </span>
                                        {included ? "Included · click to remove" : "Add to estimate"}
                                      </span>
                                    </span>
                                  </button>
                                )
                              })}
                            </div>
                            {plainMatches.length === 1 ? (
                              <p className="mt-2.5 text-[0.78rem] text-mist/45">
                                Need something else too? Add it below — we&apos;ll price everything in one visit.
                              </p>
                            ) : null}
                          </div>
                        ) : plainQuery.length >= 6 ? (
                          <div
                            role="status"
                            className="mt-4 flex items-start gap-2.5 rounded-2xl border border-mist/12 bg-mist/[0.03] p-3.5 text-[0.82rem] leading-relaxed text-mist/60"
                          >
                            <Icon name="alert" size={15} className="mt-0.5 shrink-0 text-ember" />
                            <span>
                              We couldn&apos;t match that to a service yet. Try naming the part — gutter, faucet,
                              drywall, door — or pick one yourself below.
                            </span>
                          </div>
                        ) : null}
                      </div>

                      {items.length > 0 ? (
                        <div
                          id="estimate-selection"
                          className="mt-5 rounded-2xl border border-ember/30 bg-ember/[0.06] p-4"
                          aria-live="polite"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-ember">
                              In this estimate · {items.length} {items.length === 1 ? "service" : "services"}
                            </p>
                            {items.length > 1 || tripFeeWaived ? (
                              <p className="text-[0.76rem] text-mist/50">
                                {items.length > 1 ? "One visit · " : ""}
                                {tripFeeWaived ? "trip fee waived" : "one trip fee"}
                              </p>
                            ) : null}
                          </div>
                          <ul className="mt-2.5 flex flex-wrap gap-2">
                            {resolvedItems.map((it) => (
                              <li key={it.slug}>
                                <span className="inline-flex items-center gap-2 rounded-full border border-ember/30 bg-ink/50 py-1.5 pl-3 pr-1.5 text-[0.82rem] font-medium text-mist">
                                  <Icon name={it.service.icon} size={14} className="text-ember" />
                                  {it.service.shortName || it.service.name}
                                  <button
                                    type="button"
                                    onClick={() => removeService(it.slug)}
                                    aria-label={`Remove ${it.service.name} from this estimate`}
                                    className="grid h-6 w-6 place-items-center rounded-full text-mist/55 transition-colors hover:bg-ember/20 hover:text-ember-bright"
                                  >
                                    <Icon name="close" size={11} />
                                  </button>
                                </span>
                              </li>
                            ))}
                          </ul>
                          <div className="mt-4 flex flex-col gap-3 border-t border-ember/15 pt-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-[0.82rem] text-mist/60">
                              {items.length === 1
                                ? `1 service selected · about 60 seconds to your price${tripFeeWaived ? " · trip fee waived" : ""}.`
                                : `${items.length} services selected · one visit, ${tripFeeWaived ? "trip fee waived" : "one trip fee"}, one itemized price.`}
                            </p>
                            <button
                              type="button"
                              onClick={goToDetails}
                              className="btn btn-ember btn-lg w-full shrink-0 sm:w-auto"
                            >
                              {items.length > 1 ? `Continue with ${items.length} services` : "Continue with 1 service"}
                              <Icon name="arrow-right" size={17} />
                            </button>
                          </div>
                        </div>
                      ) : null}

                      <div className="mt-7 flex items-center gap-3">
                        <span aria-hidden="true" className="h-px flex-1 bg-mist/10" />
                        <span className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-mist/40">
                          {items.length > 0 ? "Add another service" : "Or pick it yourself"}
                        </span>
                        <span aria-hidden="true" className="h-px flex-1 bg-mist/10" />
                      </div>

                      <div className="mt-4">
                        <ServiceCombobox
                          value={items.length === 1 ? items[0]!.slug : null}
                          selectedSlugs={items.map((it) => it.slug)}
                          onSelect={(nextSlug) => addServiceAndReveal(nextSlug)}
                        />
                      </div>

                      <p className="mt-7 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-mist/40">
                        Popular right now
                      </p>
                      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                        {POPULAR.map((popularSlug) => {
                          const s = servicesBySlug[popularSlug]
                          if (!s) return null
                          const added = selectedSlugs.has(popularSlug)
                          return (
                            <button
                              key={popularSlug}
                              type="button"
                              aria-pressed={added}
                              onClick={() => {
                                if (added) removeService(popularSlug)
                                else addServiceAndReveal(popularSlug)
                              }}
                              className={cn(
                                "group flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all duration-300",
                                added
                                  ? "border-ember/60 bg-ember/[0.08] hover:border-ember"
                                  : "border-mist/12 bg-mist/[0.03] hover:border-ember/60 hover:bg-ember/[0.08]",
                              )}
                            >
                              <span className="flex min-w-0 items-center gap-3">
                                <span
                                  className={cn(
                                    "grid h-9 w-9 shrink-0 place-items-center rounded-full border",
                                    added
                                      ? "border-ember/40 bg-ember/15 text-ember-bright"
                                      : "border-mist/12 bg-ink/50 text-ember",
                                  )}
                                >
                                  <Icon name={s.icon} size={17} />
                                </span>
                                <span className="min-w-0">
                                  <span
                                    className={cn(
                                      "block truncate text-[0.92rem] font-semibold",
                                      added ? "text-ember-bright" : "text-mist group-hover:text-ember-bright",
                                    )}
                                  >
                                    {s.name}
                                  </span>
                                  <span className="mt-0.5 block truncate text-[0.76rem] text-mist/50">
                                    {added ? "Added · click to remove" : `${s.seasonal ? "Seasonal · " : ""}from ${tierFromPrice(popularSlug)}`}
                                  </span>
                                </span>
                              </span>
                              <Icon
                                name={added ? "check" : "plus"}
                                size={16}
                                className={cn(
                                  "shrink-0 transition-colors",
                                  added ? "text-ember-bright" : "text-mist/35 group-hover:text-ember",
                                )}
                              />
                            </button>
                          )
                        })}
                      </div>

                      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-mist/10 pt-5 text-[0.8rem] text-mist/55">
                        <span className="inline-flex items-center gap-2">
                          <Icon name="shield" size={15} className="text-ember" />
                          {tripFeeWaived
                            ? "20–30% below the Oregon median + waived trip fee"
                            : "20–30% below the Oregon median"}
                        </span>
                        <span className="inline-flex items-center gap-2">
                          <Icon name="lock" size={15} className="text-ember" />
                          No account or phone number needed
                        </span>
                        <span className="inline-flex items-center gap-2">
                          <Icon name="clock" size={15} className="text-ember" />
                          About 60 seconds
                        </span>
                      </div>
                    </div>

                    <p className="mt-5 text-[0.84rem] text-mist/50">
                      Don&apos;t see your job, or not sure what to call it? Call Aaron at{" "}
                      <a href="tel:+15035550123" className="link-wipe font-semibold text-mist">
                        (503) 555-0123
                      </a>{" "}
                      — he&apos;ll tell you straight.
                    </p>
                  </motion.div>
                ) : null}

                {/* ------------------------------ STEP 1: DETAILS --------------------------- */}
                {step === 1 && primaryItem ? (
                  <motion.div
                    key="step-details"
                    {...stepMotion}
                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="card-dark !p-6 sm:!p-8">
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-mist/10 pb-5">
                        <div className="flex min-w-0 items-start gap-3.5">
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ember/30 bg-ember/10 text-ember">
                            <Icon name={multi ? "hammer" : primaryItem.service.icon} size={21} />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-ember">
                              {multi
                                ? `${resolvedItems.length} services · one visit`
                                : `${primaryCategoryName}${primaryItem.service.seasonal ? " · Seasonal" : ""}`}
                            </p>
                            <h2 className="mt-1 font-display text-[clamp(1.4rem,2.6vw,1.9rem)] font-medium leading-tight tracking-[-0.025em] text-mist">
                              {multi
                                ? resolvedItems.map((it) => it.service.shortName).join(" + ")
                                : primaryItem.service.name}
                            </h2>
                            <p className="mt-1 max-w-lg text-[0.86rem] leading-relaxed text-mist/55">
                              {multi
                                ? `Set the size of each job below — we'll bundle everything into one visit ${tripFeeWaived ? "and waive the trip fee" : "with a single trip fee"}.`
                                : primaryItem.service.summary}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setStep(0)}
                          className="link-wipe shrink-0 text-[0.84rem] font-semibold text-mist/70 hover:text-ember-bright"
                        >
                          {multi ? "Change services" : "Change service"}
                        </button>
                      </div>

                      <div className="mt-6 space-y-7">
                        {/* Quantities — one per selected service */}
                        <div className="space-y-4">
                          {resolvedItems.map((it, idx) => {
                            const qtyId = multi ? `estimate-quantity-${it.slug}` : "estimate-quantity"
                            const qtyError = errors[`quantity:${it.slug}`]
                            return (
                              <div
                                key={it.slug}
                                className={cn(
                                  multi &&
                                    "rounded-2xl border border-mist/10 bg-mist/[0.02] p-4 sm:p-5",
                                )}
                              >
                                {multi ? (
                                  <div className="mb-4 flex items-start gap-3">
                                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ember/30 bg-ember/10 text-ember">
                                      <Icon name={it.service.icon} size={17} />
                                    </span>
                                    <div className="min-w-0">
                                      <p className="text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-ember">
                                        Service {idx + 1} of {resolvedItems.length}
                                      </p>
                                      <p className="mt-0.5 font-display text-[1.08rem] font-medium leading-tight tracking-[-0.015em] text-mist">
                                        {it.service.name}
                                      </p>
                                      <p className="mt-0.5 text-[0.78rem] leading-relaxed text-mist/50">
                                        {it.service.cardBenefit}
                                      </p>
                                    </div>
                                  </div>
                                ) : null}
                                <QuantityControl
                                  id={qtyId}
                                  unit={it.row.unit}
                                  median={it.row.median}
                                  value={it.quantity}
                                  error={qtyError}
                                  onChange={(v) => updateQuantity(it.slug, v)}
                                  onBlur={() => blurQuantity(it.slug)}
                                  onNudge={(dir) => nudgeQuantity(it.slug, dir)}
                                />
                              </div>
                            )
                          })}
                        </div>
                        {errors.scope ? <FieldError id="estimate-scope-error" message={errors.scope} /> : null}

                        <RadioCards
                          legend="Materials"
                          legendHint="Who's bringing the paint, parts or supplies?"
                          name="materials"
                          value={materials}
                          options={MATERIAL_OPTIONS}
                          onChange={setMaterials}
                          columns={2}
                        />

                        <RadioCards
                          legend="Condition"
                          legendHint="What shape is it in right now?"
                          name="condition"
                          value={condition}
                          options={CONDITION_OPTIONS}
                          onChange={setCondition}
                          columns={3}
                        />

                        <RadioCards
                          legend="Access"
                          legendHint="Where is the work happening?"
                          name="access"
                          value={access}
                          options={ACCESS_OPTIONS}
                          onChange={setAccess}
                          columns={3}
                        />

                        <RadioCards
                          legend="Timing"
                          legendHint="How soon do you need it done?"
                          name="urgency"
                          value={urgency}
                          options={URGENCY_OPTIONS}
                          onChange={setUrgency}
                          columns={3}
                        />

                        {/* Description */}
                        <div>
                          <div className="flex items-baseline justify-between gap-4">
                            <label htmlFor="estimate-description" className="text-[0.92rem] font-semibold text-mist">
                              Describe the job <span className="font-normal text-mist/45">(optional)</span>
                            </label>
                            <span className="text-[0.72rem] tabular-nums text-mist/40">{description.length}/600</span>
                          </div>
                          <textarea
                            id="estimate-description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value.slice(0, 600))}
                            rows={4}
                            maxLength={600}
                            placeholder="Leak under the kitchen sink, paint color, gate code, what you've already tried…"
                            className="field-dark mt-2 resize-none"
                          />
                        </div>

                        {/* Photo */}
                        <div>
                          <p className="text-[0.92rem] font-semibold text-mist">
                            Add a photo <span className="font-normal text-mist/45">(optional)</span>
                          </p>
                          <p className="mt-0.5 text-[0.8rem] leading-relaxed text-mist/50">
                            A quick picture helps Aaron confirm the scope — it goes straight to his inbox with your
                            estimate.
                          </p>

                          {photo ? (
                            <div className="mt-3 flex items-center gap-4 rounded-2xl border border-mist/12 bg-mist/[0.03] p-3">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={photo.dataUrl}
                                alt="Attached project photo preview"
                                className="h-20 w-24 shrink-0 rounded-xl object-cover"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[0.86rem] font-medium text-mist">
                                  {photo.name || "Project photo"}
                                </p>
                                <p className="mt-0.5 text-[0.76rem] text-mist/45">Resized and ready to send</p>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPhoto(null)
                                    setPhotoError(null)
                                  }}
                                  className="mt-1.5 text-[0.8rem] font-semibold text-ember-bright underline-offset-2 hover:underline"
                                >
                                  Remove photo
                                </button>
                              </div>
                            </div>
                          ) : (
                            <label
                              htmlFor="estimate-photo"
                              className={cn(
                                "mt-3 flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed p-4 transition-colors focus-within:ring-2 focus-within:ring-ember/70 focus-within:ring-offset-2 focus-within:ring-offset-ink",
                                photoBusy
                                  ? "border-ember/60 bg-ember/[0.06]"
                                  : "border-mist/20 bg-mist/[0.02] hover:border-ember/60 hover:bg-ember/[0.05]",
                              )}
                            >
                              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-mist/15 bg-ink/50 text-ember">
                                <Icon
                                  name={photoBusy ? "spinner" : "upload"}
                                  size={17}
                                  className={photoBusy ? "animate-spin" : undefined}
                                />
                              </span>
                              <span className="min-w-0">
                                <span className="block text-[0.88rem] font-semibold text-mist">
                                  {photoBusy ? "Processing photo…" : "Upload a photo"}
                                </span>
                                <span className="mt-0.5 block text-[0.76rem] text-mist/45">
                                  JPEG, PNG or WebP · we resize it for you
                                </span>
                              </span>
                              <input
                                ref={photoInputRef}
                                id="estimate-photo"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only"
                                onChange={(e) => void onPhotoPicked(e.target.files?.[0])}
                              />
                            </label>
                          )}
                          {photoError ? (
                            <p role="alert" className="mt-2 flex items-start gap-1.5 text-[0.8rem] font-medium text-red-300">
                              <Icon name="alert" size={14} className="mt-0.5 shrink-0" />
                              {photoError}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      <div className="mt-8 flex flex-col-reverse gap-3 border-t border-mist/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
                        <button type="button" onClick={() => setStep(0)} className="btn btn-ghost">
                          <Icon name="chevron-left" size={16} />
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (validateDetails()) setStep(2)
                          }}
                          className="btn btn-ember btn-lg"
                        >
                          Continue
                          <Icon name="arrow-right" size={17} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ) : null}

                {/* ------------------------------ STEP 2: EMAIL ----------------------------- */}
                {step === 2 && primaryItem ? (
                  <motion.div
                    key="step-contact"
                    {...stepMotion}
                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
                      <div className="lg:col-span-7">
                        <form onSubmit={submitQuote} noValidate className="card-dark relative !p-6 sm:!p-8">
                          <p className="font-display text-[1.35rem] font-medium leading-tight tracking-[-0.02em] text-mist">
                            Where should we send it?
                          </p>
                          <p className="mt-1.5 text-[0.88rem] leading-relaxed text-mist/55">
                            Your itemized price appears on the next screen and lands in your inbox with a copy for
                            your records.
                          </p>

                          {formError ? (
                            <div
                              role="alert"
                              className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-400/40 bg-red-400/10 p-3.5 text-[0.84rem] leading-relaxed text-red-100"
                            >
                              <Icon name="alert" size={16} className="mt-0.5 shrink-0" />
                              <span>{formError}</span>
                            </div>
                          ) : null}

                          <div className="mt-6 space-y-5">
                            <div>
                              <label htmlFor="estimate-email" className="block text-[0.88rem] font-semibold text-mist">
                                Email <span className="text-ember">*</span>
                              </label>
                              <input
                                id="estimate-email"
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
                                  if (err("email")) setErrors((p) => ({ ...p, email: "", "contact.email": "" }))
                                }}
                                aria-invalid={err("email") ? true : undefined}
                                aria-describedby={err("email") ? "estimate-email-error" : undefined}
                                placeholder="you@example.com"
                                className={cn("field-dark mt-2", err("email") && "field-error")}
                              />
                              <FieldError id="estimate-email-error" message={err("email")} />
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                              <div>
                                <label htmlFor="estimate-name" className="block text-[0.88rem] font-semibold text-mist">
                                  Name <span className="font-normal text-mist/45">(optional)</span>
                                </label>
                                <input
                                  id="estimate-name"
                                  name="name"
                                  type="text"
                                  autoComplete="name"
                                  value={name}
                                  onChange={(e) => setName(e.target.value)}
                                  aria-invalid={err("name") ? true : undefined}
                                  aria-describedby={err("name") ? "estimate-name-error" : undefined}
                                  placeholder="First name is plenty"
                                  className={cn("field-dark mt-2", err("name") && "field-error")}
                                />
                                <FieldError id="estimate-name-error" message={err("name")} />
                              </div>
                              <div>
                                <label htmlFor="estimate-phone" className="block text-[0.88rem] font-semibold text-mist">
                                  Phone <span className="font-normal text-mist/45">(optional)</span>
                                </label>
                                <input
                                  id="estimate-phone"
                                  name="phone"
                                  type="tel"
                                  inputMode="tel"
                                  autoComplete="tel"
                                  value={phone}
                                  onChange={(e) => setPhone(e.target.value)}
                                  aria-invalid={err("phone") ? true : undefined}
                                  aria-describedby={err("phone") ? "estimate-phone-error" : undefined}
                                  placeholder="(503) 555-0123"
                                  className={cn("field-dark mt-2", err("phone") && "field-error")}
                                />
                                <FieldError id="estimate-phone-error" message={err("phone")} />
                              </div>
                            </div>
                          </div>

                          {errors.photo ? (
                            <div className="mt-5">
                              <FieldError id="estimate-photo-error" message={errors.photo} />
                              <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="mt-1 text-[0.8rem] font-semibold text-ember-bright underline-offset-2 hover:underline"
                              >
                                Go back and choose a smaller photo
                              </button>
                            </div>
                          ) : null}

                          {/* Consent */}
                          <div className="mt-6">
                            <label className="flex cursor-pointer items-start gap-3 text-[0.84rem] leading-relaxed text-mist/70">
                              <input
                                id="estimate-consent"
                                type="checkbox"
                                checked={consent}
                                onChange={(e) => {
                                  setConsent(e.target.checked)
                                  if (e.target.checked)
                                    setErrors((p) => ({ ...p, consent: "", "contact.consent": "" }))
                                }}
                                aria-invalid={err("consent") ? true : undefined}
                                aria-describedby={err("consent") ? "estimate-consent-error" : undefined}
                                className="peer sr-only"
                              />
                              <span
                                aria-hidden="true"
                                className={cn(
                                  "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-all duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-ember peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-ink",
                                  consent ? "border-ember bg-ember text-ink" : "border-mist/30 bg-mist/5",
                                  err("consent") && "border-red-400",
                                )}
                              >
                                {consent ? <Icon name="check" size={13} strokeWidth={2.4} /> : null}
                              </span>
                              <span>
                                Email me this estimate and a copy for my records. I agree to be contacted about this
                                quote. <span className="text-ember">*</span>
                              </span>
                            </label>
                            <FieldError id="estimate-consent-error" message={err("consent")} />
                          </div>

                          {/* Honeypot — hidden from humans, irresistible to bots */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -left-[9999px] top-0 h-0 w-0 overflow-hidden"
                          >
                            <label htmlFor="estimate-website">Leave this field empty</label>
                            <input
                              id="estimate-website"
                              type="text"
                              name="honeypot"
                              tabIndex={-1}
                              autoComplete="off"
                              value={honeypot}
                              onChange={(e) => setHoneypot(e.target.value)}
                            />
                          </div>

                          <div className="mt-7 flex flex-col-reverse gap-3 border-t border-mist/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
                            <button
                              type="button"
                              onClick={() => setStep(1)}
                              disabled={submitting}
                              className="btn btn-ghost"
                            >
                              <Icon name="chevron-left" size={16} />
                              Back
                            </button>
                            <button type="submit" disabled={submitting} className="btn btn-ember btn-lg">
                              {submitting ? (
                                <>
                                  <Icon name="spinner" size={17} className="animate-spin" />
                                  Building your estimate…
                                </>
                              ) : (
                                <>
                                  Show my price
                                  <Icon name="arrow-right" size={17} />
                                </>
                              )}
                            </button>
                          </div>

                          <p className="mt-4 flex items-start gap-2 text-[0.76rem] leading-relaxed text-mist/45">
                            <Icon name="lock" size={13} className="mt-0.5 shrink-0 text-ember/80" />
                            No spam, no phone calls unless you ask, and no sharing your info. We only use your email
                            to send this estimate and booking details.
                          </p>
                        </form>
                      </div>

                      {/* Summary */}
                      <div className="lg:col-span-5">
                        <div className="rounded-card border border-mist/12 bg-mist/[0.03] p-5 sm:p-6">
                          <div className="flex items-center gap-3">
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ember/30 bg-ember/10 text-ember">
                              <Icon name={multi ? "hammer" : primaryItem.service.icon} size={19} />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-mist/45">
                                Your estimate so far
                              </p>
                              <p className="mt-0.5 truncate font-display text-[1.1rem] font-medium leading-tight tracking-[-0.015em] text-mist">
                                {multi ? `${resolvedItems.length} services · one visit` : primaryItem.service.name}
                              </p>
                            </div>
                          </div>

                          <dl className="mt-4 divide-y divide-mist/10 border-y border-mist/10">
                            {multi ? (
                              resolvedItems.map((it) => (
                                <MiniSummaryRow
                                  key={it.slug}
                                  label={it.service.shortName}
                                  value={`${it.quantity} ${it.row.unit.label}`}
                                />
                              ))
                            ) : (
                              <MiniSummaryRow
                                label="Scope"
                                value={`${primaryItem.quantity} ${primaryItem.row.unit.label}`}
                              />
                            )}
                            <MiniSummaryRow label="Materials" value={LABELS[materials] ?? materials} />
                            <MiniSummaryRow label="Condition" value={LABELS[condition] ?? condition} />
                            <MiniSummaryRow label="Access" value={LABELS[access] ?? access} />
                            <MiniSummaryRow label="Timing" value={LABELS[urgency] ?? urgency} />
                            {description.trim() ? (
                              <MiniSummaryRow label="Notes" value={`${description.trim().length} characters + details`} />
                            ) : null}
                            {photo ? <MiniSummaryRow label="Photo" value="1 attached" /> : null}
                          </dl>

                          <div className="mt-4 rounded-2xl border border-mist/10 bg-ink/40 p-4">
                            <p className="flex items-baseline justify-between gap-3 text-[0.82rem] text-mist/55">
                              <span>{multi ? "Combined Oregon median" : "Typical Oregon median"}</span>
                              <span className="font-display text-[1.2rem] font-medium tabular-nums text-mist/70 line-through decoration-mist/35">
                                {formatUsd(medianTotal)}
                              </span>
                            </p>
                            <p className="mt-2 flex items-start gap-2 text-[0.8rem] leading-relaxed text-mist/55">
                              <Icon name="spark" size={14} className="mt-0.5 shrink-0 text-ember" />
                              Your Heart &amp; Hammer price will land 20–30% below this median
                              {tripFeeWaived ? ", and the trip fee is waived" : ""} — shown on the next screen.
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="link-wipe mt-4 text-[0.82rem] font-semibold text-mist/65 hover:text-ember-bright"
                          >
                            Edit details
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>

            {step === 0 ? (
              <p className="mt-10 flex items-center gap-2 text-[0.78rem] text-mist/35">
                <LogoMark size={16} animate={false} title={null} className="text-ember/70" />
                Heart &amp; Hammer Handyman Services · Portland, OR · Sun–Fri 10 AM–6 PM Pacific
              </p>
            ) : null}
            </div>

            <div className="hidden min-[1200px]:col-span-1 min-[1200px]:block">
              <div className="sticky top-[calc(var(--nav-h)+1.5rem)]">
                <EstimateSidebar
                  step={step}
                  items={resolvedItems}
                  matching={plainMatches.length > 0}
                  description={description}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
