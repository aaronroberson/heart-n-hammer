import "server-only"

import { promises as fs } from "node:fs"
import os from "node:os"
import path from "node:path"
import type { QuoteResult } from "@/lib/quote"

/**
 * Minimal JSON datastore. Every lead (quote, booking, contact) is written to
 * `.data/leads/<reference>.json` plus an append-only `.data/leads.jsonl`.
 * Swap for Supabase/Postgres by implementing the same three functions (see README).
 */

export interface ContactInfo {
  email: string
  name?: string
  phone?: string
}

export interface BookingInfo {
  id: string
  date: string // YYYY-MM-DD (Pacific)
  start: string // HH:MM (Pacific)
  end: string
  startLabel: string
  endLabel: string
  notes?: string
  createdAt: string
}

export interface LeadRecord {
  reference: string
  kind: "quote" | "booking" | "contact"
  createdAt: string
  contact: ContactInfo
  quote?: QuoteResult
  description?: string
  photoFile?: string | null
  booking?: BookingInfo
  delivery?: { customer: boolean; owner: boolean }
  contactMessage?: { serviceType: string; message: string; preferredContact: string }
  source?: string
}

const memory = new Map<string, LeadRecord>()

function dataDir(): string {
  return process.env.DATA_DIR || path.join(process.cwd(), ".data")
}

async function ensureDir(dir: string): Promise<boolean> {
  try {
    await fs.mkdir(dir, { recursive: true })
    return true
  } catch {
    return false
  }
}

async function writeJson(file: string, data: unknown): Promise<boolean> {
  const dir = path.dirname(file)
  if (!(await ensureDir(dir))) return false
  try {
    await fs.writeFile(file, JSON.stringify(data, null, 2), "utf8")
    return true
  } catch {
    return false
  }
}

export async function saveLead(record: LeadRecord): Promise<{ persisted: boolean; dir: string }> {
  memory.set(record.reference, record)
  const attempts = [dataDir(), path.join(os.tmpdir(), "heart-n-hammer-data")]
  for (const dir of attempts) {
    const ok = await writeJson(path.join(dir, "leads", `${record.reference}.json`), record)
    if (ok) {
      try {
        await fs.appendFile(path.join(dir, "leads.jsonl"), JSON.stringify(record) + "\n", "utf8")
      } catch {
        /* append-only log is best effort; per-lead file is the source of truth */
      }
      return { persisted: true, dir }
    }
  }
  console.warn("[store] Could not persist lead to disk; kept in memory only:", record.reference)
  return { persisted: false, dir: "" }
}

export async function getLead(reference: string): Promise<LeadRecord | null> {
  const cached = memory.get(reference)
  if (cached) return cached
  const attempts = [dataDir(), path.join(os.tmpdir(), "heart-n-hammer-data")]
  for (const dir of attempts) {
    try {
      const raw = await fs.readFile(path.join(dir, "leads", `${reference}.json`), "utf8")
      const parsed = JSON.parse(raw) as LeadRecord
      memory.set(reference, parsed)
      return parsed
    } catch {
      /* try next location */
    }
  }
  return null
}

/** Persist an optional uploaded photo (data URL) next to the leads. Returns the file path or null. */
export async function savePhoto(reference: string, dataUrl: string): Promise<string | null> {
  const match = /^data:image\/(jpeg|png|webp);base64,(.+)$/.exec(dataUrl)
  if (!match) return null
  const ext = match[1] === "jpeg" ? "jpg" : match[1]!
  const buffer = Buffer.from(match[2]!, "base64")
  if (buffer.length > 2_500_000) return null
  const attempts = [dataDir(), path.join(os.tmpdir(), "heart-n-hammer-data")]
  for (const dir of attempts) {
    const target = path.join(dir, "uploads", `${reference}.${ext}`)
    try {
      await fs.mkdir(path.dirname(target), { recursive: true })
      await fs.writeFile(target, buffer)
      return target
    } catch {
      /* try next */
    }
  }
  return null
}

const memoryBookings: StoredBookingFile[] = []

export interface StoredBookingFile extends BookingInfo {
  reference: string
  email: string
}

/** All confirmed bookings (used to prevent double-booking a slot). */
export async function listBookings(): Promise<StoredBookingFile[]> {
  const out = new Map<string, StoredBookingFile>()
  const dirs = [dataDir(), path.join(os.tmpdir(), "heart-n-hammer-data")]
  for (const dir of dirs) {
    try {
      const dirPath = path.join(dir, "bookings")
      const names = await fs.readdir(dirPath)
      for (const name of names) {
        if (!name.endsWith(".json")) continue
        try {
          const raw = await fs.readFile(path.join(dirPath, name), "utf8")
          const parsed = JSON.parse(raw) as StoredBookingFile
          if (parsed?.id) out.set(parsed.id, parsed)
        } catch {
          /* ignore corrupt file */
        }
      }
    } catch {
      /* directory missing */
    }
  }
  for (const b of memoryBookings) out.set(b.id, b)
  return [...out.values()]
}

/** Append a booking record as its own file so a slot can only be booked once. */
export async function saveBookingFile(booking: StoredBookingFile): Promise<boolean> {
  memoryBookings.push(booking)
  const attempts = [dataDir(), path.join(os.tmpdir(), "heart-n-hammer-data")]
  for (const dir of attempts) {
    if (await writeJson(path.join(dir, "bookings", `${booking.id}.json`), booking)) return true
  }
  return false
}

/** Write a copy of an email that could not be delivered (fallback audit trail). */
export async function logOutbox(email: Record<string, unknown>): Promise<boolean> {
  const name = `${Date.now()}-${String(email.to ?? "unknown").replace(/[^a-z0-9]/gi, "_")}.json`
  const attempts = [dataDir(), path.join(os.tmpdir(), "heart-n-hammer-data")]
  for (const dir of attempts) {
    if (await writeJson(path.join(dir, "outbox", name), email)) return true
  }
  return false
}
