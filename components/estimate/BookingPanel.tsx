"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  FloatingArrow,
  FloatingPortal,
  arrow,
  autoUpdate,
  flip,
  offset,
  shift,
  size,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
} from "@floating-ui/react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Icon } from "@/components/brand/Icons"
import { LogoMark } from "@/components/brand/Logo"
import type { MonthAvailabilityDay, BookingRecord } from "@/lib/booking"
import type { QuoteResult } from "@/lib/quote"
import { track } from "@/lib/analytics"
import {
  dateKey,
  daysInMonth,
  formatDateLong,
  formatDateShort,
  monthKey,
  pacificNow,
  parseDateKey,
  shiftMonth,
  weekdayOfDateKey,
} from "@/lib/time"
import { cn, quoteServiceLabel, quoteServiceSlugs } from "@/lib/utils"

export interface DeliveryState {
  customer: "sent" | "queued"
  owner: "sent" | "queued"
}

interface BookingPanelProps {
  quote: QuoteResult
  email?: string | null
  initialBooking?: BookingRecord | null
  initialDelivery?: DeliveryState | null
}

interface SelectedSlot {
  date: string
  start: string
  startLabel: string
  endLabel: string
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]
const MAX_MONTHS_AHEAD = 5

function monthLabel(y: number, m: number): string {
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, 1)),
  )
}

function durationLabel(minutes: number): string {
  const hrs = minutes / 60
  const rounded = Math.round(hrs * 4) / 4
  if (rounded <= 1) return "about an hour"
  const whole = Math.floor(rounded)
  const frac = rounded - whole
  const fracLabel = frac === 0.25 ? "¼" : frac === 0.5 ? "½" : frac === 0.75 ? "¾" : ""
  if (whole === 0) return `${fracLabel} hour`
  if (frac === 0) return `${whole} hours`
  return `${whole}${fracLabel} hours`
}

function reasonText(reason: MonthAvailabilityDay["reason"]): string {
  switch (reason) {
    case "past":
      return "This date has passed"
    case "too-far":
      return "We open dates up to four months out"
    case "blocked":
      return "Fully booked on this date"
    case "closed":
      return "Closed Saturdays"
    case "full":
      return "This day is booked up"
    default:
      return "No availability"
  }
}

/* -------------------------------------------------------------------------- */
/* Confirmation view                                                           */
/* -------------------------------------------------------------------------- */

