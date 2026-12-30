import "server-only"

import { site, bookingConfig } from "@/config/site"
import { servicesBySlug, categories } from "@/data/services"
import type { QuoteResult } from "@/lib/quote"
import type { BookingInfo, ContactInfo } from "@/lib/store"
import { logOutbox } from "@/lib/store"
import type { ContactFormData } from "@/lib/schemas"
import { formatDateLong, formatDateShort, timeLabel, timeToMinutes } from "@/lib/time"
import { formatUsd, quoteServiceLabel } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/* Transport                                                                   */
/* -------------------------------------------------------------------------- */

export interface EmailAttachment {
  filename: string
  content: string // base64 (no data: prefix)
  contentType?: string
}

export interface EmailMessage {
  to: string
  subject: string
  html: string
  text: string
  replyTo?: string
  attachments?: EmailAttachment[]
}

export interface SendResult {
  delivered: boolean
  queued: boolean
  id?: string
  error?: string
}

const RESEND_ENDPOINT = "https://api.resend.com/emails"

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Send a transactional email through Resend with retry/backoff.
 * If RESEND_API_KEY is missing or delivery fails after retries, the message is
 * written to the outbox (.data/outbox) and reported as queued — callers show
 * the "We saved your quote" fallback instead of failing the request.
 */
export async function sendEmail(message: EmailMessage): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.EMAIL_FROM || "Heart & Hammer <onboarding@resend.dev>"

  if (!apiKey) {
    await logOutbox({ ...message, from, reason: "RESEND_API_KEY not configured" })
    return { delivered: false, queued: true, error: "email_not_configured" }
  }

  const payload = {
    from,
    to: [message.to],
    subject: message.subject,
    html: message.html,
    text: message.text,
    ...(message.replyTo ? { reply_to: message.replyTo } : {}),
    ...(message.attachments?.length ? { attachments: message.attachments } : {}),
  }

  let lastError = "unknown_error"
  const backoff = [0, 500, 1400]
  for (let attempt = 0; attempt < backoff.length; attempt++) {
    if (backoff[attempt]) await sleep(backoff[attempt]!)
    try {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 8000)
      const res = await fetch(RESEND_ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      })
      clearTimeout(timeout)
      if (res.ok) {
        const data = (await res.json().catch(() => ({}))) as { id?: string }
        return { delivered: true, queued: false, id: data.id }
      }
      lastError = `http_${res.status}`
      // 4xx (except rate limiting) won't succeed on retry
      if (res.status >= 400 && res.status < 500 && res.status !== 429) break
    } catch (err) {
      lastError = err instanceof Error ? err.name : "network_error"
    }
  }

  await logOutbox({ ...message, from, reason: lastError })
  return { delivered: false, queued: true, error: lastError }
}

/* -------------------------------------------------------------------------- */
/* HTML building blocks                                                        */
/* -------------------------------------------------------------------------- */

