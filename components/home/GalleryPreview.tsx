import Image from "next/image"
import Link from "next/link"
import { Icon } from "@/components/brand/Icons"
import { SectionIntro } from "@/components/ui/PageHero"
import { Reveal } from "@/components/ui/Reveal"
import { galleryProjects } from "@/config/gallery"

const PREVIEW = galleryProjects.slice(0, 5)

export function GalleryPreview() {
  return (
    <section className="section-light bg-mist py-24 sm:py-32" aria-labelledby="gallery-preview-heading">
      <div aria-hidden className="deco-lines-dark pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,#000,transparent_70%)]" />
      <div className="container-x relative">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <Reveal>
            <SectionIntro
              tone="light"
              eyebrow="Before & after"
              title={
                <span id="gallery-preview-heading">
                  See the difference. <span className="italic text-ember-deep">No filters.</span>
                </span>
              }
              description="Real scope, real neighborhoods, real repairs. Drag the handle on any project in the full gallery to compare before and after."
            />
          </Reveal>
          <Reveal delay={0.1} className="shrink-0">
            <Link href="/gallery" className="btn btn-outline-dark">
              View all projects
              <Icon name="arrow-right" size={16} />
            </Link>
          </Reveal>
        </div>

        <Reveal delay={0.12} className="relative mt-12">
          <div className="no-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory gap-5 overflow-x-auto px-[var(--gutter)] pb-4">
            {PREVIEW.map((project, i) => (
              <Link
                key={project.id}
                href={`/gallery#${project.id}`}
                className="group relative aspect-[4/3] w-[82%] shrink-0 snap-start overflow-hidden rounded-card bg-ink sm:w-[48%] lg:w-[34%]"
                aria-label={`${project.title} — ${project.neighborhood}. See before and after in the gallery.`}
              >
                <Image
                  src={project.before.src}
                  alt={project.before.alt}
                  fill
                  sizes="(min-width: 1024px) 34vw, (min-width: 640px) 48vw, 82vw"
                  placeholder="blur"
                  blurDataURL={project.before.blurDataURL}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <Image
                  src={project.after.src}
                  alt={project.after.alt}
                  fill
                  sizes="(min-width: 1024px) 34vw, (min-width: 640px) 48vw, 82vw"
                  placeholder="blur"
                  blurDataURL={project.after.blurDataURL}
                  className="object-cover opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/15 to-transparent" />

                <div className="absolute left-4 top-4 flex items-center gap-2">
                  <span className="chip bg-ink/70 text-mist backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-0">
                    Before
                  </span>
                  <span className="chip bg-ember text-ink opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    After
                  </span>
                </div>
                <span className="absolute right-4 top-4 font-display text-[1.6rem] font-medium leading-none tracking-[-0.04em] text-mist/50">
                  {String(i + 1).padStart(2, "0")}
                </span>

                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-ember-bright">
                    {project.categoryLabel} · {project.neighborhood}
                  </p>
                  <p className="mt-1.5 font-display text-[1.3rem] font-medium leading-tight tracking-[-0.02em] text-mist">
                    {project.title}
                  </p>
                  <p className="mt-1 hidden text-[0.8rem] text-mist/65 sm:block">
                    Hover to preview the after — or open the project to drag the slider.
                  </p>
                </div>
              </Link>
            ))}
          </div>
          <p className="mt-2 text-[0.75rem] text-stone-dark/80">
            Stock photos are placeholders shown until real job photos are added (see config/gallery.ts).
          </p>
        </Reveal>
      </div>
    </section>
  )
}
