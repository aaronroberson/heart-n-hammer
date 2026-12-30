export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ")
}

export function formatUsd(amount: number, opts: { cents?: boolean } = {}): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: opts.cents ? 2 : 0,
    maximumFractionDigits: opts.cents ? 2 : 0,
  }).format(amount)
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step
}

export function pluralize(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : plural ?? `${singular}s`
}

export function titleCase(value: string): string {
  return value.replace(/(^|[\s-])(\w)/g, (_, p1: string, p2: string) => `${p1}${p2.toUpperCase()}`)
}

/** "Drywall patching & painting + TV mounting" for multi-service quotes, or the single name. */
export function quoteServiceLabel(quote: {
  service: { name: string }
  items?: { service: { name: string } }[]
}): string {
  const items = quote.items && quote.items.length > 0 ? quote.items : [quote]
  return items.map((item) => item.service.name).join(" + ")
}

/** Slug list for analytics ("drywall-patching-and-painting+tv-mounting"). */
export function quoteServiceSlugs(quote: {
  service: { slug: string }
  items?: { service: { slug: string } }[]
}): string {
  const items = quote.items && quote.items.length > 0 ? quote.items : [quote]
  return items.map((item) => item.service.slug).join("+")
}

/** Deterministic-friendly unique id (safe for references visible to customers). */
export function makeReference(prefix = "HH"): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  let out = ""
  const bytes = new Uint8Array(6)
  if (typeof globalThis.crypto?.getRandomValues === "function") {
    globalThis.crypto.getRandomValues(bytes)
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256)
  }
  for (const b of bytes) out += alphabet[b % alphabet.length]
  return `${prefix}-${out}`
}
