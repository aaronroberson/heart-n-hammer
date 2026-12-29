import type { MetadataRoute } from "next"
import { site } from "@/config/site"
import { pricing, services } from "@/data/services"

export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.url.replace(/\/$/, "")
  const lastModified = new Date(`${pricing.meta.updated}-01T05:00:00.000Z`)
  const validDate = Number.isNaN(lastModified.getTime()) ? new Date() : lastModified

  const staticRoutes: Array<{
    path: string
    priority: number
    changeFrequency: "weekly" | "monthly" | "yearly"
  }> = [
    { path: "/", priority: 1, changeFrequency: "weekly" },
    { path: "/services", priority: 0.9, changeFrequency: "monthly" },
    { path: "/estimate", priority: 0.9, changeFrequency: "monthly" },
    { path: "/gallery", priority: 0.7, changeFrequency: "monthly" },
    { path: "/about", priority: 0.6, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.7, changeFrequency: "yearly" },
  ]

  return [
    ...staticRoutes.map((route) => ({
      url: `${base}${route.path}`,
      lastModified: validDate,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...services.map((service) => ({
      url: `${base}/services/${service.slug}`,
      lastModified: validDate,
      changeFrequency: "monthly" as const,
      priority: service.featured ? 0.85 : 0.7,
    })),
  ]
}
