import "server-only"

import pricingJson from "@/data/pricing.json"
import { servicesBySlug } from "@/data/services"
import {
  clamp,
  formatUsd,
  makeReference,
  pluralize,
} from "@/lib/utils"
import type { Access, Condition, Materials, QuoteRequest, Urgency } from "@/lib/schemas"

/* -------------------------------------------------------------------------- */
/* Types                                                                       */
/* -------------------------------------------------------------------------- */

interface UnitSpec {
  label: string
  short: string
  min: number
  max: number
  step: number
  default: number
}

interface PricingRow {
  name: string
  category: string
  median: number
  medianLow: number
  medianHigh: number
  unit: UnitSpec
  baseHours: number
  hoursPerExtraUnit: number
  minHours: number
  materials: number
  scopeNote: string
}

const pricing = pricingJson as unknown as {
  meta: { region: string; currency: string; updated: string; note: string; laborRate: number; tripFee: number; minimumHours: number }
  services: Record<string, PricingRow>
}

export interface QuoteLineItem {
  id: "labor" | "materials" | "trip"
  label: string
  detail: string
  amount: number
  tooltip: string
}

export interface QuoteResult {
  reference: string
  createdAt: string
  service: { slug: string; name: string; category: string }
  inputs: {
    quantity: number
    unitLabel: string
    unitShort: string
    materials: Materials
    condition: Condition
    access: Access
    urgency: Urgency
    description: string
  }
  hours: number
  durationMinutes: number
  lineItems: QuoteLineItem[]
  price: { amount: number }
  oregon: { median: number; low: number; high: number; region: string }
  savings: { amount: number; percent: number }
  discountRate: number
  rationale: string[]
  tooltips: {
    oregonMedian: string
    heartAndHammer: string
    savings: string
  }
  disclaimers: string[]
  generatedBy: "deterministic-engine" | "freebuff-adapter"
  scopeNote: string
}

export const QUOTE_DISCLAIMERS = [
  "This is an estimate. Final price is confirmed after review.",
  "Oregon median figures are benchmarks for typical Portland-area jobs, not quotes from other companies.",
  "Prices assume safe, reasonable access. Hidden damage or code issues are quoted separately before any extra work.",
] as const

const CONDITION_MULT: Record<Condition, number> = { easy: 0.9, typical: 1, tough: 1.15 }
const ACCESS_MULT: Record<Access, number> = { indoor: 1, outdoor: 1.04, ladder: 1.12 }
const URGENCY_MULT: Record<Urgency, number> = { standard: 1, priority: 1.06, emergency: 1.14 }
const CONDITION_SCORE: Record<Condition, number> = { easy: 0, typical: 0.5, tough: 1 }
const ACCESS_SCORE: Record<Access, number> = { indoor: 0, outdoor: 0.4, ladder: 1 }
const URGENCY_SCORE: Record<Urgency, number> = { standard: 0, priority: 0.5, emergency: 1 }

const CONDITION_LABEL: Record<Condition, string> = {
  easy: "light wear",
  typical: "typical condition",
  tough: "heavy damage / harder than usual",
}
const ACCESS_LABEL: Record<Access, string> = {
  indoor: "indoor access",
  outdoor: "outdoor access",
  ladder: "ladder / height work",
}
const URGENCY_LABEL: Record<Urgency, string> = {
  standard: "standard scheduling",
  priority: "priority (within 48 hours)",
  emergency: "same-day / ASAP",
}

/* -------------------------------------------------------------------------- */
/* Deterministic pricing engine                                                */
/* -------------------------------------------------------------------------- */

export type QuoteEngineInput = Omit<QuoteRequest, "contact" | "photo" | "honeypot" | "source" | "description"> & {
  description?: string
}

function roundQuarter(n: number): number {
  return Math.round(n * 4) / 4
}

