import "server-only"

import pricingJson from "@/data/pricing.json"
import { servicesBySlug } from "@/data/services"
import {
  clamp,
  formatUsd,
  makeReference,
  pluralize,
} from "@/lib/utils"
import type { Access, Condition, Materials, QuoteItemRequest, Urgency } from "@/lib/schemas"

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
  meta: {
    region: string
    currency: string
    updated: string
    note: string
    laborRate: number
    tripFee: number
    tripFeeWaived?: boolean
    minimumHours: number
  }
  services: Record<string, PricingRow>
}

export interface QuoteTripFee {
  /** Standard configured trip fee before any waiver (USD). */
  standard: number
  /** Trip fee actually charged on the visit. */
  charged: number
  /** True when the configured trip fee was waived for this quote. */
  waived: boolean
  /** Amount subtracted from the total by the waiver. */
  waivedAmount: number
}

export interface QuoteLineItem {
  id: "labor" | "materials" | "trip"
  label: string
  detail: string
  amount: number
  tooltip: string
}

export interface QuoteItem {
  service: { slug: string; name: string; category: string }
  inputs: { quantity: number; unitLabel: string; unitShort: string }
  hours: number
  price: number
  oregon: { median: number; low: number; high: number }
  savings: { amount: number; percent: number }
  discountRate: number
  scopeNote: string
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
  /** Every service priced in this estimate. The first entry mirrors `service` / `inputs`. */
  items: QuoteItem[]
  hours: number
  durationMinutes: number
  /** Trip-fee breakdown. Optional so older stored leads still type-check; treat missing as standard. */
  tripFee?: QuoteTripFee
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

export type QuoteEngineInput = {
  items: QuoteItemRequest[]
  materials: Materials
  condition: Condition
  access: Access
  urgency: Urgency
  description?: string
}

function roundQuarter(n: number): number {
  return Math.round(n * 4) / 4
}

interface ServiceCore {
  service: { slug: string; name: string; category: string }
  inputs: { quantity: number; unitLabel: string; unitShort: string }
  hours: number
  median: number
  rangeLow: number
  rangeHigh: number
  price: number
  discountRate: number
  savingsAmount: number
  savingsPercent: number
  materialsSuppliedCost: number
  scopeNote: string
}

function computeServiceCore(
  item: QuoteItemRequest,
  shared: Pick<QuoteEngineInput, "materials" | "condition" | "access" | "urgency">,
  meta: { region: string; tripFee: number; minimumHours: number },
): ServiceCore {
  const row = pricing.services[item.service]
  const service = servicesBySlug[item.service]
  if (!row || !service) throw new Error(`Unknown service "${item.service}"`)

  const unit = row.unit
  const qty = clamp(item.quantity, unit.min, unit.max)

  // 1. On-site hours — scale from the baseline job, adjusted for condition & access.
  const rawHours =
    qty >= unit.default
      ? row.baseHours + (qty - unit.default) * row.hoursPerExtraUnit
      : row.baseHours * Math.max(0.6, qty / unit.default)
  const conditionHoursMult = shared.condition === "tough" ? 1.12 : shared.condition === "easy" ? 0.92 : 1
  const accessHoursMult = shared.access === "ladder" ? 1.08 : shared.access === "outdoor" ? 1.02 : 1
  const hours = Math.max(
    row.minHours || meta.minimumHours,
    roundQuarter(rawHours * conditionHoursMult * accessHoursMult),
  )

  // 2. Typical Oregon median for this exact scope.
  const sizeFactor = clamp(rawHours / row.baseHours, 0.7, 4.5)
  const materialsSuppliedCost = Math.round(row.materials * clamp(0.8 + 0.2 * sizeFactor, 0.8, 2.2))
  const materialsBenchmark = row.materials
  const medianRaw =
    row.median * sizeFactor * CONDITION_MULT[shared.condition] * ACCESS_MULT[shared.access] * URGENCY_MULT[shared.urgency] -
    (shared.materials === "customer-supplied" ? materialsBenchmark : 0)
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
    0.25 * CONDITION_SCORE[shared.condition] +
    0.12 * ACCESS_SCORE[shared.access] +
    0.08 * URGENCY_SCORE[shared.urgency]
  const discountRate = clamp(0.3 - 0.1 * complexity, 0.2, 0.3)

  // Heart & Hammer price = median × (1 − d), then held strictly inside the 20–30% band.
  const minPrice = Math.ceil(median * 0.7)
  const maxPrice = Math.floor(median * 0.8)
  const price = clamp(Math.round(median * (1 - discountRate)), minPrice, maxPrice)
  const savingsAmount = median - price
  const savingsPercent = Math.round((savingsAmount / median) * 100)

  return {
    service: { slug: service.slug, name: service.name, category: service.category },
    inputs: { quantity: qty, unitLabel: unit.label, unitShort: unit.short },
    hours,
    median,
    rangeLow,
    rangeHigh,
    price,
    discountRate,
    savingsAmount,
    savingsPercent,
    materialsSuppliedCost,
    scopeNote: row.scopeNote,
  }
}

function discountDescriptor(rate: number): string {
  return rate <= 0.225 ? "larger, more complex job" : rate >= 0.275 ? "small, straightforward job" : "typical project"
}

function ratePosition(rate: number): string {
  return rate <= 0.225 ? "near the bottom" : rate >= 0.275 ? "near the top" : "in the middle"
}

/** Split a waiver across services proportionally so item prices sum exactly to the total. */
function allocateWaiver(basePrices: number[], targetTotal: number): number[] {
  const totalBase = basePrices.reduce((sum, p) => sum + p, 0)
  if (totalBase <= 0 || targetTotal >= totalBase) return basePrices
  const target = Math.max(0, targetTotal)
  const exact = basePrices.map((p) => (p / totalBase) * target)
  const floors = exact.map((v) => Math.floor(v))
  let remainder = target - floors.reduce((sum, v) => sum + v, 0)
  const order = exact
    .map((v, i) => ({ i, frac: v - Math.floor(v) }))
    .sort((a, b) => b.frac - a.frac)
  for (let k = 0; k < order.length && remainder > 0; k++, remainder--) {
    const idx = order[k]!.i
    floors[idx] = floors[idx]! + 1
  }
  return floors
}

function buildRationale(core: ServiceCore, input: QuoteEngineInput, materialsLine: number): string[] {
  return [
    `${core.hours} ${pluralize(core.hours, "hour")} of on-site time for ${core.inputs.quantity.toLocaleString("en-US")} ${core.inputs.unitLabel} (${CONDITION_LABEL[input.condition]}, ${ACCESS_LABEL[input.access]}).`,
    `Oregon median for the same scope: ${formatUsd(core.median)}${urgencyNote(input.urgency)}.`,
    input.materials === "we-supply"
      ? `Materials estimated at ${formatUsd(materialsLine)}; standard supplies are included.`
      : "You're supplying the materials, so the median benchmark and your price both come down accordingly.",
    `${core.savingsPercent}% below the Oregon median — this ${discountDescriptor(core.discountRate)} sits ${ratePosition(core.discountRate)} of our 20–30% savings band.`,
  ]
}

export function computeQuote(input: QuoteEngineInput, reference?: string): QuoteResult {
  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new Error("At least one service is required")
  }

