"use client"

import { useEffect, useRef } from "react"
import Script from "next/script"
import { usePathname } from "next/navigation"

/**
 * GA4 loader. Only active when NEXT_PUBLIC_GA_ID is set.
 * Conversion events are fired with `track()` from lib/analytics.ts.
 */
export function GoogleAnalytics() {
  const gaId = process.env.NEXT_PUBLIC_GA_ID
  const pathname = usePathname()
  const first = useRef(true)

  useEffect(() => {
    if (!gaId) return
    if (first.current) {
      first.current = false
      return
    }
    if (typeof window.gtag === "function") {
      window.gtag("config", gaId, { page_path: pathname })
    }
  }, [pathname, gaId])

  if (!gaId) return null

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          window.gtag = function(){ window.dataLayer.push(arguments); };
          window.gtag('js', new Date());
          window.gtag('config', '${gaId}', { send_page_view: true });
        `}
      </Script>
    </>
  )
}