export function computeQuote(input: QuoteEngineInput, reference?: string): QuoteResult {
  const row = pricing.services[input.service]
  const service = servicesBySlug[input.service]
  if (!row || !service) throw new Error(`Unknown service "${input.service}"`)

  const meta = pricing.meta
  const unit = row.unit
  const qty = clamp(input.quantity, unit.min, unit.max)

  // 1. On-site hours — scale from the baseline job, adjusted for condition & access.
  const rawHours =
    qty >= unit.default
      ? row.baseHours + (qty - unit.default) * row.hoursPerExtraUnit
      : row.baseHours * Math.max(0.6, qty / unit.default)
  const conditionHoursMult = input.condition === "tough" ? 1.12 : input.condition === "easy" ? 0.92 : 1
  const accessHoursMult = input.access === "ladder" ? 1.08 : input.access === "outdoor" ? 1.02 : 1
  const hours = Math.max(
    row.minHours || meta.minimumHours,
    roundQuarter(rawHours * conditionHoursMult * accessHoursMult),
  )

  // 2. Typical Oregon median for this exact scope.
  const sizeFactor = clamp(rawHours / row.baseHours, 0.7, 4.5)
  const materialsSuppliedCost = Math.round(row.materials * clamp(0.8 + 0.2 * sizeFactor, 0.8, 2.2))
  const materialsBenchmark = row.materials
  const medianRaw =
    row.median * sizeFactor * CONDITION_MULT[input.condition] * ACCESS_MULT[input.access] * URGENCY_MULT[input.urgency] -
    (input.materials === "customer-supplied" ? materialsBenchmark : 0)
  const median = Math.max(80, Math.round(medianRaw / 5) * 5)
  const scale = median / row.median
  const rangeLow = Math.max(50, Math.round((row.medianLow * scale) / 5) * 5)
  const rangeHigh = Math.round((row.medianHigh * scale) / 5) * 5

  // 3. Discount d ∈ [0.20, 0.30] — bigger / more complex jobs sit closer to 20%.
  const sizeScore = clamp(
    (Math.log10(median) - Math.log10(120)) / (Math.log10(1400) - Math.log10(120)),
    0,
    1,
  )
  const complexity =
    0.55 * sizeScore +
    0.25 * CONDITION_SCORE[input.condition] +
    0.12 * ACCESS_SCORE[input.access] +
    0.08 * URGENCY_SCORE[input.urgency]
  const discountRate = clamp(0.3 - 0.1 * complexity, 0.2, 0.3)

  // Heart & Hammer price = median × (1 − d), then held strictly inside the 20–30% band.
  const minPrice = Math.ceil(median * 0.7)
  const maxPrice = Math.floor(median * 0.8)
  const price = clamp(Math.round(median * (1 - discountRate)), minPrice, maxPrice)
  const savingsAmount = median - price
  const savingsPercent = Math.round((savingsAmount / median) * 100)

  // 4. Line items — labor absorbs the difference so they sum exactly to the quoted price.
  const tripFee = meta.tripFee
  const materialsLine =
    input.materials === "we-supply"
      ? Math.min(materialsSuppliedCost, Math.max(0, price - tripFee - 20))
      : 0
  const labor = Math.max(0, price - tripFee - materialsLine)

  const lineItems: QuoteLineItem[] = [
    {
      id: "labor",
      label: "Labor",
      detail: `${hours} ${pluralize(hours, "hr")} on site · ${qty.toLocaleString("en-US")} ${unit.short}`,
      amount: labor,
      tooltip:
        "On-site time for your project. We estimate hours from the scope you described — size, condition and access — then price them at our standard Portland rate.",
    },
    {
      id: "materials",
      label: input.materials === "we-supply" ? "Materials & supplies" : "Materials (customer-supplied)",
      detail:
        input.materials === "we-supply"
          ? "Standard materials, fasteners and sealants included"
          : "You supply the materials — we bring the know-how and standard consumables",
      amount: materialsLine,
      tooltip:
        input.materials === "we-supply"
          ? "Typical materials and supplies for this job (fasteners, sealant, compound, standard hardware). Premium or specialty items are quoted separately."
          : "Because you're supplying the main materials, only labor and a small allowance for consumables (caulk, fasteners, sandpaper) are in your price.",
    },
    {
      id: "trip",
      label: "Trip & minimum fee",
      detail: `${meta.region.split(" (")[0]} · covers drive, setup and a ${meta.minimumHours}-hour minimum`,
      amount: tripFee,
      tooltip:
        "Flat fee that covers driving to your home, setting up and our minimum visit commitment. It's included in the total below — not added on top.",
    },
  ]

  // 5. Plain-English rationale.
  const discountDescriptor =
    discountRate <= 0.225 ? "larger, more complex job" : discountRate >= 0.275 ? "small, straightforward job" : "typical project"
  const rationale: string[] = [
    `${hours} ${pluralize(hours, "hour")} of on-site time for ${qty.toLocaleString("en-US")} ${unit.label} (${CONDITION_LABEL[input.condition]}, ${ACCESS_LABEL[input.access]}).`,
    `Oregon median for the same scope: ${formatUsd(median)}${urgencyNote(input.urgency)}.`,
    input.materials === "we-supply"
      ? `Materials estimated at ${formatUsd(materialsLine)}; standard supplies are included.`
      : "You're supplying the materials, so the median benchmark and your price both come down accordingly.",
    `${savingsPercent}% below the Oregon median — this ${discountDescriptor} sits ${discountRate <= 0.225 ? "near the bottom" : discountRate >= 0.275 ? "near the top" : "in the middle"} of our 20–30% savings band.`,
  ]

  const durationMinutes = clamp(Math.ceil((hours * 60) / 30) * 30, 30, 300)

  return {
    reference: reference ?? makeReference(),
    createdAt: new Date().toISOString(),
    service: { slug: service.slug, name: service.name, category: service.category },
    inputs: {
      quantity: qty,
      unitLabel: unit.label,
      unitShort: unit.short,
      materials: input.materials,
      condition: input.condition,
      access: input.access,
      urgency: input.urgency,
      description: input.description ?? "",
    },
    hours,
    durationMinutes,
    lineItems,
    price: { amount: price },
    oregon: { median, low: rangeLow, high: rangeHigh, region: pricing.meta.region },
    savings: { amount: savingsAmount, percent: savingsPercent },
    discountRate,
    rationale,
    tooltips: {
      oregonMedian:
        "What a typical Portland-area company would charge for the same scope. Built from Oregon pricing benchmarks stored in our pricing table and scaled to your job's size, condition, access and timing.",
      heartAndHammer:
        "Your Heart & Hammer price: the Oregon median multiplied by (1 − discount). The discount is always between 20% and 30% — bigger, more complex jobs sit closer to 20%.",
      savings:
        "Your savings versus the typical Oregon median — in dollars and as a percentage. Every quote is held inside the 20–30% band.",
    },
    disclaimers: [...QUOTE_DISCLAIMERS],
    generatedBy: "deterministic-engine",
    scopeNote: row.scopeNote,
  }
}