const C = {
  fir: "#0B3D2E",
  firDeep: "#072A20",
  teal: "#0E5A63",
  midnight: "#0A1F3C",
  ember: "#E2672B",
  emberDeep: "#B84A18",
  mist: "#F4F1EA",
  ink: "#121614",
  inkSoft: "#3C423E",
  stone: "#6E6A60",
  line: "#DCD6C9",
  white: "#FFFFFF",
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function nl2br(value: string): string {
  return escapeHtml(value).replace(/\r?\n/g, "<br />")
}

function htmlToText(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|tr|h1|h2|h3|li)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

const FONT_STACK =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
const DISPLAY_STACK = "Georgia, 'Times New Roman', serif"

function emailShell(opts: { preheader: string; heading: string; kicker?: string; body: string }): string {
  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="light" />
<title>${escapeHtml(opts.heading)}</title>
</head>
<body style="margin:0;padding:0;background-color:${C.mist};font-family:${FONT_STACK};color:${C.ink};-webkit-font-smoothing:antialiased;">
<div style="display:none;font-size:1px;color:${C.mist};line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">${escapeHtml(opts.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${C.mist};padding:24px 12px;">
  <tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:${C.white};border-radius:18px;overflow:hidden;border:1px solid ${C.line};">
      <tr>
        <td style="background:linear-gradient(135deg,${C.firDeep} 0%,${C.fir} 55%,${C.teal} 100%);padding:26px 32px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
            <td style="font-family:${DISPLAY_STACK};font-size:22px;font-weight:700;color:${C.mist};letter-spacing:-0.01em;">Heart <span style="color:${C.ember};">&amp;</span> Hammer</td>
            <td align="right" style="font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#B9C9C2;font-weight:600;">Portland, OR</td>
          </tr></table>
        </td>
      </tr>
      <tr>
        <td style="padding:34px 32px 8px 32px;">
          ${opts.kicker ? `<p style="margin:0 0 10px 0;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:${C.emberDeep};font-weight:700;">${escapeHtml(opts.kicker)}</p>` : ""}
          <h1 style="margin:0 0 18px 0;font-family:${DISPLAY_STACK};font-size:30px;line-height:1.12;letter-spacing:-0.02em;color:${C.ink};font-weight:700;">${opts.heading}</h1>
        </td>
      </tr>
      <tr><td style="padding:0 32px 30px 32px;font-size:15px;line-height:1.6;color:${C.inkSoft};">${opts.body}</td></tr>
      <tr>
        <td style="background-color:${C.firDeep};padding:22px 32px;color:#C9D6D0;font-size:12px;line-height:1.6;">
          <strong style="color:${C.mist};font-size:13px;">${escapeHtml(site.name)}</strong><br />
          ${escapeHtml(site.ownerPhone)} · <a href="mailto:${site.ownerEmail}" style="color:${C.ember};text-decoration:none;">${escapeHtml(site.ownerEmail)}</a><br />
          Serving ${escapeHtml(site.serviceArea.short)} · ${escapeHtml(site.hours.daysShort)} ${escapeHtml(site.hours.display)} Pacific<br />
          <span style="color:#8FA39A;">Licensed · Insured · Bonded · Locally owned in Portland</span>
        </td>
      </tr>
    </table>
    <p style="max-width:600px;margin:14px auto 0 auto;font-size:11px;line-height:1.5;color:${C.stone};text-align:center;">You're receiving this because you requested an estimate or booking from ${escapeHtml(site.name)}.</p>
  </td></tr>
</table>
</body>
</html>`
}

function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:22px 0 6px 0;"><tr><td style="background-color:${C.ember};border-radius:999px;"><a href="${escapeHtml(href)}" style="display:inline-block;padding:13px 26px;font-size:15px;font-weight:700;color:${C.ink};text-decoration:none;">${escapeHtml(label)}</a></td></tr></table>`
}

function kv(label: string, value: string): string {
  return `<tr>
    <td style="padding:7px 0;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:${C.stone};font-weight:700;width:38%;vertical-align:top;">${escapeHtml(label)}</td>
    <td style="padding:7px 0;font-size:15px;color:${C.ink};vertical-align:top;">${value}</td>
  </tr>`
}

function isMultiService(quote: QuoteResult): boolean {
  return Array.isArray(quote.items) && quote.items.length > 1
}

function servicesTable(quote: QuoteResult): string {
  if (!isMultiService(quote)) return ""
  const rows = quote.items
    .map(
      (item) => `<tr>
      <td style="padding:10px 0;border-bottom:1px solid ${C.line};font-size:14px;color:${C.ink};">
        <strong style="font-weight:700;">${escapeHtml(item.service.name)}</strong><br />
        <span style="font-size:12px;color:${C.stone};">${item.inputs.quantity.toLocaleString("en-US")} ${escapeHtml(item.inputs.unitLabel)} · ~${item.hours} hrs on site · Oregon median ${formatUsd(item.oregon.median)}</span><br />
        <span style="font-size:12px;color:${C.stone};">${escapeHtml(item.scopeNote)}</span>
      </td>
      <td align="right" style="padding:10px 0;border-bottom:1px solid ${C.line};font-size:15px;font-weight:700;color:${C.ink};white-space:nowrap;vertical-align:top;">${formatUsd(item.price)}</td>
    </tr>`,
    )
    .join("")
  return `<h2 style="margin:6px 0 6px 0;font-family:${DISPLAY_STACK};font-size:19px;color:${C.ink};">Services in this visit</h2>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 18px 0;">${rows}</table>`
}

function quoteTable(quote: QuoteResult): string {
  const rows = quote.lineItems
    .map((item) => {
      const waivedTrip = item.id === "trip" && quote.tripFee?.waived
      const label = `${escapeHtml(item.label)}${waivedTrip ? " — waived" : ""}`
      const amount =
        waivedTrip && quote.tripFee && quote.tripFee.standard > 0
          ? `<span style="font-size:12px;font-weight:400;color:${C.stone};text-decoration:line-through;">${formatUsd(quote.tripFee.standard)}</span> ${formatUsd(item.amount)}`
          : formatUsd(item.amount)
      return `<tr>
      <td style="padding:10px 0;border-bottom:1px solid ${C.line};font-size:14px;color:${C.ink};">
        <strong style="font-weight:700;">${label}</strong><br />
        <span style="font-size:12px;color:${C.stone};">${escapeHtml(item.detail)}</span>
      </td>
      <td align="right" style="padding:10px 0;border-bottom:1px solid ${C.line};font-size:15px;font-weight:700;color:${C.ink};white-space:nowrap;vertical-align:top;">${amount}</td>
    </tr>`
    })
    .join("")
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 18px 0;">${rows}</table>`
}

function priceBlock(quote: QuoteResult): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 18px 0;background-color:${C.mist};border-radius:14px;">
    <tr>
      <td style="padding:20px 22px;">
        <p style="margin:0 0 4px 0;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:${C.stone};font-weight:700;">Heart &amp; Hammer price</p>
        <p style="margin:0;font-family:${DISPLAY_STACK};font-size:38px;line-height:1;color:${C.ink};font-weight:700;">${formatUsd(quote.price.amount)}</p>
        <p style="margin:10px 0 0 0;font-size:13px;color:${C.inkSoft};">
          <span style="text-decoration:line-through;color:${C.stone};">Typical Oregon median ${formatUsd(quote.oregon.median)}</span>
          &nbsp;→&nbsp; you save <strong style="color:${C.emberDeep};">${formatUsd(quote.savings.amount)} (${quote.savings.percent}%)</strong>
        </p>
        ${
          quote.tripFee?.waived
            ? `<p style="margin:8px 0 0 0;font-size:12px;font-weight:700;color:${C.emberDeep};">Trip fee waived — ${formatUsd(quote.tripFee.standard)} off this visit</p>`
            : ""
        }
      </td>
    </tr>
  </table>`
}

function detailsList(quote: QuoteResult): string {
  const { inputs } = quote
  const labels: Record<string, string> = {
    easy: "Light wear",
    typical: "Typical condition",
    tough: "Heavy damage / harder than usual",
    indoor: "Indoor",
    outdoor: "Outdoor",
    ladder: "Ladder / height",
    standard: "Standard scheduling",
    priority: "Priority (within 48 hours)",
    emergency: "Same-day / ASAP",
    "we-supply": "We supply materials",
    "customer-supplied": "Customer supplies materials",
  }
  const serviceRows = isMultiService(quote)
    ? quote.items
        .map((item) =>
          kv(
            item.service.name,
            `${item.inputs.quantity.toLocaleString("en-US")} ${escapeHtml(item.inputs.unitLabel)} · ~${item.hours} hrs on site`,
          ),
        )
        .join("")
    : `${kv("Service", escapeHtml(quote.service.name))}${kv(
        "Scope",
        `${inputs.quantity.toLocaleString("en-US")} ${escapeHtml(inputs.unitLabel)} · ~${quote.hours} hrs on site`,
      )}`
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 14px 0;">
    ${serviceRows}
    ${kv("Condition", escapeHtml(labels[inputs.condition] ?? inputs.condition))}
    ${kv("Access", escapeHtml(labels[inputs.access] ?? inputs.access))}
    ${kv("Timing", escapeHtml(labels[inputs.urgency] ?? inputs.urgency))}
    ${kv("Materials", escapeHtml(labels[inputs.materials] ?? inputs.materials))}
    ${inputs.description ? kv("Your notes", nl2br(inputs.description)) : ""}
  </table>`
}

function bullets(items: string[]): string {
  return `<ul style="margin:0 0 16px 0;padding:0 0 0 18px;font-size:14px;line-height:1.6;color:${C.inkSoft};">${items
    .map((i) => `<li style="margin:0 0 6px 0;">${escapeHtml(i)}</li>`)
    .join("")}</ul>`
}

function disclaimer(): string {
  return `<p style="margin:16px 0 0 0;padding:12px 14px;background-color:${C.mist};border-left:3px solid ${C.ember};font-size:13px;line-height:1.5;color:${C.inkSoft};">This is an estimate. Final price is confirmed after review.</p>`
}

function makeMessage(m: Omit<EmailMessage, "text"> & { text?: string }): EmailMessage {
  return { ...m, text: m.text ?? htmlToText(m.html) }
}

/* -------------------------------------------------------------------------- */
/* Quote emails                                                                */
/* -------------------------------------------------------------------------- */

export function buildQuoteEmailCustomer(quote: QuoteResult, contact: ContactInfo): EmailMessage {
  const first = contact.name ? contact.name.split(" ")[0] : "there"
  const bookingLink = `${site.url}/estimate?ref=${quote.reference}#book`
  const multi = isMultiService(quote)
  const html = emailShell({
    preheader: `Your Heart & Hammer estimate: ${formatUsd(quote.price.amount)} — ${quote.savings.percent}% below the Oregon median.`,
    kicker: `Estimate ${quote.reference}`,
    heading: `Here's your estimate, ${escapeHtml(first)}.`,
    body: `
      <p style="margin:0 0 18px 0;">${
        multi
          ? `Thanks for telling us about your project. Here's the transparent breakdown for all ${quote.items.length} services in one visit — no hidden fees, no pressure.`
          : `Thanks for telling us about your <strong style="color:${C.ink};">${escapeHtml(quote.service.name.toLowerCase())}</strong> project. Here's the transparent breakdown — no hidden fees, no pressure.`
      }</p>
      ${priceBlock(quote)}
      ${servicesTable(quote)}
      ${quoteTable(quote)}
      <h2 style="margin:6px 0 6px 0;font-family:${DISPLAY_STACK};font-size:19px;color:${C.ink};">How we got there</h2>
      ${bullets(quote.rationale)}
      <h2 style="margin:6px 0 6px 0;font-family:${DISPLAY_STACK};font-size:19px;color:${C.ink};">Your project</h2>
      ${detailsList(quote)}
      ${multi ? "" : `<p style="margin:0 0 4px 0;font-size:14px;color:${C.inkSoft};">${escapeHtml(quote.scopeNote)}</p>`}
      ${disclaimer()}
      ${button(bookingLink, "Book this service")}
      <p style="margin:8px 0 0 0;font-size:13px;color:${C.stone};">Your reference is <strong style="color:${C.ink};">${quote.reference}</strong>. Reply to this email or call ${escapeHtml(site.ownerPhone)} with questions — a real person answers.</p>
    `,
  })
  return makeMessage({
    to: contact.email,
    subject: `Your Heart & Hammer estimate · ${formatUsd(quote.price.amount)} (${quote.reference})`,
    html,
    replyTo: site.ownerEmail,
  })
}

export function buildQuoteEmailOwner(
  quote: QuoteResult,
  contact: ContactInfo,
  opts: { photo?: EmailAttachment | null; source?: string } = {},
): EmailMessage {
  const name = contact.name || "No name given"
  const label = quoteServiceLabel(quote)
  const multi = isMultiService(quote)
  const html = emailShell({
    preheader: `New lead: ${label} for ${name} — ${formatUsd(quote.price.amount)} quote sent.`,
    kicker: `New quote lead · ${quote.reference}`,
    heading: `${escapeHtml(label)} — ${escapeHtml(name)}`,
    body: `
      <h2 style="margin:0 0 6px 0;font-family:${DISPLAY_STACK};font-size:19px;color:${C.ink};">Customer</h2>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px 0;">
        ${kv("Name", escapeHtml(contact.name || "—"))}
        ${kv("Email", `<a href="mailto:${escapeHtml(contact.email)}" style="color:${C.emberDeep};">${escapeHtml(contact.email)}</a>`)}
        ${kv("Phone", contact.phone ? `<a href="tel:${escapeHtml(contact.phone)}" style="color:${C.emberDeep};">${escapeHtml(contact.phone)}</a>` : "—")}
        ${kv("Source", escapeHtml(opts.source || "website"))}
        ${kv("Photo", opts.photo ? "Attached to this email" : "None provided")}
      </table>
      ${priceBlock(quote)}
      ${servicesTable(quote)}
      ${quoteTable(quote)}
      <h2 style="margin:6px 0 6px 0;font-family:${DISPLAY_STACK};font-size:19px;color:${C.ink};">Project details</h2>
      ${detailsList(quote)}
      ${multi ? "" : `<p style="margin:0 0 8px 0;font-size:14px;color:${C.inkSoft};">${escapeHtml(quote.scopeNote)}</p>`}
      <h2 style="margin:6px 0 6px 0;font-family:${DISPLAY_STACK};font-size:19px;color:${C.ink};">Rationale sent to customer</h2>
      ${bullets(quote.rationale)}
      <p style="margin:0;font-size:12px;color:${C.stone};">Oregon median ${formatUsd(quote.oregon.median)} (range ${formatUsd(quote.oregon.low)}–${formatUsd(quote.oregon.high)}) · discount ${(quote.discountRate * 100).toFixed(1)}% · generated by ${quote.generatedBy} · ${quote.createdAt}</p>
      ${button(`mailto:${contact.email}?subject=${encodeURIComponent(`Re: your Heart & Hammer estimate ${quote.reference}`)}`, "Reply to customer")}
    `,
  })
  return makeMessage({
    to: site.ownerEmail,
    subject: `New lead: ${label} — ${name} · ${formatUsd(quote.price.amount)} (${quote.reference})`,
    html,
    replyTo: contact.email,
    attachments: opts.photo ? [opts.photo] : undefined,
  })
}

export async function sendQuoteEmails(
  quote: QuoteResult,
  contact: ContactInfo,
  opts: { photo?: EmailAttachment | null; source?: string } = {},
): Promise<{ customer: boolean; owner: boolean }> {
  const [customerRes, ownerRes] = await Promise.all([
    sendEmail(buildQuoteEmailCustomer(quote, contact)),
    sendEmail(buildQuoteEmailOwner(quote, contact, opts)),
  ])
  return { customer: customerRes.delivered, owner: ownerRes.delivered }
}

/* -------------------------------------------------------------------------- */
/* Booking emails                                                              */
/* -------------------------------------------------------------------------- */

export function buildBookingEmailCustomer(
  booking: BookingInfo,
  quote: QuoteResult,
  contact: ContactInfo,
  icsBase64: string,
): EmailMessage {
  const dateLong = formatDateLong(booking.date)
  const first = contact.name ? contact.name.split(" ")[0] : "there"
  const html = emailShell({
    preheader: `Booked: ${dateLong}, ${booking.startLabel}–${booking.endLabel} Pacific.`,
    kicker: `Booking confirmed · ${quote.reference}`,
    heading: `You're on the calendar, ${escapeHtml(first)}.`,
    body: `
      <p style="margin:0 0 16px 0;">Your visit is confirmed. We've attached a calendar file so it lands in your phone and inbox.</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 18px 0;background-color:${C.mist};border-radius:14px;">
        <tr><td style="padding:20px 22px;">
          <p style="margin:0 0 4px 0;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:${C.stone};font-weight:700;">Appointment</p>
          <p style="margin:0;font-family:${DISPLAY_STACK};font-size:26px;line-height:1.15;color:${C.ink};font-weight:700;">${escapeHtml(dateLong)}</p>
          <p style="margin:4px 0 0 0;font-size:16px;color:${C.inkSoft};">${escapeHtml(booking.startLabel)} – ${escapeHtml(booking.endLabel)} Pacific Time</p>
          <p style="margin:10px 0 0 0;font-size:14px;color:${C.inkSoft};">${escapeHtml(quoteServiceLabel(quote))} · estimated ${formatUsd(quote.price.amount)} · about ${Math.round(quote.durationMinutes / 60 * 10) / 10} hrs on site</p>
        </td></tr>
      </table>
      <h2 style="margin:6px 0 6px 0;font-family:${DISPLAY_STACK};font-size:19px;color:${C.ink};">What to expect</h2>
      ${bullets([
        "We'll text or call when we're on the way (within the hour of your slot).",
        "Please clear access to the work area and secure pets before we arrive.",
        "We'll confirm the final price before starting any work — no surprises.",
        `Need to change the time? Call ${site.ownerPhone} at least 24 hours ahead.`,
      ])}
      ${booking.notes ? `<p style="margin:0 0 12px 0;font-size:14px;color:${C.inkSoft};"><strong style="color:${C.ink};">Your notes:</strong> ${nl2br(booking.notes)}</p>` : ""}
      ${disclaimer()}
      <p style="margin:14px 0 0 0;font-size:13px;color:${C.stone};">Reference <strong style="color:${C.ink};">${quote.reference}</strong> · questions? Reply to this email or call ${escapeHtml(site.ownerPhone)}.</p>
    `,
  })
  return makeMessage({
    to: contact.email,
    subject: `Booked: ${formatDateShort(booking.date)} at ${booking.startLabel} · Heart & Hammer (${quote.reference})`,
    html,
    replyTo: site.ownerEmail,
    attachments: [{ filename: `heart-and-hammer-${quote.reference}.ics`, content: icsBase64, contentType: "text/calendar" }],
  })
}

export function buildBookingEmailOwner(
  booking: BookingInfo,
  quote: QuoteResult,
  contact: ContactInfo,
  icsBase64: string,
): EmailMessage {
  const html = emailShell({
    preheader: `New booking: ${formatDateLong(booking.date)} ${booking.startLabel} — ${contact.name || contact.email}`,
    kicker: `New booking · ${quote.reference}`,
    heading: `${escapeHtml(formatDateShort(booking.date))}, ${escapeHtml(booking.startLabel)} — ${escapeHtml(contact.name || contact.email)}`,
    body: `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px 0;">
        ${kv("When", `${escapeHtml(formatDateLong(booking.date))}, ${escapeHtml(booking.startLabel)} – ${escapeHtml(booking.endLabel)} PT`)}
        ${kv("Service", escapeHtml(quoteServiceLabel(quote)))}
        ${kv("Est. price", `${formatUsd(quote.price.amount)} (Oregon median ${formatUsd(quote.oregon.median)})`)}
        ${kv("Duration", `${quote.durationMinutes} minutes blocked`)}
        ${kv("Name", escapeHtml(contact.name || "—"))}
        ${kv("Email", `<a href="mailto:${escapeHtml(contact.email)}" style="color:${C.emberDeep};">${escapeHtml(contact.email)}</a>`)}
        ${kv("Phone", contact.phone ? `<a href="tel:${escapeHtml(contact.phone)}" style="color:${C.emberDeep};">${escapeHtml(contact.phone)}</a>` : "—")}
        ${booking.notes ? kv("Notes", nl2br(booking.notes)) : ""}
      </table>
      ${detailsList(quote)}
      <p style="margin:0;font-size:12px;color:${C.stone};">Calendar invite (.ics) attached. Booking slots run ${timeLabel(bookingConfig.openMinutes)}–${timeLabel(bookingConfig.closeMinutes)} Pacific, ${bookingConfig.slotStepMinutes}-minute increments.</p>
      ${button(`mailto:${contact.email}?subject=${encodeURIComponent(`Your Heart & Hammer visit ${booking.date} ${booking.start}`)}`, "Email the customer")}
    `,
  })
  return makeMessage({
    to: site.ownerEmail,
    subject: `New booking: ${formatDateShort(booking.date)} ${booking.startLabel} — ${contact.name || contact.email} · ${quoteServiceLabel(quote)}`,
    html,
    replyTo: contact.email,
    attachments: [{ filename: `heart-and-hammer-${quote.reference}.ics`, content: icsBase64, contentType: "text/calendar" }],
  })
}

export async function sendBookingEmails(
  booking: BookingInfo,
  quote: QuoteResult,
  contact: ContactInfo,
  icsBase64: string,
): Promise<{ customer: boolean; owner: boolean }> {
  const [customerRes, ownerRes] = await Promise.all([
    sendEmail(buildBookingEmailCustomer(booking, quote, contact, icsBase64)),
    sendEmail(buildBookingEmailOwner(booking, quote, contact, icsBase64)),
  ])
  return { customer: customerRes.delivered, owner: ownerRes.delivered }
}

/* -------------------------------------------------------------------------- */
/* Contact email                                                               */
/* -------------------------------------------------------------------------- */

export function buildContactEmail(data: ContactFormData): EmailMessage {
  const serviceLabel =
    data.serviceType === "not-sure"
      ? "Not sure — needs advice"
      : servicesBySlug[data.serviceType]?.name ?? data.serviceType
  const preferred: Record<string, string> = { email: "Email", phone: "Phone call", text: "Text message" }
  const html = emailShell({
    preheader: `Website contact from ${data.name} — ${serviceLabel}`,
    kicker: "Website contact form",
    heading: `${escapeHtml(data.name)} wants to talk`,
    body: `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px 0;">
        ${kv("Name", escapeHtml(data.name))}
        ${kv("Email", `<a href="mailto:${escapeHtml(data.email)}" style="color:${C.emberDeep};">${escapeHtml(data.email)}</a>`)}
        ${kv("Phone", data.phone ? `<a href="tel:${escapeHtml(data.phone)}" style="color:${C.emberDeep};">${escapeHtml(data.phone)}</a>` : "—")}
        ${kv("Service", escapeHtml(serviceLabel))}
        ${kv("Preferred contact", escapeHtml(preferred[data.preferredContact] ?? data.preferredContact))}
      </table>
      <h2 style="margin:6px 0 6px 0;font-family:${DISPLAY_STACK};font-size:19px;color:${C.ink};">Message</h2>
      <p style="margin:0 0 14px 0;padding:14px 16px;background-color:${C.mist};border-radius:10px;font-size:15px;line-height:1.6;color:${C.ink};">${nl2br(data.message)}</p>
      ${button(`mailto:${data.email}?subject=${encodeURIComponent("Re: your message to Heart & Hammer")}`, `Reply to ${data.name.split(" ")[0]}`)}
    `,
  })
  return makeMessage({
    to: site.ownerEmail,
    subject: `Website contact: ${data.name} — ${serviceLabel}`,
    html,
    replyTo: data.email,
  })
}

export function categoryName(slug: string): string {
  return categories.find((c) => c.slug === slug)?.name ?? slug
}

// keep timeToMinutes imported for future scheduling helpers
export const __emailInternals = { timeToMinutes }