  const meta = pricing.meta
  const cores = input.items.map((item) => computeServiceCore(item, input, meta))
  const primary = cores[0]!
  const multi = cores.length > 1

  const hours = roundQuarter(cores.reduce((sum, core) => sum + core.hours, 0))
  const totalMedian = cores.reduce((sum, core) => sum + core.median, 0)
  const rangeLow = cores.reduce((sum, core) => sum + core.rangeLow, 0)
  const rangeHigh = cores.reduce((sum, core) => sum + core.rangeHigh, 0)

  // 4. Trip fee — one per visit. When meta.tripFeeWaived is enabled, the configured
  // fee is removed from the total (the pre-waiver service subtotal stays in the
  // 20–30% band). Each service's share of the waiver is allocated proportionally
  // so item prices and line items still sum exactly to the quoted total.
  const standardTripFee = Math.max(0, meta.tripFee)
  const baseTotal = cores.reduce((sum, core) => sum + core.price, 0)
  const waivedAmount = meta.tripFeeWaived ? Math.min(standardTripFee, baseTotal) : 0
  const tripWaived = waivedAmount > 0
  const chargedTripFee = standardTripFee - waivedAmount
  const price = baseTotal - waivedAmount

  const savingsAmount = totalMedian - price
  const savingsPercent = totalMedian > 0 ? Math.round((savingsAmount / totalMedian) * 100) : 0
  const discountRate = totalMedian > 0 ? savingsAmount / totalMedian : 0
  // Pre-waiver savings — these are the numbers guaranteed to sit inside the 20–30% band.
  const baseSavingsAmount = totalMedian - baseTotal
  const baseSavingsPercent = totalMedian > 0 ? Math.round((baseSavingsAmount / totalMedian) * 100) : 0
  const baseDiscountRate = totalMedian > 0 ? baseSavingsAmount / totalMedian : 0

