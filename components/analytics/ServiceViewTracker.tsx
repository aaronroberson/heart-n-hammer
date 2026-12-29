"use client"

import { useEffect } from "react"
import { track } from "@/lib/analytics"

/** Fires a GA4 `service_viewed` event once when a service landing page loads. */
export function ServiceViewTracker({ slug, category }: { slug: string; category: string }) {
  useEffect(() => {
    track("service_viewed", { service: slug, category })
  }, [slug, category])
  return null
}
