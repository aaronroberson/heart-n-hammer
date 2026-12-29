/**
 * Pacific-time helpers — no dependencies, safe on both server and client.
 */

export const PACIFIC_TZ = "America/Los_Angeles"

export interface DateParts {
  y: number
  m: number // 1-12
  d: number
}

export function dateKey(y: number, m: number, d: number): string {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`
}

export function parseDateKey(key: string): DateParts {
  const [y, m, d] = key.split("-").map(Number)
  return { y: y!, m: m!, d: d! }
}

export function isValidDateKey(key: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false
  const { y, m, d } = parseDateKey(key)
  const t = new Date(Date.UTC(y, m - 1, d))
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d
}

export function weekdayOfDateKey(key: string): number {
  const { y, m, d } = parseDateKey(key)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay()
}

export function addDaysKey(key: string, days: number): string {
  const { y, m, d } = parseDateKey(key)
  const t = new Date(Date.UTC(y, m - 1, d + days))
  return dateKey(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate())
}

export function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate()
}

export function monthKey(y: number, m: number): string {
  return `${y}-${String(m).padStart(2, "0")}`
}

export function shiftMonth(y: number, m: number, delta: number): { y: number; m: number } {
  const idx = y * 12 + (m - 1) + delta
  return { y: Math.floor(idx / 12), m: (idx % 12) + 1 }
}

interface PacificNow {
  dateKey: string
  minutes: number // minutes since midnight in Pacific time
}

const partsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: PACIFIC_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})

export function pacificNow(now: Date = new Date()): PacificNow {
  const parts = partsFormatter.formatToParts(now)
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0)
  return {
    dateKey: dateKey(get("year"), get("month"), get("day")),
    minutes: get("hour") * 60 + get("minute"),
  }
}

export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number)
  return (h ?? 0) * 60 + (m ?? 0)
}

export function timeLabel(minutes: number): string {
  const h24 = Math.floor(minutes / 60)
  const m = minutes % 60
  const suffix = h24 >= 12 ? "PM" : "AM"
  const h = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h}:${String(m).padStart(2, "0")} ${suffix}`
}

export function formatDateLong(key: string): string {
  const { y, m, d } = parseDateKey(key)
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)))
}

export function formatDateShort(key: string): string {
  const { y, m, d } = parseDateKey(key)
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)))
}

function zoneOffsetMs(instant: Date): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone: PACIFIC_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  })
  const parts = dtf.formatToParts(instant)
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0)
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"))
  return asUtc - instant.getTime()
}

/** Convert a Pacific wall-clock date + minutes into a real UTC instant. */
export function pacificWallTimeToUtc(key: string, minutes: number): Date {
  const { y, m, d } = parseDateKey(key)
  const guess = Date.UTC(y, m - 1, d, Math.floor(minutes / 60), minutes % 60)
  const offset1 = zoneOffsetMs(new Date(guess))
  let utc = guess - offset1
  const offset2 = zoneOffsetMs(new Date(utc))
  if (offset2 !== offset1) utc = guess - offset2
  return new Date(utc)
}

/** UTC stamp in iCalendar basic format, e.g. 20260106T180000Z. */
export function icsUtcStamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z")
}
