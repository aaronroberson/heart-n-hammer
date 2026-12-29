import { NextResponse } from "next/server"
import { getClientIp, rateLimit, tooManyRequests } from "@/lib/rate-limit"
import { getMonthAvailability, normalizeJobMinutes } from "@/lib/booking"
import { currentMonthKey } from "@/lib/booking"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const ip = getClientIp(req)
  const limit = rateLimit(`availability:${ip}`, 120, 60_000)
  if (!limit.ok) return tooManyRequests(limit.retryAfterSeconds)

  const url = new URL(req.url)
  const month = url.searchParams.get("month") || currentMonthKey()
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    return NextResponse.json({ ok: false, error: "Invalid month (expected YYYY-MM)" }, { status: 400 })
  }
  const minutes = normalizeJobMinutes(Number(url.searchParams.get("minutes") || "60"))
  const days = getMonthAvailability(month, minutes, new Date())

  return NextResponse.json(
    { ok: true, month, minutes, days },
    { headers: { "Cache-Control": "no-store" } },
  )
}