function urgencyNote(urgency: Urgency): string {
  if (urgency === "standard") return ""
  if (urgency === "priority") return " (priority scheduling included)"
  return " (same-day / emergency scheduling included)"
}

/** Guarantee the 20–30% band. Exposed for tests and the adapter boundary. */
export function assertDiscountBand(quote: QuoteResult): boolean {
  const pct = (quote.oregon.median - quote.price.amount) / quote.oregon.median
  return pct >= 0.2 - 1e-9 && pct <= 0.3 + 1e-9
}

/* -------------------------------------------------------------------------- */
/* Freebuff adapter                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Freebuff (github.com/codebuffai/freebuff) ships `@codebuff/sdk` — an AI coding-
 * agent SDK, not a pricing API. Running a code-editing agent inside a pricing
 * request would be slow, non-deterministic and side-effect heavy, so pricing
 * stays on the deterministic engine above.
 *
 * Instead we wrap Freebuff behind a typed adapter: when FREEBUFF_API_KEY is
 * configured (with an OpenAI-compatible FREEBUFF_API_URL / FREEBUFF_MODEL) it
 * asks the model to write two short, customer-friendly rationale bullets for
 * the SAME numbers the engine computed. Any failure — missing key, timeout,
 * bad JSON, network error — silently falls back to the deterministic output.
 */
interface FreebuffConfig {
  apiKey?: string
  apiUrl?: string
  model?: string
}

function freebuffConfig(): FreebuffConfig {
  return {
    apiKey: process.env.FREEBUFF_API_KEY,
    apiUrl: process.env.FREEBUFF_API_URL,
    model: process.env.FREEBUFF_MODEL,
  }
}

export function freebuffEnabled(): boolean {
  const cfg = freebuffConfig()
  return Boolean(cfg.apiKey && cfg.apiUrl)
}

async function freebuffNarrative(quote: QuoteResult): Promise<string[] | null> {
  const cfg = freebuffConfig()
  if (!cfg.apiKey || !cfg.apiUrl) return null

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 6000)
  try {
    const system =
      "You are the estimate reviewer for Heart & Hammer, a Portland, Oregon handyman company. " +
      "Given a computed estimate, reply with ONLY a JSON array of exactly two short, warm, plain-English sentences " +
      "(under 140 characters each) explaining the scope and the savings. Never invent prices or numbers not given. " +
      "Never change the quoted price."
    const user = JSON.stringify({
      service: quote.service.name,
      scope: quote.inputs,
      hours: quote.hours,
      lineItems: quote.lineItems.map((l) => ({ label: l.label, amount: l.amount })),
      oregonMedian: quote.oregon.median,
      price: quote.price.amount,
      savings: quote.savings,
      description: quote.inputs.description,
    })
    const res = await fetch(cfg.apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.apiKey}`,
      },
      body: JSON.stringify({
        model: cfg.model || "default",
        temperature: 0.2,
        max_tokens: 180,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
      signal: controller.signal,
    })
    if (!res.ok) return null
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] }
    const content = data.choices?.[0]?.message?.content
    if (!content) return null
    const start = content.indexOf("[")
    const end = content.lastIndexOf("]")
    if (start === -1 || end === -1) return null
    const parsed: unknown = JSON.parse(content.slice(start, end + 1))
    if (!Array.isArray(parsed)) return null
    const lines = parsed.filter((x): x is string => typeof x === "string" && x.length > 8 && x.length < 220).slice(0, 2)
    return lines.length === 2 ? lines : null
  } catch {
    return null
  } finally {
    clearTimeout(timeout)
  }
}

/** Generate the quote (deterministic) and optionally enrich its rationale via the Freebuff adapter. */
export async function generateQuote(input: QuoteEngineInput, reference?: string): Promise<QuoteResult> {
  const quote = computeQuote(input, reference)
  const extra = await freebuffNarrative(quote)
  if (!extra) return quote
  return {
    ...quote,
    rationale: [...extra, ...quote.rationale.slice(0, 2)],
    generatedBy: "freebuff-adapter",
  }
}
