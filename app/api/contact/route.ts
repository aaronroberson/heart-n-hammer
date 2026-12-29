import { NextResponse } from "next/server"
import { contactFormSchema, fieldErrors } from "@/lib/schemas"
import { getClientIp, rateLimit, tooManyRequests } from "@/lib/rate-limit"
import { saveLead } from "@/lib/store"
import { buildContactEmail, sendEmail } from "@/lib/email"
import { makeReference } from "@/lib/utils"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(req: Request) {
  const ip = getClientIp(req)
  const limit = rateLimit(`contact:${ip}`, 5, 10 * 60_000)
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

  const parsed = contactFormSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Please fix the highlighted fields.", errors: fieldErrors(parsed.error) }, { status: 422 })
  }
  const data = parsed.data

  let delivered = false
  try {
    const res = await sendEmail(buildContactEmail(data))
    delivered = res.delivered
  } catch (err) {
    console.error("[api/contact] send error", err)
  }

  const reference = makeReference("CT")
  await saveLead({
    reference,
    kind: "contact",
    createdAt: new Date().toISOString(),
    contact: { email: data.email, name: data.name, phone: data.phone },
    contactMessage: {
      serviceType: data.serviceType,
      message: data.message,
      preferredContact: data.preferredContact,
    },
    delivery: { customer: false, owner: delivered },
  })

  return NextResponse.json({ ok: true, reference, delivery: delivered ? "sent" : "saved" })
}