  // 5. Line items — labor absorbs the difference so they sum exactly to the quoted total.
  // A waived trip fee is removed from the total and shown as $0 on the trip line.
  const tripFee = chargedTripFee
  const regionShort = meta.region.split(" (")[0]
  const rawMaterials =
    input.materials === "we-supply" ? cores.reduce((sum, core) => sum + core.materialsSuppliedCost, 0) : 0
  const materialsLine = Math.min(rawMaterials, Math.max(0, price - tripFee - 20))
  const labor = Math.max(0, price - tripFee - materialsLine)

  const lineItems: QuoteLineItem[] = [
    {
      id: "labor",
      label: "Labor",
      detail: multi
        ? `${hours} ${pluralize(hours, "hr")} on site · ${cores.length} services in one visit`
        : `${hours} ${pluralize(hours, "hr")} on site · ${primary.inputs.quantity.toLocaleString("en-US")} ${primary.inputs.unitShort}`,
      amount: labor,
      tooltip:
        "On-site time for your project. We estimate hours from the scope you described — size, condition and access — then price them at our standard Portland rate.",
    },
    {
      id: "materials",
      label: input.materials === "we-supply" ? "Materials & supplies" : "Materials (customer-supplied)",
      detail:
        input.materials === "we-supply"
          ? multi
            ? "Standard materials, fasteners and sealants for every service included"
            : "Standard materials, fasteners and sealants included"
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
      detail: tripWaived
        ? `${regionShort} · ${multi ? "one visit, " : ""}trip fee waived this visit (normally ${formatUsd(standardTripFee)}) — drive, setup and a ${meta.minimumHours}-hour minimum included`
        : multi
          ? `${regionShort} · one visit, one trip fee — covers drive, setup and a ${meta.minimumHours}-hour minimum`
          : `${regionShort} · covers drive, setup and a ${meta.minimumHours}-hour minimum`,
      amount: tripFee,
      tooltip: tripWaived
        ? "Trip fees are waived for this visit. The flat fee that normally covers driving to your home, setup and our minimum visit commitment has been removed from your total."
        : multi
          ? "A single flat fee for the whole visit — driving to your home, setting up and our minimum visit commitment. It's included in the total below, not added on top."
          : "Flat fee that covers driving to your home, setting up and our minimum visit commitment. It's included in the total below — not added on top.",
    },
  ]

  // 6. Plain-English rationale.
  const waiverLine = tripWaived
    ? `Trip fee of ${formatUsd(waivedAmount)} waived for this visit — you save ${formatUsd(savingsAmount)} (${savingsPercent}%) off the Oregon median overall.`
    : null
  const rationale: string[] = multi
    ? [
        ...cores.map(
          (core) =>
            `${core.service.name}: ${core.hours} ${pluralize(core.hours, "hour")} on site for ${core.inputs.quantity.toLocaleString("en-US")} ${core.inputs.unitLabel} (${CONDITION_LABEL[input.condition]}, ${ACCESS_LABEL[input.access]}), Oregon median ${formatUsd(core.median)}.`,
        ),
        tripWaived
          ? `${cores.length} services bundled into one visit with the trip fee waived — combined Oregon median ${formatUsd(totalMedian)}${urgencyNote(input.urgency)}.`
          : `${cores.length} services bundled into one visit with a single trip fee — combined Oregon median ${formatUsd(totalMedian)}${urgencyNote(input.urgency)}.`,
        input.materials === "we-supply"
          ? `Materials estimated at ${formatUsd(materialsLine)} across the visit; standard supplies are included.`
          : "You're supplying the materials, so the median benchmarks and your price come down accordingly.",
        `${baseSavingsPercent}% below the combined Oregon median — this ${discountDescriptor(baseDiscountRate)} sits ${ratePosition(baseDiscountRate)} of our 20–30% savings band.`,
        ...(waiverLine ? [waiverLine] : []),
      ]
    : [...buildRationale(primary, input, materialsLine), ...(waiverLine ? [waiverLine] : [])]

