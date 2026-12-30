import Link from "next/link"
import { Icon } from "@/components/brand/Icons"
import { FinalCTA } from "@/components/home/FinalCTA"
import { JsonLd } from "@/components/seo/JsonLd"
import { Accordion } from "@/components/ui/Accordion"
import { PageHero, SectionIntro } from "@/components/ui/PageHero"
import { Reveal } from "@/components/ui/Reveal"
import { tripFeeWaived } from "@/config/pricing"
import { categoryList, generalFaqs, priceRow, services, tierFromPrice } from "@/data/services"
import { buildMetadata, breadcrumbJsonLd, faqJsonLd, servicesCatalogJsonLd } from "@/lib/seo"
import { formatUsd } from "@/lib/utils"

export const metadata = buildMetadata({
  title: "Handyman Services in Portland, OR | Heart & Hammer",
  description: `17 handyman services in Portland, OR: drywall repair, gutter cleaning, TV mounting, carpentry and more. Estimates 20–30% below the Oregon median${tripFeeWaived ? " with the trip fee waived" : ""}.`,
  path: "/services",
})

export default function ServicesPage() {
  const groups = categoryList()

  return (
    <>
      <JsonLd data={servicesCatalogJsonLd(services)} />
      <JsonLd data={faqJsonLd(generalFaqs)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ])}
      />

      <PageHero
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ]}
        eyebrow="Services · 17 ways to help"
        title={
          <>
            One handyman. <span className="italic text-ember">Seventeen</span> ways to help.
          </>
        }
        description={`From a dripping faucet to a gutter full of fir needles — every job comes with an upfront price, careful work, and 20–30% off the typical Oregon median${tripFeeWaived ? ", with the trip fee waived" : ""}.`}
      >
        <div className="flex flex-wrap gap-2">
          {groups.map(({ category }) => (
            <a
              key={category.slug}
              href={`#${category.slug}`}
              className="chip chip-dark transition-colors hover:border-ember hover:text-ember-bright"
            >
              <Icon name={category.icon} size={13} className="text-ember" />
              {category.name}
            </a>
          ))}
        </div>
      </PageHero>

      <section className="section-light relative bg-mist py-20 sm:py-24" aria-label="All services by category">
        <div aria-hidden="true" className="deco-lines-dark pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,#000,transparent_60%)]" />
        <div className="container-x relative space-y-16 sm:space-y-20">
          {groups.map(({ category, items }, i) => (
            <section
              key={category.slug}
              id={category.slug}
              aria-labelledby={`cat-${category.slug}`}
              className="scroll-mt-28 border-t border-ink/10 pt-14 first:border-t-0 first:pt-0 sm:pt-16"
            >
              <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-4">
                  <div className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)]">
                    <Reveal>
                      <div className="flex items-center gap-3">
                        <span className="font-display text-[3.4rem] font-medium leading-none tracking-[-0.06em] text-ink/15">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="grid h-10 w-10 place-items-center rounded-full border border-ink/12 bg-white/65 text-ember-deep">
                          <Icon name={category.icon} size={19} />
                        </span>
                      </div>
                      <h2 id={`cat-${category.slug}`} className="mt-3 text-display-sm text-ink">
                        {category.name}
                      </h2>
                      <p className="mt-2.5 max-w-sm text-[0.95rem] leading-relaxed text-stone-dark">
                        {category.blurb}
                      </p>
                      <p className="mt-4 text-[0.76rem] font-semibold uppercase tracking-[0.16em] text-ember-deep">
                        {items.length} service{items.length === 1 ? "" : "s"}
                      </p>
                    </Reveal>
                  </div>
                </div>

                <div className="lg:col-span-8">
                  <ul className="divide-y divide-ink/10 border-y border-ink/10">
                    {items.map((service) => {
                      const row = priceRow(service.slug)
                      return (
                        <li key={service.slug} className="group relative">
                          <Reveal y={12}>
                            <div className="grid gap-3 py-5 sm:grid-cols-[1fr_auto] sm:items-start sm:gap-6">
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="font-display text-[clamp(1.2rem,1.9vw,1.45rem)] font-medium leading-tight tracking-[-0.02em] text-ink">
                                    <Link
                                      href={`/services/${service.slug}`}
                                      className="link-wipe after:absolute after:inset-0 after:z-10 group-hover:text-ember-deep"
                                    >
                                      {service.name}
                                    </Link>
                                  </h3>
                                  {service.seasonal ? <span className="chip chip-ember-dark">Seasonal</span> : null}
                                </div>
                                <p className="mt-1.5 max-w-xl text-[0.9rem] leading-relaxed text-stone-dark">
                                  {service.summary}
                                </p>
                              </div>
                              <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-1.5">
                                <span className="font-display text-[1.15rem] font-semibold tabular-nums text-ink">
                                  from {tierFromPrice(service.slug)}
                                </span>
                                <span className="text-[0.76rem] text-stone-dark">
                                  per {row.unit.short} · median {formatUsd(row.median)}
                                </span>
                              </div>
                            </div>
                          </Reveal>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </div>
            </section>
          ))}
        </div>
      </section>

      {/* Mid-page CTA */}
      <section className="section-dark grain relative overflow-hidden py-16 sm:py-20" aria-labelledby="services-cta-heading">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(80%_100%_at_100%_0%,rgb(var(--teal)/0.4),transparent_55%)]" />
          <div className="glow-ember absolute -left-20 bottom-0 h-80 w-80 blur-2xl opacity-70" />
        </div>
        <div className="container-x relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="eyebrow flex items-center gap-3">
              <span aria-hidden="true" className="inline-block h-px w-8 bg-ember/70" />
              Not sure which one?
            </p>
            <h2 id="services-cta-heading" className="mt-3 text-display-sm text-mist">
              Describe it in plain English — we&apos;ll figure out the rest.
            </h2>
            <p className="mt-3 text-[0.98rem] leading-relaxed text-mist/65">
              Run the instant estimator for a real price in about a minute, or send a note and Aaron will tell you
              what it likely needs and what it should cost.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <Link href="/estimate" className="btn btn-ember btn-lg">
              Get an instant estimate
              <Icon name="arrow-right" size={18} />
            </Link>
            <Link href="/contact" className="btn btn-ghost btn-lg">
              Ask a question
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section-light relative bg-mist py-20 sm:py-28" aria-labelledby="services-faq-heading">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <SectionIntro
                tone="light"
                eyebrow="Straight answers"
                title={<span id="services-faq-heading">Questions Portland homeowners ask.</span>}
                description="Pricing, scheduling, and how a job with Heart & Hammer actually goes. Still curious? Call (503) 555-0123."
              />
            </Reveal>
          </div>
          <div className="lg:col-span-8">
            <Accordion items={generalFaqs} variant="light" idPrefix="services-faq" />
          </div>
        </div>
      </section>

      <FinalCTA />
    </>
  )
}
