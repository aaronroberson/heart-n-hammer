import { NextResponse } from "next/server"
import { bookingRequestSchema, fieldErrors } from "@/lib/schemas"
import { getClientIp, rateLimit, tooManyRequests } from "@/lib/rate-limit"
import { getLead, listBookings, saveBookingFile, saveLead, type BookingInfo } from "@/lib/store"
import { validateSlot } from "@/lib/booking"
import { buildBookingIcs } from "@/lib/ics"
import { sendBookingEmails } from "@/lib/email"
import { makeReference, quoteServiceLabel } from "@/lib/utils"
import { timeToMinutes } from "@/lib/time"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(req: Request) {
  const ip = getClientIp(req)
  const limit = rateLimit(`book:${ip}`, 12, 10 * 60_000)
  if (!limit.ok) return tooManyRequests(limit.retryAfterSeconds)

  let raw: unknown
  try {
    raw = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 })
  }
  if (raw && typeof raw === "object" && typeof (raw as { honeypot?: unknown }).honeypot === "string" && (raw as { honeypot: string }).honeypot.length > 0) {
    return NextResponse.json({ ok: false, error: "Submission rejected" }, { status: 422 })
  }

  const parsed = bookingRequestSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Please check your booking details.", errors: fieldErrors(parsed.error) }, { status: 422 })
  }
  const data = parsed.data

  const lead = await getLead(data.reference)
  if (!lead?.quote) {
    return NextResponse.json({ ok: false, error: "We couldn't find that estimate. Please request a new one." }, { status: 404 })
  }
  if (lead.booking) {
    return NextResponse.json(
      { ok: false, error: "This estimate is already booked. Call us to change the time.", booking: lead.booking },
      { status: 409 },
    )
  }

  const slot = validateSlot(data.date, data.start, lead.quote.durationMinutes)
  if (!slot.ok) {
    return NextResponse.json({ ok: false, error: slot.error }, { status: 400 })
  }

  // Prevent double-booking an existing confirmed appointment.
  const existing = await listBookings()
  const startMin = timeToMinutes(slot.start)
  const endMin = startMin + slot.jobMinutes
  const conflict = existing.some(
    (b) => b.date === slot.date && startMin < timeToMinutes(b.end) && timeToMinutes(b.start) < endMin,
  )
  if (conflict) {
    return NextResponse.json(
      { ok: false, error: "That slot was just booked by someone else. Please choose another time." },
      { status: 409 },
    )
  }

  const booking: BookingInfo = {
    id: makeReference("BK"),
    date: slot.date,
    start: slot.start,
    end: slot.end,
    startLabel: slot.startLabel,
    endLabel: slot.endLabel,
    notes: data.notes || undefined,
    createdAt: new Date().toISOString(),
  }

  const contact = lead.contact
  const ics = buildBookingIcs({
    id: booking.id,
    date: booking.date,
    start: booking.start,
    end: booking.end,
    serviceName: quoteServiceLabel(lead.quote),
    price: lead.quote.price.amount,
    customerEmail: contact.email,
    notes: booking.notes,
    reference: lead.reference,
  })
  const icsBase64 = Buffer.from(ics, "utf8").toString("base64")

  let delivery = { customer: false, owner: false }
  try {
    delivery = await sendBookingEmails(booking, lead.quote, contact, icsBase64)
  } catch (err) {
    console.error("[api/book] email delivery error", err)
  }

  const updated = { ...lead, kind: "booking" as const, booking, delivery }
  await saveLead(updated)
  await saveBookingFile({ ...booking, reference: lead.reference, email: contact.email })

  return NextResponse.json({
    ok: true,
    booking,
    delivery: {
      customer: delivery.customer ? "sent" : "queued",
      owner: delivery.owner ? "sent" : "queued",
    },
  })
}
