import { bookingConfig } from "@/config/site"
import {
  addDaysKey,
  dateKey,
  daysInMonth,
  isValidDateKey,
  minutesToTime,
  monthKey,
  pacificNow,
  parseDateKey,
  timeLabel,
  timeToMinutes,
  weekdayOfDateKey,
} from "@/lib/time"

/** Client-safe booking shape (matches BookingInfo in lib/store.ts). */
export interface BookingRecord {
  id: string
  date: string
  start: string
  end: string
  startLabel: string
  endLabel: string
  notes?: string
  createdAt: string
}

export interface SlotInfo {
  start: string // HH:MM Pacific
  end: string // HH:MM Pacific
  label: string // 10:00 AM
  endLabel: string
  available: boolean
  reason?: "past" | "blocked" | "taken"
}

export interface DayAvailability {
  date: string
  open: boolean
  reason?: "closed" | "past" | "blocked" | "too-far" | "full"
  jobMinutes: number
  slots: SlotInfo[]
  availableCount: number
}

/** Dates blocked via config + env (BLOCKED_DATES="2026-01-01,2026-02-14"). */
export function getBlockedDates(): Set<string> {
  const envDates = (process.env.BLOCKED_DATES || "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => isValidDateKey(s))
  return new Set<string>([...bookingConfig.blockedDates, ...envDates])
}

const HORIZON_DAYS = 120
const MAX_JOB_MINUTES = bookingConfig.maxJobMinutes

export function normalizeJobMinutes(minutes: number | undefined | null): number {
  const n = Number.isFinite(minutes) ? Number(minutes) : bookingConfig.defaultJobMinutes
  const rounded = Math.ceil(n / bookingConfig.slotStepMinutes) * bookingConfig.slotStepMinutes
  return Math.min(MAX_JOB_MINUTES, Math.max(bookingConfig.minJobMinutes, rounded))
}

function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && bStart < aEnd
}

export function getDayAvailability(date: string, jobMinutesInput: number, now: Date = new Date()): DayAvailability {
  const jobMinutes = normalizeJobMinutes(jobMinutesInput)
  const empty = (reason: DayAvailability["reason"]): DayAvailability => ({
    date,
    open: false,
    reason,
    jobMinutes,
    slots: [],
    availableCount: 0,
  })

  if (!isValidDateKey(date)) return empty("closed")

  const pac = pacificNow(now)
  const todayKey = pac.dateKey
  const horizonKey = addDaysKey(todayKey, HORIZON_DAYS)

  if (date < todayKey) return empty("past")
  if (date > horizonKey) return empty("too-far")

  if (getBlockedDates().has(date)) return empty("blocked")

  const weekday = weekdayOfDateKey(date)
  if (!(bookingConfig.workingDays as readonly number[]).includes(weekday)) return empty("closed")

  const { openMinutes, closeMinutes, slotStepMinutes, minNoticeMinutes } = bookingConfig
  const lastStart = closeMinutes - jobMinutes
  const slots: SlotInfo[] = []

  for (let start = openMinutes; start <= lastStart; start += slotStepMinutes) {
    const end = start + jobMinutes
    let available = true
    let reason: SlotInfo["reason"]

    if (date === todayKey && start < pac.minutes + minNoticeMinutes) {
      available = false
      reason = "past"
    }
    if (available) {
      for (const range of bookingConfig.blockedRanges) {
        if (range.date === date && overlaps(start, end, timeToMinutes(range.start), timeToMinutes(range.end))) {
          available = false
          reason = "blocked"
        }
      }
    }

    slots.push({
      start: minutesToTime(start),
      end: minutesToTime(end),
      label: timeLabel(start),
      endLabel: timeLabel(end),
      available,
      reason,
    })
  }

  const availableCount = slots.filter((s) => s.available).length
  return {
    date,
    open: availableCount > 0,
    reason: availableCount > 0 ? undefined : "full",
    jobMinutes,
    slots,
    availableCount,
  }
}

export type SlotValidation =
  | { ok: true; date: string; start: string; end: string; startLabel: string; endLabel: string; jobMinutes: number }
  | { ok: false; error: string }

export function validateSlot(date: string, start: string, jobMinutesInput: number, now: Date = new Date()): SlotValidation {
  if (!isValidDateKey(date)) return { ok: false, error: "Choose a valid date." }
  if (!/^\d{2}:\d{2}$/.test(start)) return { ok: false, error: "Choose a time slot." }
  const day = getDayAvailability(date, jobMinutesInput, now)
  const slot = day.slots.find((s) => s.start === start)
  if (!slot) return { ok: false, error: "That start time isn't offered on this date." }
  if (!slot.available) {
    const message =
      slot.reason === "past"
        ? "That time has already passed. Pick a later slot."
        : "That time is no longer available. Please pick another slot."
    return { ok: false, error: message }
  }
  return { ok: true, date, start: slot.start, end: slot.end, startLabel: slot.label, endLabel: slot.endLabel, jobMinutes: day.jobMinutes }
}

export interface MonthAvailabilitySlot {
  start: string
  label: string
  endLabel: string
}

export interface MonthAvailabilityDay {
  available: boolean
  availableCount: number
  totalSlots: number
  reason?: DayAvailability["reason"]
  /** Bookable start times only (unavailable slots are omitted to keep the payload small). */
  slots: MonthAvailabilitySlot[]
}

export function getMonthAvailability(month: string, jobMinutes: number, now: Date = new Date()): Record<string, MonthAvailabilityDay> {
  const match = /^(\d{4})-(\d{2})$/.exec(month)
  if (!match) return {}
  const y = Number(match[1])
  const m = Number(match[2])
  if (m < 1 || m > 12) return {}
  const count = daysInMonth(y, m)
  const out: Record<string, MonthAvailabilityDay> = {}
  for (let d = 1; d <= count; d++) {
    const key = dateKey(y, m, d)
    const day = getDayAvailability(key, jobMinutes, now)
    out[key] = {
      available: day.open,
      availableCount: day.availableCount,
      totalSlots: day.slots.length,
      reason: day.reason,
      slots: day.slots.filter((s) => s.available).map((s) => ({ start: s.start, label: s.label, endLabel: s.endLabel })),
    }
  }
  return out
}

export function currentMonthKey(now: Date = new Date()): string {
  const { y, m } = parseDateKey(pacificNow(now).dateKey)
  return monthKey(y, m)
}
