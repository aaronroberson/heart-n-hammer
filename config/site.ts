/**
 * Heart & Hammer Handyman Services — single source of truth for business details.
 * Update once the domain is secured (or via environment variables).
 */

import { tripFeeWaived } from "@/config/pricing"

const env = typeof process !== "undefined" ? process.env : ({} as NodeJS.ProcessEnv)

export const site = {
  name: "Heart & Hammer Handyman Services",
  shortName: "Heart & Hammer",
  legalName: "Heart & Hammer Handyman Services LLC",
  tagline: "Fixed right. Treated like family.",
  description: `Handyman services for Portland, Oregon homes. Instant online estimates, 20–30% below typical Oregon pricing${tripFeeWaived ? " with the trip fee waived" : ""}, and work done like it's our own house.`,
  url: (env.NEXT_PUBLIC_SITE_URL || "https://heartandhammerpdx.com").replace(/\/$/, ""),
  ownerName: "Aaron Roberson",
  // Contact (NAP) — keep identical everywhere for local SEO.
  ownerEmail: env.OWNER_EMAIL || "aaronaroberson@gmail.com",
  ownerPhone: "(503) 555-0123",
  ownerPhoneHref: "+15035550123",
  address: {
    street: "Portland, OR", // Service-area business: no storefront. Add a street address here if one is published.
    locality: "Portland",
    region: "OR",
    regionName: "Oregon",
    postalCode: "97201",
    country: "US",
    display: "Portland, OR 97201",
  },
  geo: { lat: 45.5152, lng: -122.6784 },
  hours: {
    display: "10:00 AM – 6:00 PM",
    opens: "10:00",
    closes: "18:00",
    days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    daysShort: "Sun–Fri",
  },
  serviceArea: {
    primary: "Portland, Oregon",
    short: "Portland & the metro area",
    neighborhoods: [
      "Alberta Arts",
      "Hawthorne",
      "Sellwood",
      "Laurelhurst",
      "Irvington",
      "St. Johns",
      "Concordia",
      "Woodstock",
      "Mt. Tabor",
      "Mississippi Ave",
      "Kenton",
      "Foster-Powell",
      "Pearl District",
      "Beaumont-Wilshire",
      "Richmond",
      "Brooklyn",
    ],
    cities: [
      "Beaverton",
      "Hillsboro",
      "Lake Oswego",
      "Milwaukie",
      "Tigard",
      "Gresham",
      "West Linn",
      "Happy Valley",
      "Oregon City",
      "Tualatin",
    ],
  },
  credentials: {
    // Placeholders — swap for real license / bond / insurance numbers before launch.
    license: "CCB # Pending",
    insured: "Insured — placeholder",
    bonded: "Bonded — placeholder",
  },
  pricingClaim: tripFeeWaived
    ? "Save 20–30% vs. typical Oregon pricing — trip fee waived"
    : "Save 20–30% vs. typical Oregon pricing",
  ratingPlaceholder: { value: "4.9", count: 0, note: "Placeholder — add real reviews before publishing ratings" },
  social: {
    googleBusinessProfile: "https://www.google.com/maps/search/Heart+%26+Hammer+Handyman+Services+Portland+OR",
  },
  googleSiteVerification: env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
} as const

/** Booking rules — Pacific Time. */
export const bookingConfig = {
  timeZone: "America/Los_Angeles",
  openMinutes: 10 * 60, // 10:00 AM
  closeMinutes: 18 * 60, // 6:00 PM
  slotStepMinutes: 30,
  minJobMinutes: 60,
  maxJobMinutes: 300,
  minNoticeMinutes: 90, // cannot book a slot starting sooner than this
  workingDays: [0, 1, 2, 3, 4, 5] as number[], // Sun–Fri (closed Saturdays)
  defaultJobMinutes: 60,
  // Dates (YYYY-MM-DD, Pacific) with no availability. Edit freely.
  blockedDates: [] as string[],
  // One-off blocked times e.g. { date: "2026-01-15", start: "10:00", end: "12:00" }
  blockedRanges: [] as { date: string; start: string; end: string }[],
} as const

export const contactConfig = {
  honeypotField: "honeypot", // hidden field real users never fill
  route: "/api/contact",
} as const

/** Env vars (see README). */
export const envDocs = {
  NEXT_PUBLIC_SITE_URL: "Canonical production URL (defaults to https://heartandhammerpdx.com)",
  OWNER_EMAIL: "Where leads, quotes, and bookings are sent (defaults to config value)",
  RESEND_API_KEY: "Resend transactional email API key (server-only)",
  EMAIL_FROM: "Verified sender, e.g. 'Heart & Hammer <quotes@yourdomain.com>'",
  FREEBUFF_API_KEY: "Optional: enables the Freebuff narrative adapter in lib/quote.ts",
  FREEBUFF_API_URL: "Optional: OpenAI-compatible chat endpoint used by the Freebuff adapter",
  FREEBUFF_MODEL: "Optional: model name for the Freebuff adapter",
  BLOCKED_DATES: "Optional comma-separated YYYY-MM-DD dates to block bookings",
  NEXT_PUBLIC_GA_ID: "Google Analytics 4 measurement ID (G-XXXXXXX)",
  NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: "Google Search Console verification token",
} as const

export type Site = typeof site
