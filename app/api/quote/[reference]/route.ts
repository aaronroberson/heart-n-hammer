import { NextResponse } from "next/server"
import { getLead, saveLead } from "@/lib/store"
import { sendQuoteEmails } from "@/lib/email"
import { getClientIp, rateLimit, tooManyRequests } from "@/lib/rate-limit"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const REF_PATTERN = /^HH-[A-Z2-9]{6}$/

/** GET /api/quote/[reference] — reload a saved estimate (used by the booking link in emails). */
export async function GET(_req: Request, ctx: { params: Promise<{ reference: string }> }) {
  const { reference } = await ctx.params
  if (!REF_PATTERN.test(reference)) {
    return NextResponse.json({ ok: false, error: "That reference doesn't look right." }, { status: 400 })
  }
  const lead = await getLead(reference)
  if (!lead?.quote) {
    return NextResponse.json(
      { ok: false, error: "We couldn't find that estimate. It may have expired — request a new one in about a minute." },
      { status: 404 },
    )
  }
  return NextResponse.json(
    {
      ok: true,
      quote: lead.quote,
      booking: lead.booking ?? null,
      delivery: lead.delivery
        ? {
            customer: lead.delivery.customer ? "sent" : "queued",
            owner: lead.delivery.owner ? "sent" : "queued",
          }
        : null,
    },
    { headers: { "Cache-Control": "no-store" } },
  )
}

/** POST /api/quote/[reference] — retry sending a saved estimate's email. */
export async function POST(req: Request, ctx: { params: Promise<{ reference: string }> }) {
  const ip = getClientIp(req)
  const limit = rateLimit(`quote-retry:${ip}`, 6, 10 * 60_000)
  if (!limit.ok) return tooManyRequests(limit.retryAfterSeconds)

  const { reference } = await ctx.params
  if (!REF_PATTERN.test(reference)) {
    return NextResponse.json({ ok: false, error: "That reference doesn't look right." }, { status: 400 })
  }
  const lead = await getLead(reference)
  if (!lead?.quote) {
    return NextResponse.json({ ok: false, error: "We couldn't find that estimate." }, { status: 404 })
  }

  let delivery = { customer: false, owner: false }
  try {
    delivery = await sendQuoteEmails(lead.quote, lead.contact, { source: lead.source })
  } catch (err) {
    console.error("[api/quote/:ref] resend error", err)
  }
  await saveLead({ ...lead, delivery })

  return NextResponse.json({
    ok: true,
    delivery: {
      customer: delivery.customer ? "sent" : "queued",
      owner: delivery.owner ? "sent" : "queued",
    },
    fallbackMessage: delivery.customer ? undefined : "We saved your quote.",
  })
}
