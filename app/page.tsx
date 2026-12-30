import { AboutTeaser } from "@/components/home/AboutTeaser"
import { CalculatorTeaser } from "@/components/home/CalculatorTeaser"
import { FeaturedServices } from "@/components/home/FeaturedServices"
import { FinalCTA } from "@/components/home/FinalCTA"
import { GalleryPreview } from "@/components/home/GalleryPreview"
import { Hero } from "@/components/home/Hero"
import { ScrollStory } from "@/components/home/ScrollStory"
import { Testimonials } from "@/components/home/Testimonials"
import { TrustStrip } from "@/components/home/TrustStrip"
import { JsonLd } from "@/components/seo/JsonLd"
import { tripFeeWaived } from "@/config/pricing"
import { featuredServices } from "@/data/services"
import { buildMetadata, servicesCatalogJsonLd } from "@/lib/seo"

export const metadata = buildMetadata({
  title: "Portland Handyman | Heart & Hammer Handyman Services",
  description: `Portland handyman for repairs, drywall, gutters, TV mounting and more. Instant online estimates, 20–30% below typical Oregon pricing${tripFeeWaived ? " with the trip fee waived" : ""}.`,
  path: "/",
})

export default function HomePage() {
  return (
    <>
      <JsonLd data={servicesCatalogJsonLd(featuredServices)} />
      <Hero />
      <TrustStrip />
      <FeaturedServices />
      <ScrollStory />
      <CalculatorTeaser />
      <GalleryPreview />
      <Testimonials />
      <AboutTeaser />
      <FinalCTA />
    </>
  )
}
