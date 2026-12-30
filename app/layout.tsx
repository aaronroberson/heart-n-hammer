import type { Metadata, Viewport } from "next"
import { Fraunces, Inter } from "next/font/google"
import "./globals.css"

import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics"
import { Footer } from "@/components/layout/Footer"
import { Loader } from "@/components/layout/Loader"
import { Nav } from "@/components/layout/Nav"
import { PointerFX } from "@/components/layout/PointerFX"
import { SmoothScroll } from "@/components/layout/SmoothScroll"
import { JsonLd } from "@/components/seo/JsonLd"
import { tripFeeWaived } from "@/config/pricing"
import { site } from "@/config/site"
import { localBusinessJsonLd, webSiteJsonLd } from "@/lib/seo"

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
  style: ["normal", "italic"],
})

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
})

const HOME_TITLE = "Portland Handyman | Heart & Hammer Handyman Services"
const HOME_DESCRIPTION = `Portland handyman for repairs, drywall, gutters, TV mounting and more. Instant online estimates, 20–30% below typical Oregon pricing${tripFeeWaived ? " with the trip fee waived" : ""}.`

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: HOME_TITLE,
    template: "%s",
  },
  description: HOME_DESCRIPTION,
  applicationName: site.name,
  keywords: [
    "handyman Portland OR",
    "handyman services Portland Oregon",
    "drywall repair Portland",
    "gutter cleaning Portland",
    "TV mounting Portland",
    "furniture assembly Portland",
    "home repair Portland OR",
    "contractor Portland OR",
    "handyman near me",
    "handyman Sellwood",
    "handyman Laurelhurst",
    "handyman Alberta Arts",
    "handyman Irvington",
    "handyman St. Johns",
    "handyman Hawthorne Portland",
    "handyman Beaverton OR",
    "handyman Lake Oswego",
    "Heart & Hammer Handyman",
  ],
  authors: [{ name: site.ownerName, url: site.url }],
  creator: site.ownerName,
  publisher: site.legalName,
  category: "home services",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: site.url,
    siteName: site.name,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${site.name} — ${site.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  ...(site.googleSiteVerification ? { verification: { google: site.googleSiteVerification } } : {}),
  formatDetection: { telephone: true, address: true, email: true },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#121614",
  colorScheme: "dark light",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="min-h-[100svh] bg-ink font-sans text-mist antialiased">
        <a href="#main" className="skip-link">
          Skip to content
        </a>

        <JsonLd data={localBusinessJsonLd()} />
        <JsonLd data={webSiteJsonLd()} />

        <SmoothScroll />
        <Loader />
        <PointerFX />
        <Nav />

        <main id="main">{children}</main>

        <Footer />

        {/* Subtle film grain across the whole page */}
        <div aria-hidden="true" className="grain grain-fixed pointer-events-none fixed inset-0 z-[69]" />
        <GoogleAnalytics />
      </body>
    </html>
  )
}
