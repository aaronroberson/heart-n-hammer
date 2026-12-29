import type { Metadata } from "next"
import { site } from "@/config/site"
import type { Service, ServiceFaq } from "@/data/services"
import { fromPrice, pricing } from "@/data/services"

export function absoluteUrl(path = "/"): string {
  return `${site.url}${path.startsWith("/") ? path : `/${path}`}`
}

interface MetadataInput {
  title: string
  description: string
  path: string
  noIndex?: boolean
  type?: "website" | "article"
}

/**
 * Per-page metadata. Titles should stay under 60 characters, descriptions under 155.
 * OG/Twitter images are generated dynamically by app/opengraph-image.tsx.
 */
export function buildMetadata(input: MetadataInput): Metadata {
  const url = absoluteUrl(input.path)
  const ogImage = {
    url: absoluteUrl("/opengraph-image"),
    width: 1200,
    height: 630,
    alt: `${site.name} — ${site.tagline}`,
  }
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: url },
    robots: input.noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      title: input.title,
      description: input.description,
      url,
      siteName: site.name,
      locale: "en_US",
      type: input.type ?? "website",
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: [ogImage.url],
    },
  }
}

/* -------------------------------------------------------------------------- */
/* JSON-LD builders                                                            */
/* -------------------------------------------------------------------------- */

type Json = Record<string, unknown>

const BUSINESS_ID = `${site.url}/#business`
const WEBSITE_ID = `${site.url}/#website`

export function localBusinessJsonLd(): Json {
  return {
    "@context": "https://schema.org",
    "@type": ["HomeAndConstructionBusiness", "LocalBusiness"],
    "@id": BUSINESS_ID,
    name: site.name,
    alternateName: site.shortName,
    legalName: site.legalName,
    description: site.description,
    slogan: site.tagline,
    url: site.url,
    image: [absoluteUrl("/images/hero-dusk.jpg"), absoluteUrl("/opengraph-image")],
    logo: absoluteUrl("/opengraph-image"),
    telephone: site.ownerPhone,
    email: site.ownerEmail,
    priceRange: "$$",
    currenciesAccepted: "USD",
    paymentAccepted: "Cash, Check, Credit Card",
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      addressLocality: site.address.locality,
      addressRegion: site.address.region,
      postalCode: site.address.postalCode,
      addressCountry: site.address.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng },
    areaServed: [
      { "@type": "City", name: "Portland", containedInPlace: { "@type": "State", name: "Oregon" } },
      ...site.serviceArea.cities.map((c) => ({ "@type": "City", name: c })),
    ],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: site.hours.opens,
        closes: site.hours.closes,
      },
    ],
    founder: { "@type": "Person", name: site.ownerName },
    sameAs: [site.social.googleBusinessProfile],
    knowsAbout: [
      "handyman services",
      "home repair",
      "drywall repair",
      "gutter cleaning",
      "TV mounting",
      "carpentry",
      "exterior wood rot repair",
    ],
    // NOTE: aggregateRating / review are intentionally omitted until REAL, verified
    // customer reviews exist. Never publish placeholder review schema.
  }
}

export function webSiteJsonLd(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: site.url,
    name: site.name,
    description: site.description,
    publisher: { "@id": BUSINESS_ID },
    inLanguage: "en-US",
  }
}

export function serviceJsonLd(service: Service): Json {
  const row = pricing.services[service.slug]
  const high = Math.round((row.medianHigh * 0.8) / 5) * 5
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${absoluteUrl(`/services/${service.slug}`)}#service`,
    name: `${service.name} in Portland, OR`,
    serviceType: service.name,
    description: service.metaDescription,
    url: absoluteUrl(`/services/${service.slug}`),
    provider: { "@id": BUSINESS_ID },
    areaServed: { "@type": "City", name: "Portland", containedInPlace: { "@type": "State", name: "Oregon" } },
    availableChannel: {
      "@type": "ServiceChannel",
      serviceUrl: absoluteUrl(`/estimate?service=${service.slug}`),
      servicePhone: site.ownerPhone,
    },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: fromPrice(service.slug),
      highPrice: high,
      offerCount: 1,
      url: absoluteUrl(`/services/${service.slug}`),
      description: `${service.name} in Portland, OR — estimates from $${fromPrice(service.slug)}. Typical Oregon median $${row.median}.`,
    },
  }
}

export function servicesCatalogJsonLd(services: Service[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: `${site.shortName} services in Portland, OR`,
    url: absoluteUrl("/services"),
    itemListElement: services.map((s, i) => ({
      "@type": "Offer",
      position: i + 1,
      itemOffered: {
        "@type": "Service",
        name: s.name,
        serviceType: s.name,
        url: absoluteUrl(`/services/${s.slug}`),
        provider: { "@id": BUSINESS_ID },
      },
    })),
  }
}

export function faqJsonLd(faqs: ServiceFaq[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  }
}

export interface Crumb {
  name: string
  path: string
}

export function breadcrumbJsonLd(crumbs: Crumb[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  }
}
