"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { Icon } from "@/components/brand/Icons"
import { Tooltip } from "@/components/ui/Tooltip"
import { Counter } from "@/components/ui/Counter"
import { BookingPanel, type DeliveryState } from "@/components/estimate/BookingPanel"
import type { BookingRecord } from "@/lib/booking"
import type { QuoteResult } from "@/lib/quote"
import { servicesBySlug } from "@/data/services"
import { formatUsd, quoteServiceLabel } from "@/lib/utils"

interface QuoteRevealProps {
  quote: QuoteResult
  delivery: DeliveryState
  email?: string | null
  initialBooking?: BookingRecord | null
  onReset: () => void
}

function durationText(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours === 0) return `${mins} minutes`
  if (mins === 0) return `${hours} hour${hours === 1 ? "" : "s"}`
  return `${hours} hr ${mins} min`
}

export function QuoteReveal({ quote, delivery: deliveryProp, email, initialBooking = null, onReset }: QuoteRevealProps) {
  const reduce = useReducedMotion()
  const [delivery, setDelivery] = useState<DeliveryState>(deliveryProp)
  const [retrying, setRetrying] = useState(false)
  const [retryError, setRetryError] = useState<string | null>(null)
  const [retryCounted, setRetryCounted] = useState(0)
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setDelivery(deliveryProp)
  }, [deliveryProp])

  useEffect(() => {
    sectionRef.current?.focus({ preventScroll: true })
  }, [quote.reference])

  const retryEmail = async () => {
    if (retrying) return
    setRetrying(true)
    setRetryError(null)
    try {
      const res = await fetch(`/api/quote/${quote.reference}`, { method: "POST" })
      const json = (await res.json().catch(() => null)) as
        | { ok: boolean; delivery?: DeliveryState; error?: string }
        | null
      if (res.ok && json?.ok && json.delivery) {
        setDelivery(json.delivery)
        if (json.delivery.customer === "sent") setRetryCounted((c) => c + 1)
        return
      }
      setRetryError(json?.error || "Still couldn't send the email. Your quote is saved — try again in a moment.")
    } catch {
      setRetryError("Couldn't reach the server. Your quote is saved under this reference — try again in a moment.")
    } finally {
      setRetrying(false)
    }
  }

  const median = quote.oregon.median
  const price = quote.price.amount
  const ratio = median > 0 ? Math.min(1, price / median) : 0.75
  const savingsPercent = Math.round(quote.savings.percent)
  const items = quote.items ?? []
  const multi = items.length > 1
  const serviceLabel = quoteServiceLabel(quote)
  const tripWaived = Boolean(quote.tripFee?.waived)
  const tripStandard = quote.tripFee?.standard ?? 0

  return (
    <div ref={sectionRef} tabIndex={-1} className="outline-none">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
        {/* Left column — the number */}
        <div className="lg:col-span-7">
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="eyebrow flex flex-wrap items-center gap-3">
              <span aria-hidden className="inline-block h-px w-8 bg-ember/70" />
              Estimate {quote.reference} · {serviceLabel}
            </p>
            <h2 className="mt-4 text-display-md text-mist">Here&apos;s your number.</h2>
            <p className="mt-4 max-w-xl text-[0.98rem] leading-relaxed text-mist/65">
              {multi
                ? `${items.length} services, one visit${tripWaived ? " with the trip fee waived" : " and one trip fee"}. Each service is priced below, then combined into your total — built from real Oregon benchmarks, held 20–30% below the typical median${tripWaived ? ", plus your waived trip fee" : ""}, and itemized so you can see exactly where every dollar goes.`
                : `${quote.scopeNote} Built from real Oregon benchmarks, held 20–30% below the typical median${tripWaived ? ", with the trip fee waived" : ""}, and itemized so you can see exactly where every dollar goes.`}
            </p>
          </motion.div>

          {/* Delivery status */}
          <div className="mt-6">
            {delivery.customer === "sent" ? (
              <motion.p
                key={retryCounted}
                initial={reduce ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-start gap-2.5 rounded-2xl border border-mist/12 bg-mist/[0.04] px-4 py-3 text-[0.85rem] leading-relaxed text-mist/75"
              >
                <Icon name="mail" size={17} className="mt-0.5 shrink-0 text-ember" />
                <span>
                  {retryCounted > 0 ? "Sent! " : ""}
                  Emailed{email ? ` to ${email}` : " to you"} — with the booking link, itemized breakdown and a note
                  from Aaron.{" "}
                  <span className="text-mist/45">Check spam if it&apos;s not there in a minute.</span>
                </span>
              </motion.p>
            ) : (
              <div className="rounded-2xl border border-ember/35 bg-ember/[0.08] p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ember/15 text-ember">
                    <Icon name="shield" size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-[1.15rem] font-medium leading-tight tracking-[-0.015em] text-mist">
                      We saved your quote.
                    </p>
                    <p className="mt-1.5 text-[0.85rem] leading-relaxed text-mist/70">
                      Our email service didn&apos;t answer just now, but this estimate is saved under reference{" "}
                      <strong className="font-semibold text-mist">{quote.reference}</strong> and Aaron can still see
                      it. Keep this page open, or retry the email — the price won&apos;t change.
                    </p>
                    {retryError ? (
                      <p role="alert" className="mt-2.5 text-[0.82rem] text-red-200">
                        {retryError}
                      </p>
                    ) : null}
                    <button
                      type="button"
                      onClick={retryEmail}
                      disabled={retrying}
                      className="mt-3.5 inline-flex items-center gap-2 rounded-pill border border-ember/60 bg-ink/40 px-4 py-2 text-[0.82rem] font-semibold text-mist transition-colors hover:border-ember hover:bg-ember/15 hover:text-ember-bright disabled:opacity-60"
                    >
                      {retrying ? (
                        <>
                          <Icon name="spinner" size={14} className="animate-spin" />
                          Sending…
                        </>
                      ) : (
                        <>
                          <Icon name="mail" size={14} className="text-ember" />
                          Retry sending email
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Price — mask and lift + count-up */}
          <div className="mt-9">
            <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
              <div className="overflow-hidden pb-1">
                <motion.div
                  initial={reduce ? { opacity: 0 } : { y: "112%", opacity: 0 }}
                  animate={reduce ? { opacity: 1 } : { y: "0%", opacity: 1 }}
                  transition={{ duration: 1.05, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-baseline gap-1 font-display text-[clamp(4rem,10vw,7.25rem)] font-medium leading-[0.86] tracking-[-0.06em] text-mist"
                >
                  <span className="text-[0.5em] font-normal tracking-normal text-ember">$</span>
                  <Counter
                    value={price}
                    duration={1.35}
                    format={(n) => String(Math.round(n))}
                    className="tabular-nums"
                  />
                </motion.div>
              </div>

              <motion.div
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 360, damping: 24, delay: 0.65 }}
                className="mb-1.5"
              >
                <span className="chip chip-ember">
                  <Icon name="spark" size={12} />
                  You save {formatUsd(quote.savings.amount)} · {savingsPercent}% below median
                </span>
              </motion.div>
            </div>

            <motion.p
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.86rem] text-mist/60"
            >
              <span className="inline-flex items-center gap-2">
                <Icon name="clock" size={15} className="text-ember" />
                About {durationText(quote.durationMinutes)} ({quote.hours} hrs billed)
              </span>
              <span aria-hidden className="hidden h-1 w-1 rounded-full bg-mist/25 sm:block" />
              <span className="inline-flex items-center gap-2">
                <Icon name="hammer" size={15} className="text-ember" />
                {multi ? `${items.length} services` : `${quote.inputs.quantity} ${quote.inputs.unitShort}`}
              </span>
            </motion.p>
          </div>

          {/* Savings comparison bars */}
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 rounded-card border border-mist/10 bg-mist/[0.03] p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-4">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-mist/45">
                Your price vs. typical Oregon median
              </p>
              <span className="hidden text-[0.72rem] text-mist/40 sm:inline">
                {formatUsd(quote.oregon.low)}–{formatUsd(quote.oregon.high)} typical range
              </span>
            </div>

            <div className="mt-5 space-y-5">
              {/* Oregon median bar */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-[0.86rem] text-mist/60">
                    Typical {quote.oregon.region} median
                    <Tooltip content={quote.tooltips.oregonMedian} placement="top">
                      <button
                        type="button"
                        aria-label="How the Oregon median is calculated"
                        className="grid h-5 w-5 place-items-center rounded-full text-mist/40 transition-colors hover:text-ember"
                      >
                        <Icon name="info" size={13} />
                      </button>
                    </Tooltip>
                  </span>
                  <span className="font-display text-[1.2rem] font-medium tabular-nums leading-none tracking-[-0.02em] text-mist/45 line-through decoration-mist/35 decoration-2">
                    {formatUsd(median)}
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-pill bg-mist/10">
                  <motion.div
                    className="h-full w-full origin-left rounded-pill bg-mist/25"
                    initial={reduce ? false : { scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.95, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
              </div>

              {/* Heart & Hammer bar */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-mist">
                    Heart &amp; Hammer
                    <Tooltip content={quote.tooltips.heartAndHammer} placement="top">
                      <button
                        type="button"
                        aria-label="How your Heart & Hammer price is calculated"
                        className="grid h-5 w-5 place-items-center rounded-full text-mist/40 transition-colors hover:text-ember"
                      >
                        <Icon name="info" size={13} />
                      </button>
                    </Tooltip>
                  </span>
                  <span className="font-display text-[1.45rem] font-semibold tabular-nums leading-none tracking-[-0.02em] text-ember-bright">
                    {formatUsd(price)}
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-pill bg-mist/10">
                  <motion.div
                    className="h-full w-full origin-left rounded-pill bg-gradient-to-r from-ember to-ember-bright shadow-[0_0_20px_rgb(var(--ember)/0.45)]"
                    initial={reduce ? false : { scaleX: 0 }}
                    animate={{ scaleX: ratio }}
                    transition={{ duration: 1.1, delay: 0.75, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-mist/10 pt-4">
              <span className="inline-flex items-center gap-1.5 text-[0.82rem] text-mist/60">
                You keep{" "}
                <strong className="font-semibold text-ember-bright">{formatUsd(quote.savings.amount)}</strong> in your
                pocket
                <Tooltip content={quote.tooltips.savings} placement="top">
                  <button
                    type="button"
                    aria-label="How savings are calculated"
                    className="grid h-5 w-5 place-items-center rounded-full text-mist/40 transition-colors hover:text-ember"
                  >
                    <Icon name="info" size={13} />
                  </button>
                </Tooltip>
              </span>
              <span className="chip chip-dark text-mist/70">
                −{savingsPercent}% vs median
              </span>
            </div>
          </motion.div>

          {/* Services in this visit (multi-service estimates) */}
          {multi ? (
            <motion.div
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8"
            >
              <h3 className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-mist/45">
                Services in this visit
              </h3>
              <ul className="mt-3 space-y-2.5">
                {items.map((item) => {
                  const svc = servicesBySlug[item.service.slug]
                  return (
                    <li key={item.service.slug} className="rounded-2xl border border-mist/10 bg-mist/[0.03] p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ember/25 bg-ember/10 text-ember">
                            <Icon name={svc?.icon ?? "hammer"} size={17} />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[0.94rem] font-semibold text-mist">{item.service.name}</p>
                            <p className="mt-0.5 text-[0.78rem] text-mist/50">
                              {item.inputs.quantity.toLocaleString("en-US")} {item.inputs.unitShort} · ~{item.hours} hrs
                              on site
                            </p>
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-display text-[1.15rem] font-semibold tabular-nums leading-none tracking-[-0.02em] text-mist">
                            {formatUsd(item.price)}
                          </p>
                          <p className="mt-1 text-[0.72rem] tabular-nums text-mist/40 line-through decoration-mist/30">
                            {formatUsd(item.oregon.median)} median
                          </p>
                        </div>
                      </div>
                      <p className="mt-3 text-[0.78rem] leading-relaxed text-mist/45">{item.scopeNote}</p>
                    </li>
                  )
                })}
              </ul>
              {tripWaived ? (
                <p className="mt-3 flex items-center gap-2 text-[0.8rem] text-mist/55">
                  <Icon name="spark" size={14} className="shrink-0 text-ember" />
                  Trip fee waived — {formatUsd(tripStandard)} off this visit.
                </p>
              ) : null}
            </motion.div>
          ) : null}

          {/* Line items */}
          <div className="mt-8">
            <h3 className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-mist/45">
              What makes up your price
            </h3>
            <ul className="mt-3 divide-y divide-mist/10 border-y border-mist/10">
              {quote.lineItems.map((item, i) => (
                <motion.li
                  key={item.id}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.75 + i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-start justify-between gap-4 py-4"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-mist/12 bg-mist/[0.04] text-ember">
                      <Icon
                        name={item.id === "labor" ? "hammer" : item.id === "materials" ? "shelf" : "map"}
                        size={15}
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-1.5 text-[0.95rem] font-semibold text-mist">
                        {item.label}
                        {item.id === "trip" && tripWaived ? (
                          <span className="rounded-full border border-ember/40 bg-ember/15 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-ember-bright">
                            Waived
                          </span>
                        ) : null}
                        <Tooltip content={item.tooltip} placement="top-start">
                          <button
                            type="button"
                            aria-label={`How ${item.label.toLowerCase()} is calculated`}
                            className="grid h-5 w-5 place-items-center rounded-full text-mist/40 transition-colors hover:text-ember"
                          >
                            <Icon name="info" size={13} />
                          </button>
                        </Tooltip>
                      </p>
                      <p className="mt-0.5 text-[0.8rem] leading-relaxed text-mist/50">{item.detail}</p>
                    </div>
                  </div>
                  {item.id === "trip" && tripWaived ? (
                    <span className="flex shrink-0 items-baseline gap-2 font-display tabular-nums tracking-[-0.02em]">
                      {tripStandard > 0 ? (
                        <span className="text-[0.9rem] font-medium text-mist/35 line-through decoration-mist/35">
                          {formatUsd(tripStandard)}
                        </span>
                      ) : null}
                      <span className="text-[1.15rem] font-semibold leading-none text-ember-bright">
                        {formatUsd(item.amount)}
                      </span>
                    </span>
                  ) : (
                    <span className="shrink-0 font-display text-[1.15rem] font-semibold tabular-nums leading-none tracking-[-0.02em] text-mist">
                      {formatUsd(item.amount)}
                    </span>
                  )}
                </motion.li>
              ))}
            </ul>
            <div className="mt-4 flex items-baseline justify-between gap-4 rounded-2xl border border-ember/30 bg-ember/[0.07] px-4 py-4 sm:px-5">
              <div>
                <p className="font-display text-[1.18rem] font-semibold tracking-[-0.02em] text-mist">Your total</p>
                <p className="mt-0.5 text-[0.76rem] text-mist/50">
                  {multi
                    ? `${items.length} services · ${quote.reference}`
                    : `${quote.inputs.quantity} ${quote.inputs.unitLabel} · ${quote.reference}`}
                </p>
              </div>
              <p className="font-display text-[2rem] font-semibold tabular-nums leading-none tracking-[-0.04em] text-ember-bright">
                {formatUsd(price)}
              </p>
            </div>
          </div>

          {/* Rationale */}
          {quote.rationale.length > 0 ? (
            <div className="mt-8">
              <h3 className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-mist/45">
                Why this price
              </h3>
              <ul className="mt-3 space-y-2.5">
                {quote.rationale.map((line) => (
                  <li key={line} className="flex items-start gap-2.5 text-[0.9rem] leading-relaxed text-mist/75">
                    <Icon name="check" size={16} className="mt-0.5 shrink-0 text-ember" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {/* Disclaimers */}
          <div className="mt-8 rounded-2xl border border-mist/10 bg-ink/40 p-4 sm:p-5">
            <p className="text-[0.86rem] font-semibold text-mist/85">{quote.disclaimers[0]}</p>
            <ul className="mt-2.5 space-y-1.5">
              {quote.disclaimers.slice(1).map((d) => (
                <li key={d} className="flex items-start gap-2 text-[0.78rem] leading-relaxed text-mist/50">
                  <span aria-hidden className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-mist/35" />
                  {d}
                </li>
              ))}
            </ul>
          </div>

          {/* CTAs */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <a href="#book" className="btn btn-ember btn-lg">
              Book this visit
              <Icon name="calendar" size={18} />
            </a>
            <button type="button" onClick={onReset} className="btn btn-ghost">
              Start a new estimate
            </button>
          </div>
          <p className="mt-4 text-[0.82rem] leading-relaxed text-mist/50">
            Not ready to pick a time? Call or text{" "}
            <a href="tel:+15035550123" className="link-wipe font-semibold text-mist">
              (503) 555-0123
            </a>{" "}
            with reference {quote.reference} — Aaron will walk through it with you.
          </p>
        </div>

        {/* Right column — booking */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--nav-h)+1.25rem)]">
            <BookingPanel
              quote={quote}
              email={email}
              initialBooking={initialBooking}
              initialDelivery={delivery}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
