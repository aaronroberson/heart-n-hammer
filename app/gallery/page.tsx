import { GalleryClient } from "@/components/gallery/GalleryClient"
import { FinalCTA } from "@/components/home/FinalCTA"
import { JsonLd } from "@/components/seo/JsonLd"
import { PageHero } from "@/components/ui/PageHero"
import { galleryProjects } from "@/config/gallery"
import { absoluteUrl, breadcrumbJsonLd, buildMetadata } from "@/lib/seo"

export const metadata = buildMetadata({
  title: "Before & After Gallery | Heart & Hammer Handyman",
  description:
    "Before-and-after home repair projects across Portland — drywall, carpentry, exterior fixes, fixtures and more. Drag any photo to compare the work.",
  path: "/gallery",
})

const galleryJsonLd = {
  "@context": "https://schema.org",
  "@type": "ImageGallery",
  name: "Heart & Hammer before-and-after project gallery",
  description:
    "Before-and-after home repair and improvement projects completed by Heart & Hammer Handyman Services across Portland, Oregon.",
  url: absoluteUrl("/gallery"),
  image: galleryProjects.slice(0, 12).map((p) => ({
    "@type": "ImageObject",
    contentUrl: absoluteUrl(p.after.src),
    name: p.title,
    description: `${p.categoryLabel} in ${p.neighborhood}, Portland — ${p.task}.`,
    caption: p.title,
    width: p.after.width,
    height: p.after.height,
  })),
}

export default function GalleryPage() {
  return (
    <>
      <JsonLd data={galleryJsonLd} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Gallery", path: "/gallery" },
        ])}
      />

      <PageHero
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Gallery", path: "/gallery" },
        ]}
        eyebrow="Before & after · 12 projects"
        title={
          <>
            See the difference. <span className="italic text-ember">No filters.</span>
          </>
        }
        description="Real scopes, real neighborhoods, real repairs. Drag the copper handle to compare before and after — or open any project fullscreen and swipe through the lot."
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip chip-dark">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-ember" />
            Drag the handle on any card
          </span>
          <span className="chip chip-dark text-mist/60">Royalty-free placeholder photos — flagged in config/gallery.ts</span>
        </div>
      </PageHero>

      <div className="section-dark relative">
        <GalleryClient />
      </div>

      <FinalCTA />
    </>
  )
}
