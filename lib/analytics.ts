export type ConversionEvent =
  | "estimate_started"
  | "email_captured"
  | "quote_viewed"
  | "booking_completed"
  | "booking_started"
  | "contact_submitted"
  | "estimate_step"
  | "service_viewed"
  | "cta_click"
  | "contact_click"

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

/** Fire an analytics event to GA4 (gtag) and any GTM dataLayer listener. Safe on the server. */
export function track(event: ConversionEvent | string, params: Record<string, unknown> = {}): void {
  if (typeof window === "undefined") return
  try {
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push({ event, ...params })
    if (typeof window.gtag === "function") {
      window.gtag("event", event, params)
    }
  } catch {
    /* analytics must never break the UI */
  }
}

export function pageView(path: string): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return
  const gaId = process.env.NEXT_PUBLIC_GA_ID
  if (!gaId) return
  window.gtag("config", gaId, { page_path: path })
}