function BookingConfirmed({
  booking,
  quote,
  delivery,
  email,
}: {
  booking: BookingRecord
  quote: QuoteResult
  delivery: DeliveryState | null
  email?: string | null
}) {
  const reduce = useReducedMotion()
  const emailed = delivery?.customer === "sent"

  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="card-dark relative overflow-hidden !p-6 sm:!p-7"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_0%,rgb(var(--ember)/0.16),transparent_60%)]" />
      </div>
      <div className="relative text-center">
        <span className="relative mx-auto grid h-16 w-16 place-items-center rounded-full border border-ember/50 bg-ember/12 text-ember">
          {!reduce ? (
            <motion.span
              aria-hidden
              className="absolute inset-0 rounded-full border border-ember/60"
              initial={{ scale: 0.9, opacity: 0.7 }}
              animate={{ scale: 1.55, opacity: 0 }}
              transition={{ duration: 1.1, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            />
          ) : null}
          <motion.span
            initial={reduce ? false : { scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 420, damping: 18, delay: 0.1 }}
            className="grid h-9 w-9 place-items-center"
          >
            <Icon name="check" size={30} />
          </motion.span>
        </span>
        <h3 className="mt-4 font-display text-[1.65rem] font-medium leading-tight tracking-[-0.03em] text-mist">
          You&apos;re booked.
        </h3>
        <p className="mx-auto mt-2 max-w-xs text-[0.88rem] leading-relaxed text-mist/60">
          Aaron will arrive in the {booking.startLabel} window. We&apos;ll text or call if anything changes.
        </p>
      </div>

      <dl className="relative mt-6 space-y-0 divide-y divide-mist/10 rounded-2xl border border-mist/10 bg-ink/40 px-4 text-[0.86rem]">
        <div className="flex items-start gap-3 py-3">
          <dt className="sr-only">Service</dt>
          <dd className="flex items-start gap-3">
            <Icon name="hammer" size={17} className="mt-0.5 shrink-0 text-ember" />
            <span>
              <span className="block text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-mist/40">
                Service
              </span>
              <span className="mt-0.5 block font-medium text-mist">{quoteServiceLabel(quote)}</span>
            </span>
          </dd>
        </div>
        <div className="flex items-start gap-3 py-3">
          <dt className="sr-only">Date & time</dt>
          <dd className="flex items-start gap-3">
            <Icon name="calendar" size={17} className="mt-0.5 shrink-0 text-ember" />
            <span>
              <span className="block text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-mist/40">
                Date &amp; time · Pacific
              </span>
              <span className="mt-0.5 block font-medium text-mist">{formatDateLong(booking.date)}</span>
              <span className="mt-0.5 block text-mist/65">
                {booking.startLabel} – {booking.endLabel}
              </span>
            </span>
          </dd>
        </div>
        <div className="flex items-start gap-3 py-3">
          <dt className="sr-only">Booking reference</dt>
          <dd className="flex items-start gap-3">
            <Icon name="lock" size={17} className="mt-0.5 shrink-0 text-ember" />
            <span>
              <span className="block text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-mist/40">
                Booking reference
              </span>
              <span className="mt-0.5 block font-medium tabular-nums text-mist">
                {booking.id} · Estimate {quote.reference}
              </span>
            </span>
          </dd>
        </div>
      </dl>

      <div className="relative mt-5 rounded-2xl border border-mist/10 bg-mist/[0.04] p-4 text-[0.82rem] leading-relaxed text-mist/70">
        {emailed ? (
          <>
            <p className="flex items-start gap-2.5">
              <Icon name="mail" size={16} className="mt-0.5 shrink-0 text-ember" />
              <span>
                Confirmation sent{email ? ` to ${email}` : ""}. The email includes a calendar invite
                (<span className="font-medium text-mist">.ics</span>) — open it to add the visit to your calendar.
              </span>
            </p>
          </>
        ) : (
          <p className="flex items-start gap-2.5">
            <Icon name="alert" size={16} className="mt-0.5 shrink-0 text-ember" />
            <span>
              Your booking is saved. Our email service didn&apos;t respond right now, so the confirmation and
              calendar invite may be delayed — call{" "}
              <a href="tel:+15035550123" className="font-semibold text-mist underline decoration-ember/60">
                (503) 555-0123
              </a>{" "}
              if you need it right away.
            </span>
          </p>
        )}
        <p className="mt-3 flex items-start gap-2.5">
          <Icon name="phone" size={16} className="mt-0.5 shrink-0 text-mist/50" />
          <span>
            Need to move or cancel? Call or text{" "}
            <a
              href="tel:+15035550123"
              className="link-wipe font-semibold text-mist"
            >
              (503) 555-0123
            </a>{" "}
            with reference {booking.id}. No fees, just give us as much notice as you can.
          </span>
        </p>
      </div>

      <div className="relative mt-5 flex items-center justify-center gap-2 text-[0.76rem] text-mist/45">
        <LogoMark size={16} animate={false} title={null} className="text-ember" />
        Thanks for keeping it local.
      </div>
    </motion.div>
  )
}

/* -------------------------------------------------------------------------- */
/* Booking panel                                                               */
/* -------------------------------------------------------------------------- */