  const durationMinutes = clamp(Math.ceil((hours * 60) / 30) * 30, 30, 300)

  const effectivePrices = allocateWaiver(
    cores.map((core) => core.price),
    price,
  )
  const items: QuoteItem[] = cores.map((core, i) => {
    const itemPrice = effectivePrices[i] ?? core.price
    const itemSavings = core.median - itemPrice
    return {
      service: core.service,
      inputs: core.inputs,
      hours: core.hours,
      price: itemPrice,
      oregon: { median: core.median, low: core.rangeLow, high: core.rangeHigh },
      savings: {
        amount: itemSavings,
        percent: core.median > 0 ? Math.round((itemSavings / core.median) * 100) : core.savingsPercent,
      },
      discountRate: tripWaived && core.median > 0 ? itemSavings / core.median : core.discountRate,
      scopeNote: core.scopeNote,
    }
  })

  return {
    reference: reference ?? makeReference(),
    createdAt: new Date().toISOString(),
    service: primary.service,
    inputs: {
      quantity: primary.inputs.quantity,
      unitLabel: primary.inputs.unitLabel,
      unitShort: primary.inputs.unitShort,
      materials: input.materials,
      condition: input.condition,
      access: input.access,
      urgency: input.urgency,
      description: input.description ?? "",
    },
    items,
    hours,
    durationMinutes,
    tripFee: {
      standard: standardTripFee,
      charged: chargedTripFee,
      waived: tripWaived,
      waivedAmount,
    },
    lineItems,
    price: { amount: price },
    oregon: { median: totalMedian, low: rangeLow, high: rangeHigh, region: meta.region },
    savings: { amount: savingsAmount, percent: savingsPercent },
    discountRate,
    rationale,
    tooltips: {
      oregonMedian:
        "What a typical Portland-area company would charge for the same scope. Built from Oregon pricing benchmarks stored in our pricing table and scaled to your job's size, condition, access and timing.",
      heartAndHammer: tripWaived
        ? "Your Heart & Hammer price starts from the Oregon median multiplied by (1 − discount), with the discount held between 20% and 30%. For this visit the trip fee has been waived, so your total is even lower."
        : "Your Heart & Hammer price: the Oregon median multiplied by (1 − discount). The discount is always between 20% and 30% — bigger, more complex jobs sit closer to 20%.",
      savings: tripWaived
        ? "Your savings versus the typical Oregon median — your standard 20–30% discount plus the waived trip fee."
        : "Your savings versus the typical Oregon median — in dollars and as a percentage. Every quote is held inside the 20–30% band.",
    },
    disclaimers: [...QUOTE_DISCLAIMERS],
    generatedBy: "deterministic-engine",
    scopeNote: cores.map((core) => core.scopeNote).join(" "),
  }
}

function urgencyNote(urgency: Urgency): string {
  if (urgency === "standard") return ""
  if (urgency === "priority") return " (priority scheduling included)"
  return " (same-day / emergency scheduling included)"
}

/**
 * Guarantee the 20–30% band. Exposed for tests and the adapter boundary.
 * When a trip fee is waived, the band is checked on the pre-waiver subtotal
 * (`price + waivedAmount`); the waiver itself is an extra, clearly itemized saving.
 */
export function assertDiscountBand(quote: QuoteResult): boolean {
  const waived = quote.tripFee?.waived ? quote.tripFee.waivedAmount : 0
  const standardPrice = quote.price.amount + waived
  const pct = (quote.oregon.median - standardPrice) / quote.oregon.median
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
      tripFee: quote.tripFee,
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
