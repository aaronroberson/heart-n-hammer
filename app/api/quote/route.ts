import { NextResponse } from "next/server"
import { fieldErrors, quoteRequestSchema } from "@/lib/schemas"
import { generateQuote } from "@/lib/quote"
import { getClientIp, rateLimit, tooManyRequests } from "@/lib/rate-limit"
import { saveLead, savePhoto } from "@/lib/store"
import { sendQuoteEmails } from "@/lib/email"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(req: Request) {
  const ip = getClientIp(req)
  const limit = rateLimit(`quote:${ip}`, 10, 10 * 60_000)
  if (!limit.ok) return tooManyRequests(limit.retryAfterSeconds)

  let raw: unknown
  try {
    raw = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 })
  }

  // Honeypot — bots that fill the hidden field get rejected quietly.
  if (raw && typeof raw === "object" && typeof (raw as { honeypot?: unknown }).honeypot === "string" && (raw as { honeypot: string }).honeypot.length > 0) {
    return NextResponse.json({ ok: false, error: "Submission rejected" }, { status: 422 })
  }

  const parsed = quoteRequestSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Please fix the highlighted fields.", errors: fieldErrors(parsed.error) }, { status: 422 })
  }
  const data = parsed.data

  const quote = await generateQuote({
    service: data.service,
    quantity: data.quantity,
    materials: data.materials,
    condition: data.condition,
    access: data.access,
    urgency: data.urgency,
    description: data.description,
  })

  // Save the lead first so the quote survives even if email delivery fails.
  const contact = { email: data.contact.email, name: data.contact.name, phone: data.contact.phone }

  let photoFile: string | null = null
  let photoAttachment: { filename: string; content: string; contentType: string } | null = null
  if (data.photo?.dataUrl) {
    photoFile = await savePhoto(quote.reference, data.photo.dataUrl)
    const match = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(data.photo.dataUrl)
    if (match) {
      const ext = match[1] === "image/jpeg" ? "jpg" : match[1]!.split("/")[1]
      photoAttachment = {
        filename: `project-photo-${quote.reference}.${ext}`,
        content: match[2]!,
        contentType: match[1]!,
      }
    }
  }

  let delivery = { customer: false, owner: false }
  try {
    delivery = await sendQuoteEmails(quote, contact, { photo: photoAttachment, source: data.source })
  } catch (err) {
    console.error("[api/quote] email delivery error", err)
  }

  await saveLead({
    reference: quote.reference,
    kind: "quote",
    createdAt: quote.createdAt,
    contact,
    quote,
    description: quote.inputs.description,
    photoFile,
    delivery,
    source: data.source,
  })

  return NextResponse.json({
    ok: true,
    quote,
    delivery: {
      customer: delivery.customer ? "sent" : "queued",
      owner: delivery.owner ? "sent" : "queued",
    },
    fallbackMessage: delivery.customer ? undefined : "We saved your quote.",
  })
}