export function BookingPanel({ quote, email, initialBooking = null, initialDelivery = null }: BookingPanelProps) {
  const reduce = useReducedMotion()
  const now = useMemo(() => pacificNow(), [])
  const current = useMemo(() => parseDateKey(now.dateKey), [now.dateKey])

  const [booking, setBooking] = useState<BookingRecord | null>(initialBooking)
  const [delivery, setDelivery] = useState<DeliveryState | null>(
    initialDelivery ?? (initialBooking ? { customer: "sent", owner: "sent" } : null),
  )

  const [view, setView] = useState<{ y: number; m: number }>({ y: current.y, m: current.m })
  const [days, setDays] = useState<Record<string, MonthAvailabilityDay> | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadTick, setReloadTick] = useState(0)

  const [openDay, setOpenDay] = useState<string | null>(null)
  const [selected, setSelected] = useState<SelectedSlot | null>(null)
  const [notes, setNotes] = useState("")
  const [honeypot, setHoneypot] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [conflictNotice, setConflictNotice] = useState<string | null>(null)

  const dayRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const arrowRef = useRef<SVGSVGElement | null>(null)
  const popoverRef = useRef<HTMLDivElement | null>(null)

  const mk = monthKey(view.y, view.m)
  const minIndex = current.y * 12 + (current.m - 1)
  const maxIndex = current.y * 12 + (current.m - 1) + MAX_MONTHS_AHEAD
  const viewIndex = view.y * 12 + (view.m - 1)
  const canPrev = viewIndex > minIndex
  const canNext = viewIndex < maxIndex

  /* ---------------------------- availability fetch --------------------------- */

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setLoadError(null)
    fetch(`/api/availability?month=${mk}&minutes=${quote.durationMinutes}`, { cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json().catch(() => null)) as
          | { ok: boolean; days?: Record<string, MonthAvailabilityDay>; error?: string }
          | null
        if (!res.ok || !json?.ok || !json.days) {
          throw new Error(json?.error || "Availability is temporarily unavailable")
        }
        return json.days
      })
      .then((data) => {
        if (cancelled) return
        setDays(data)
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setDays(null)
        setLoadError(err instanceof Error ? err.message : "Availability is temporarily unavailable")
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [mk, quote.durationMinutes, reloadTick])

  /* --------------------------- slot popover (Floating UI) -------------------- */

  const slotsForOpenDay = openDay && days ? days[openDay]?.slots ?? [] : []
  const openDayAvailable = Boolean(openDay && days?.[openDay]?.available && slotsForOpenDay.length > 0)

  const { refs, floatingStyles, context, middlewareData } = useFloating({
    open: openDay !== null && openDayAvailable,
    onOpenChange: (open) => {
      if (!open) setOpenDay(null)
    },
    placement: "bottom",
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(10),
      flip({ padding: 12, fallbackPlacements: ["top"] }),
      shift({ padding: 12 }),
      size({
        padding: 12,
        apply({ availableHeight, elements }) {
          elements.floating.style.maxHeight = `${Math.min(Math.max(availableHeight, 200), 340)}px`
        },
      }),
      arrow({ element: arrowRef, padding: 12 }),
    ],
  })

  const dismiss = useDismiss(context)
  const role = useRole(context, { role: "dialog" })
  const { getFloatingProps } = useInteractions([dismiss, role])

  useEffect(() => {
    if (!openDay) return
    const el = dayRefs.current[openDay]
    if (el) refs.setReference(el)
  }, [openDay, refs, days])

  useEffect(() => {
    if (!openDay || !openDayAvailable) return
    const id = window.setTimeout(() => popoverRef.current?.focus({ preventScroll: true }), 30)
    return () => window.clearTimeout(id)
  }, [openDay, openDayAvailable])

  const side = context.placement.split("-")[0] as "top" | "right" | "bottom" | "left"
  const staticSide = { top: "bottom", right: "left", bottom: "top", left: "right" }[side]
  const arrowX = middlewareData.arrow?.x
  const arrowY = middlewareData.arrow?.y

  /* --------------------------------- calendar -------------------------------- */

  const firstWeekday = weekdayOfDateKey(dateKey(view.y, view.m, 1))
  const totalDays = daysInMonth(view.y, view.m)
  const cells: Array<{ key: string; day: number } | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: totalDays }, (_, i) => ({
      key: dateKey(view.y, view.m, i + 1),
      day: i + 1,
    })),
  ]

  const changeMonth = (delta: number) => {
    const next = shiftMonth(view.y, view.m, delta)
    const idx = next.y * 12 + (next.m - 1)
    if (idx < minIndex || idx > maxIndex) return
    setOpenDay(null)
    setView(next)
  }

  const chooseSlot = (dayKeyValue: string, slot: { start: string; label: string; endLabel: string }) => {
    setSelected({ date: dayKeyValue, start: slot.start, startLabel: slot.label, endLabel: slot.endLabel })
    setOpenDay(null)
    setSubmitError(null)
    setConflictNotice(null)
    track("booking_started", { service: quoteServiceSlugs(quote), date: dayKeyValue, start: slot.start })
  }

  const refetchAvailability = useCallback(() => {
    setReloadTick((t) => t + 1)
  }, [])

  /* --------------------------------- booking --------------------------------- */

  const confirmBooking = async () => {
    if (!selected || submitting) return
    setSubmitting(true)
    setSubmitError(null)
    setConflictNotice(null)
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: quote.reference,
          date: selected.date,
          start: selected.start,
          notes: notes.trim() || undefined,
          honeypot,
        }),
      })
      const json = (await res.json().catch(() => null)) as
        | {
            ok: boolean
            booking?: BookingRecord
            delivery?: DeliveryState
            error?: string
          }
        | null

      if (res.ok && json?.ok && json.booking) {
        setBooking(json.booking)
        setDelivery(json.delivery ?? { customer: "queued", owner: "queued" })
        setSelected(null)
        track("booking_completed", {
          service: quoteServiceSlugs(quote),
          date: json.booking.date,
          start: json.booking.start,
          price: quote.price.amount,
        })
        return
      }

      if (res.status === 409) {
        if (json?.booking) {
          // Already booked from a previous session — show that confirmation.
          setBooking(json.booking)
          setDelivery({ customer: "queued", owner: "queued" })
          setSelected(null)
          return
        }
        setSelected(null)
        setConflictNotice("That time was just taken. We refreshed the calendar — please pick another slot.")
        refetchAvailability()
        return
      }

      if (res.status === 429) {
        setSubmitError("Too many attempts. Please wait a few minutes and try again.")
        return
      }

      setSubmitError(json?.error || "We couldn't confirm that time. Please try again or call (503) 555-0123.")
      if (res.status === 400) refetchAvailability()
    } catch {
      setSubmitError("We couldn't reach the server. Check your connection and try again.")
    } finally {
      setSubmitting(false)
    }
  }

  if (booking) {
    return (
      <div id="book" className="scroll-mt-28">
        <BookingConfirmed booking={booking} quote={quote} delivery={delivery} email={email} />
      </div>
    )
  }

  return (
    <div id="book" className="card-dark scroll-mt-28 !p-5 sm:!p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow flex items-center gap-2.5 !text-[0.68rem]">
            <span aria-hidden className="inline-block h-px w-6 bg-ember/70" />
            Book the visit
          </p>
          <h3 className="mt-2.5 font-display text-[1.55rem] font-medium leading-[1.05] tracking-[-0.025em] text-mist">
            Pick a time that works.
          </h3>
        </div>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-mist/15 bg-mist/5 text-ember">
          <Icon name="calendar" size={19} />
        </span>
      </div>

      <p className="mt-2.5 text-[0.85rem] leading-relaxed text-mist/60">
        This visit is blocked for {durationLabel(quote.durationMinutes)} ({quote.durationMinutes} min). All times
        Pacific, Sun–Fri 10 AM–6 PM.
      </p>

      {/* Month navigation */}
      <div className="mt-5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => changeMonth(-1)}
          disabled={!canPrev}
          aria-label="Previous month"
          className="grid h-9 w-9 place-items-center rounded-full border border-mist/15 text-mist transition-colors hover:border-ember hover:text-ember-bright disabled:pointer-events-none disabled:opacity-30"
        >
          <Icon name="chevron-left" size={16} />
        </button>
        <p aria-live="polite" className="font-display text-[1.08rem] font-medium tracking-[-0.015em] text-mist">
          {monthLabel(view.y, view.m)}
        </p>
        <button
          type="button"
          onClick={() => changeMonth(1)}
          disabled={!canNext}
          aria-label="Next month"
          className="grid h-9 w-9 place-items-center rounded-full border border-mist/15 text-mist transition-colors hover:border-ember hover:text-ember-bright disabled:pointer-events-none disabled:opacity-30"
        >
          <Icon name="chevron-right" size={16} />
        </button>
      </div>

      {/* Weekday header */}
      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-mist/35">
        {WEEKDAYS.map((w) => (
          <span key={w} className="py-1">
            {w}
          </span>
        ))}
      </div>

      {/* Grid */}
      {loading && !days ? (
        <div className="mt-1 grid grid-cols-7 gap-1" aria-hidden="true">
          {Array.from({ length: 35 }, (_, i) => (
            <div key={i} className="aspect-square animate-pulse rounded-xl bg-mist/[0.06]" />
          ))}
        </div>
      ) : loadError ? (
        <div className="mt-3 rounded-2xl border border-mist/10 bg-ink/50 p-4 text-center">
          <p className="text-[0.86rem] text-mist/70">{loadError}</p>
          <button
            type="button"
            onClick={refetchAvailability}
            className="mt-3 inline-flex items-center gap-2 rounded-pill border border-mist/20 px-4 py-2 text-[0.82rem] font-semibold text-mist transition-colors hover:border-ember hover:text-ember-bright"
          >
            <Icon name="sparkles" size={14} />
            Try again
          </button>
        </div>
      ) : (
        <div className={cn("mt-1 grid grid-cols-7 gap-1 transition-opacity", loading && "opacity-50")}>
          {cells.map((cell, i) => {
            if (!cell) return <span key={`blank-${i}`} aria-hidden="true" />
            const info = days?.[cell.key]
            const available = Boolean(info?.available && info.slots.length > 0)
            const isOpen = openDay === cell.key
            const isSelected = selected?.date === cell.key
            const isToday = cell.key === now.dateKey
            return (
              <button
                key={cell.key}
                ref={(el) => {
                  dayRefs.current[cell.key] = el
                }}
                type="button"
                disabled={!available}
                onClick={() => {
                  if (!available) return
                  setOpenDay((cur) => (cur === cell.key ? null : cell.key))
                  setSubmitError(null)
                }}
                aria-expanded={available ? isOpen : undefined}
                aria-haspopup={available ? "dialog" : undefined}
                aria-label={
                  available
                    ? `${formatDateLong(cell.key)} — ${info!.availableCount} time${info!.availableCount === 1 ? "" : "s"} available`
                    : `${formatDateLong(cell.key)} — ${reasonText(info?.reason)}`
                }
                title={available ? undefined : reasonText(info?.reason)}
                className={cn(
                  "relative grid aspect-square place-items-center rounded-xl text-[0.82rem] font-medium tabular-nums transition-all duration-200",
                  isSelected
                    ? "bg-ember text-ink shadow-glow-sm"
                    : available
                      ? isOpen
                        ? "border border-ember bg-ember/15 text-ember-bright"
                        : "border border-mist/10 bg-mist/[0.03] text-mist hover:border-ember/70 hover:bg-ember/10 hover:text-ember-bright"
                      : "cursor-not-allowed border border-transparent text-mist/20",
                  isToday && !isSelected && available && "ring-1 ring-inset ring-mist/30",
                )}
              >
                {cell.day}
                {available && !isSelected ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute bottom-1.5 h-1 w-1 rounded-full",
                      isOpen ? "bg-ember-bright" : "bg-ember/80",
                    )}
                  />
                ) : null}
              </button>
            )
          })}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.7rem] text-mist/40">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-ember" />
          Available
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full border border-mist/30" />
          Today
        </span>
        <span className="ml-auto">Saturdays closed</span>
      </div>

      {conflictNotice ? (
        <p
          role="status"
          className="mt-4 flex items-start gap-2.5 rounded-2xl border border-ember/30 bg-ember/10 p-3.5 text-[0.83rem] leading-relaxed text-mist/85"
        >
          <Icon name="alert" size={16} className="mt-0.5 shrink-0 text-ember" />
          {conflictNotice}
        </p>
      ) : null}

      {/* Selected slot + confirm */}
      <AnimatePresence initial={false}>
        {selected ? (
          <motion.div
            key={`${selected.date}-${selected.start}`}
            initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0, marginTop: 0 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, height: "auto", marginTop: 16 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="rounded-2xl border border-ember/40 bg-ember/[0.07] p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-ember">Your slot</p>
                  <p className="mt-1.5 font-display text-[1.12rem] font-medium leading-tight tracking-[-0.015em] text-mist">
                    {formatDateLong(selected.date)}
                  </p>
                  <p className="mt-0.5 text-[0.86rem] text-mist/70">
                    {selected.startLabel} – {selected.endLabel} Pacific
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelected(null)
                    setSubmitError(null)
                    if (selected.date.startsWith(mk)) setOpenDay(selected.date)
                  }}
                  className="link-wipe shrink-0 text-[0.8rem] font-semibold text-mist/70 hover:text-ember-bright"
                >
                  Change time
                </button>
              </div>

              <label htmlFor="booking-notes" className="mt-4 block text-[0.78rem] font-medium text-mist/70">
                Anything Aaron should know? <span className="text-mist/40">(optional)</span>
              </label>
              <textarea
                id="booking-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={400}
                rows={2}
                placeholder="Gate code, parking, dog in the yard…"
                className="field-dark mt-1.5 resize-none !py-2.5 text-[0.9rem]"
              />

              {/* Honeypot — bots fill it, humans never see it */}
              <label aria-hidden="true" className="absolute -left-[9999px] top-0 h-0 w-0 overflow-hidden">
                Leave this field empty
                <input
                  type="text"
                  name="honeypot"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </label>

              {submitError ? (
                <p
                  role="alert"
                  className="mt-3 flex items-start gap-2 rounded-xl border border-red-400/40 bg-red-400/10 p-3 text-[0.83rem] leading-relaxed text-red-100"
                >
                  <Icon name="alert" size={15} className="mt-0.5 shrink-0" />
                  {submitError}
                </p>
              ) : null}

              <button
                type="button"
                onClick={confirmBooking}
                disabled={submitting}
                className="btn btn-ember mt-4 w-full"
              >
                {submitting ? (
                  <>
                    <Icon name="spinner" size={16} className="animate-spin" />
                    Reserving your slot…
                  </>
                ) : (
                  <>
                    Confirm booking
                    <Icon name="arrow-right" size={16} />
                  </>
                )}
              </button>
              <p className="mt-2.5 text-center text-[0.72rem] leading-relaxed text-mist/40">
                No deposit. You&apos;ll get a confirmation email with a calendar invite.
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <p className="mt-5 flex items-start gap-2 text-[0.76rem] leading-relaxed text-mist/45">
        <Icon name="shield" size={14} className="mt-0.5 shrink-0 text-ember/80" />
        Booking is free and flexible. If the job turns out differently on site, we re-quote before any extra work.
      </p>

      {/* Slot popover */}
      <FloatingPortal>
        <AnimatePresence>
          {openDay && openDayAvailable ? (
            <motion.div
              ref={(node) => {
                refs.setFloating(node)
                popoverRef.current = node
              }}
              tabIndex={-1}
              style={{ ...floatingStyles, zIndex: 96 }}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 460, damping: 32, mass: 0.65 }}
              {...getFloatingProps({
                "aria-label": `Available times for ${formatDateShort(openDay)}`,
              })}
              className="flex w-[min(20rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-mist/15 bg-ink/97 text-mist shadow-lift outline-none backdrop-blur-2xl"
            >
              <div className="flex items-center justify-between gap-3 border-b border-mist/10 px-4 py-3">
                <div>
                  <p className="font-display text-[1.02rem] font-medium leading-tight tracking-[-0.015em]">
                    {formatDateShort(openDay)}
                  </p>
                  <p className="mt-0.5 text-[0.72rem] text-mist/50">
                    {slotsForOpenDay.length} start time{slotsForOpenDay.length === 1 ? "" : "s"} ·{" "}
                    {durationLabel(quote.durationMinutes)} visit
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenDay(null)}
                  aria-label="Close time picker"
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-mist/50 transition-colors hover:bg-mist/10 hover:text-mist"
                >
                  <Icon name="close" size={13} />
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2" data-lenis-prevent>
                <ul className="grid gap-1">
                  {slotsForOpenDay.map((slot) => {
                    const active = selected?.date === openDay && selected.start === slot.start
                    return (
                      <li key={slot.start}>
                        <button
                          type="button"
                          onClick={() => chooseSlot(openDay, slot)}
                          className={cn(
                            "flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-[0.86rem] font-medium transition-colors",
                            active
                              ? "border-ember bg-ember/15 text-ember-bright"
                              : "border-transparent text-mist hover:border-ember/50 hover:bg-ember/10 hover:text-ember-bright",
                          )}
                        >
                          <span className="tabular-nums">
                            {slot.label} – {slot.endLabel}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[0.72rem] font-semibold text-mist/45">
                            Select
                            <Icon name="arrow-right" size={12} />
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
              <FloatingArrow
                ref={arrowRef}
                context={context}
                width={12}
                height={6}
                tipRadius={1.5}
                className="fill-ink"
                stroke="rgb(var(--mist) / 0.15)"
                strokeWidth={1}
                style={{
                  ...(arrowX != null ? { left: arrowX } : {}),
                  ...(arrowY != null ? { top: arrowY } : {}),
                  [staticSide]: "-6px",
                }}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </FloatingPortal>
    </div>
  )
}
