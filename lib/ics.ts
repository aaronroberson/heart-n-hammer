import { site } from "@/config/site"
import { icsUtcStamp, pacificWallTimeToUtc, timeToMinutes } from "@/lib/time"

export interface IcsBooking {
  id: string
  date: string // YYYY-MM-DD Pacific
  start: string // HH:MM Pacific
  end: string
  serviceName: string
  price?: number
  customerEmail: string
  notes?: string
  reference: string
}

function escapeIcs(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
}

/** RFC 5545 line folding at 75 octets. */
function foldLine(line: string): string {
  if (line.length <= 75) return line
  const chunks: string[] = []
  let rest = line
  while (rest.length > 75) {
    chunks.push(rest.slice(0, 75))
    rest = ` ${rest.slice(75)}`
  }
  chunks.push(rest)
  return chunks.join("\r\n")
}

export function buildBookingIcs(booking: IcsBooking): string {
  const startUtc = pacificWallTimeToUtc(booking.date, timeToMinutes(booking.start))
  const endUtc = pacificWallTimeToUtc(booking.date, timeToMinutes(booking.end))
  const stamp = icsUtcStamp(new Date())
  const description = [
    `Heart & Hammer Handyman Services — ${booking.serviceName}`,
    booking.price ? `Estimated price: $${booking.price}` : "",
    `Reference: ${booking.reference}`,
    booking.notes ? `Notes: ${booking.notes}` : "",
    `Questions? Call ${site.ownerPhone} or reply to this email.`,
  ]
    .filter(Boolean)
    .join("\n")

  const lines = [
    "BEGIN:VCALENDAR",
    "PRODID:-//Heart & Hammer Handyman Services//Booking//EN",
    "VERSION:2.0",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${booking.id}@heartandhammerpdx.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${icsUtcStamp(startUtc)}`,
    `DTEND:${icsUtcStamp(endUtc)}`,
    `SUMMARY:${escapeIcs(`Heart & Hammer — ${booking.serviceName}`)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    `LOCATION:${escapeIcs(`Your home · ${site.serviceArea.short}`)}`,
    `ORGANIZER;CN=${escapeIcs(site.name)}:mailto:${site.ownerEmail}`,
    `ATTENDEE;CN=Customer;ROLE=REQ-PARTICIPANT;PARTSTAT=ACCEPTED:mailto:${booking.customerEmail}`,
    "STATUS:CONFIRMED",
    "TRANSP:OPAQUE",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Heart & Hammer appointment tomorrow",
    "TRIGGER:-PT18H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ]
  return lines.map(foldLine).join("\r\n") + "\r\n"
}
