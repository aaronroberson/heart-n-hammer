import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ServiceViewTracker } from "@/components/analytics/ServiceViewTracker"
import { Icon } from "@/components/brand/Icons"
import { FinalCTA } from "@/components/home/FinalCTA"
import { JsonLd } from "@/components/seo/JsonLd"
import { Accordion } from "@/components/ui/Accordion"
import { Magnetic } from "@/components/ui/Magnetic"
import { Reveal } from "@/components/ui/Reveal"
import { Tooltip } from "@/components/ui/Tooltip"
import { tripFeeWaived } from "@/config/pricing"
import {
  categories,
  fromPrice,
  priceRow,
  pricing,
  relatedServices,
  serviceMetaDescription,
  services,
  servicesBySlug,
  tierFromPrice,
} from "@/data/services"
import { img } from "@/lib/images"
import { breadcrumbJsonLd, buildMetadata, faqJsonLd, serviceJsonLd } from "@/lib/seo"
import { formatUsd } from "@/lib/utils"

interface ServicePageProps {
  params: Promise<{ slug: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }))
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params
  const service = servicesBySlug[slug]
  if (!service) return {}
  return buildMetadata({
    title: service.metaTitle,
    description: serviceMetaDescription(service),
    path: `/services/${service.slug}`,
  })
}

function pricingUpdatedLabel(): string {
  const d = new Date(`${pricing.meta.updated}-01T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return pricing.meta.updated
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })
}

export default async function ServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params
  const service = servicesBySlug[slug]
  if (!service) notFound()

  const row = priceRow(service.slug)
  const category = categories.find((c) => c.slug === service.category)
  const from = tierFromPrice(service.slug)
  const related = relatedServices(service.slug, 3)
  const imageName = service.image.src.replace("/images/", "").replace(/\.(jpg|jpeg|png|webp)$/i, "")
  const heroImage = img(imageName)
  const updatedLabel = pricingUpdatedLabel()

  return (
    <>
      <JsonLd data={serviceJsonLd(service)} />
      <JsonLd data={faqJsonLd(service.faqs)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: service.name, path: `/services/${service.slug}` },
        ])}
      />
      <ServiceViewTracker slug={service.slug} category={service.category} />

      {/* ------------------------------------------------------------------ */}
      {/* Hero                                                                */}
      {/* ------------------------------------------------------------------ */}
      <section
        className="section-dark grain relative overflow-hidden pb-16 pt-[calc(var(--nav-h)+2.25rem)] sm:pb-24 sm:pt-[calc(var(--nav-h)+3rem)]"
        aria-labelledby="service-heading"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(85%_80%_at_100%_0%,rgb(var(--teal)/0.42),transparent_55%),radial-gradient(70%_70%_at_0%_100%,rgb(var(--fir)/0.55),transparent_60%)]" />
          <div className="deco-lines absolute inset-0 opacity-45 [mask-image:linear-gradient(to_bottom,#000,transparent_75%)]" />
          <div className="glow-ember absolute -left-24 top-1/3 h-[24rem] w-[24rem] blur-2xl opacity-70" />
        </div>

        <div className="container-x relative">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[0.78rem] text-mist/50">
            <Link href="/" className="transition-colors hover:text-ember-bright">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/services" className="transition-colors hover:text-ember-bright">
              Services
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="text-mist/80">
              {service.shortName}
            </span>
          </nav>

          <div className="mt-8 grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                {category ? (
                  <Link
                    href={`/services#${category.slug}`}
                    className="chip chip-dark transition-colors hover:border-ember hover:text-ember-bright"
                  >
                    <Icon name={category.icon} size={13} className="text-ember" />
                    {category.name}
                  </Link>
                ) : null}
                {service.seasonal ? (
                  <span className="chip chip-ember">
                    <Icon name="spark" size={11} />
                    Seasonal pick
                  </span>
                ) : null}
              </div>

              <h1 id="service-heading" className="mt-5 text-display-lg text-mist">
                {service.name}
              </h1>

              <p className="lead mt-6 max-w-xl">{service.summary}</p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Magnetic strength={10}>
                  <Link href={`/estimate?service=${service.slug}`} className="btn btn-ember btn-lg">
                    Price my job
                    <Icon name="arrow-right" size={18} />
                  </Link>
                </Magnetic>
                <Magnetic strength={8}>
                  <Link href={`/contact?service=${service.slug}`} className="btn btn-ghost btn-lg">
                    Ask a question
                  </Link>
                </Magnetic>
              </div>

              <dl className="mt-9 flex flex-wrap gap-x-8 gap-y-3 border-t border-mist/10 pt-6 text-[0.84rem]">
                <div>
                  <dt className="text-mist/45">Heart &amp; Hammer from</dt>
                  <dd className="mt-0.5 font-display text-[1.5rem] font-semibold leading-none tracking-[-0.02em] text-ember">
                    {from}
                  </dd>
                </div>
                <div>
                  <dt className="text-mist/45">Typical Oregon median</dt>
                  <dd className="mt-0.5 font-display text-[1.5rem] font-medium leading-none tracking-[-0.02em] text-mist/55 line-through decoration-mist/35">
                    {formatUsd(row.median)}
                  </dd>
                </div>
                <div>
                  <dt className="text-mist/45">Priced per</dt>
                  <dd className="mt-1 text-[0.92rem] font-medium text-mist/85">{row.unit.label}</dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-5">
              <Reveal y={20} className="relative mx-auto max-w-lg">
                <div aria-hidden="true" className="absolute -inset-4 -z-10 rounded-[2.4rem] bg-gradient-to-br from-ember/25 via-transparent to-teal/25 blur-2xl" />
                <div className="relative aspect-[4/3] overflow-hidden rounded-[1.8rem] border border-mist/10 bg-ink shadow-lift">
                  <Image
                    src={heroImage.src}
                    alt={service.image.alt}
                    fill
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    placeholder="blur"
                    blurDataURL={heroImage.blurDataURL}
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                    <div>
                      <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-ember-bright">
                        Every job, same promise
                      </p>
                      <p className="mt-1 font-display text-[1.28rem] font-medium leading-tight tracking-[-0.02em] text-mist">
                        20–30% below the Oregon median{tripFeeWaived ? ", trip fee waived." : "."}
                      </p>
                    </div>
                    <Tooltip
                      content={
                        <>
                          <strong className="block text-mist">How the discount works</strong>
                          <span className="mt-1 block text-mist/70">
                            We benchmark Portland-area pricing, then take 20–30% off the median — more off for
                            straightforward jobs, less for complex ones. Never outside that band.
                            {tripFeeWaived
                              ? " Right now the trip fee is waived on top of that and taken off your total."
                              : ""}
                          </span>
                        </>
                      }
                      placement="top"
                    >
                      <button
                        type="button"
                        aria-label="How the 20–30% below median pricing works"
                        className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-mist/20 bg-ink/60 text-mist backdrop-blur transition-colors hover:border-ember hover:text-ember-bright"
                      >
                        <Icon name="info" size={15} />
                      </button>
                    </Tooltip>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* What's included                                                     */}
      {/* ------------------------------------------------------------------ */}
      <section className="section-light relative bg-mist py-20 sm:py-28" aria-labelledby="service-includes-heading">
        <div
          aria-hidden="true"
          className="deco-lines-dark pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,#000,transparent_65%)]"
        />
        <div className="container-x relative grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)]">
              <Reveal>
                <p className="eyebrow eyebrow-dark flex items-center gap-3">
                  <span aria-hidden="true" className="inline-block h-px w-8 bg-ember-deep/70" />
                  What the job involves
                </p>
                <h2 id="service-includes-heading" className="mt-4 text-display-md text-ink">
                  Done properly, from first look to final clean-up.
                </h2>
                <p className="mt-6 text-body-lg text-stone-dark">{service.intro}</p>
              </Reveal>

              <Reveal delay={0.1} className="mt-8 rounded-2xl border border-ink/10 bg-white/65 p-5">
                <p className="flex items-center gap-2 text-[0.74rem] font-semibold uppercase tracking-[0.16em] text-ember-deep">
                  <Icon name="pin" size={14} />
                  Local note
                </p>
                <p className="mt-2 text-[0.92rem] leading-relaxed text-stone-dark">{service.localNote}</p>
              </Reveal>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Reveal>
              <h3 className="text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-stone-dark">
                What&apos;s included
              </h3>
              <ol className="mt-4 divide-y divide-ink/10 border-y border-ink/10">
                {service.includes.map((item, i) => (
                  <li key={item} className="flex items-start gap-4 py-4">
                    <span className="mt-0.5 w-7 shrink-0 text-[0.72rem] font-semibold tracking-[0.14em] text-ember-deep">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 text-[0.98rem] leading-relaxed text-ink/85">{item}</span>
                    <Icon name="check" size={17} className="mt-1 shrink-0 text-ember-deep" />
                  </li>
                ))}
              </ol>
            </Reveal>

            <Reveal delay={0.1} className="mt-10">
              <h3 className="text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-stone-dark">
                Typical jobs
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {service.typicalJobs.map((job) => (
                  <span key={job} className="chip chip-light">
                    {job}
                  </span>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Pricing                                                             */}
      {/* ------------------------------------------------------------------ */}
      <section
        className="section-dark grain relative overflow-hidden py-20 sm:py-28"
        aria-labelledby="service-pricing-heading"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(80%_90%_at_0%_100%,rgb(var(--teal)/0.32),transparent_55%)]" />
          <div className="glow-ember absolute -right-20 top-10 h-[24rem] w-[24rem] blur-2xl opacity-70" />
        </div>

        <div className="container-x relative grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <Reveal>
              <p className="eyebrow flex items-center gap-3">
                <span aria-hidden="true" className="inline-block h-px w-8 bg-ember/70" />
                Transparent pricing
              </p>
              <h2 id="service-pricing-heading" className="mt-4 text-display-md text-mist">
                What it costs in Portland.
              </h2>
              <p className="lead mt-5 max-w-lg">
                Start from real {pricing.meta.region} benchmarks, then take 20–30% off the median
                {tripFeeWaived ? ", and we're waiving the trip fee on top" : ""}. Every estimate shows the labor,
                materials and {tripFeeWaived ? "waived trip fee" : "trip fee"} that add up to your price.
              </p>

              <ul className="mt-8 space-y-3.5">
                {[
                  `Itemized breakdown — labor, materials and ${tripFeeWaived ? "waived trip fee" : "trip fee"}`,
                  "More off for straightforward jobs, less for complex ones",
                  tripFeeWaived
                    ? "Always inside the 20–30% band, plus the trip fee waived"
                    : "Always inside the 20–30% band, never outside it",
                  "Final price confirmed after we review the details",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[0.95rem] text-mist/75">
                    <Icon name="check" size={17} className="mt-0.5 shrink-0 text-ember" />
                    {item}
                  </li>
                ))}
              </ul>

              <p className="mt-8 max-w-lg text-[0.78rem] leading-relaxed text-mist/45">
                Benchmarks last reviewed {updatedLabel} · {pricing.meta.region}. {pricing.meta.note}
              </p>
            </Reveal>
          </div>

          <div className="lg:col-span-6">
            <Reveal delay={0.1}>
              <div className="card-dark overflow-hidden !p-0 shadow-lift">
                <div className="flex items-center justify-between gap-4 border-b border-mist/10 px-6 py-4">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-mist/45">
                    {service.shortName} · price snapshot
                  </p>
                  <span className="chip chip-dark">Portland metro</span>
                </div>

                <div className="px-6 py-6">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-[0.78rem] text-mist/55">Typical Oregon median</p>
                      <p className="mt-1 font-display text-[2.2rem] font-medium leading-none tracking-[-0.03em] text-mist/50 line-through decoration-mist/35">
                        {formatUsd(row.median)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[0.78rem] text-ember-bright">Heart &amp; Hammer from</p>
                      <p className="mt-1 font-display text-[2.6rem] font-semibold leading-none tracking-[-0.035em] text-ember">
                        {from}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 h-2.5 w-full overflow-hidden rounded-pill bg-mist/10" aria-hidden="true">
                    <div className="relative h-full w-full">
                      <span className="absolute inset-y-0 left-0 w-full rounded-pill bg-mist/20" />
                      <span
                        className="absolute inset-y-0 left-0 rounded-pill bg-gradient-to-r from-ember to-ember-bright"
                        style={{
                          width: `${Math.max(20, Math.round((fromPrice(service.slug) / row.median) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>

                  <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-mist/10 pt-5 text-[0.85rem]">
                    <div>
                      <dt className="text-mist/45">Typical benchmark range</dt>
                      <dd className="mt-1 font-medium text-mist">
                        {formatUsd(row.medianLow)} – {formatUsd(row.medianHigh)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-mist/45">Priced per</dt>
                      <dd className="mt-1 font-medium text-mist">{row.unit.label}</dd>
                    </div>
                  </dl>

                  <p className="mt-5 rounded-xl border border-mist/10 bg-mist/[0.03] p-4 text-[0.86rem] leading-relaxed text-mist/65">
                    {row.scopeNote} Most {service.shortName.toLowerCase()} jobs start around{" "}
                    <strong className="font-semibold text-mist">
                      {row.unit.default} {row.unit.short}
                    </strong>
                    .
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <Magnetic strength={8}>
                      <Link href={`/estimate?service=${service.slug}`} className="btn btn-ember">
                        Get my exact price
                        <Icon name="arrow-right" size={16} />
                      </Link>
                    </Magnetic>
                    <a href="tel:+15035550123" className="link-wipe text-[0.88rem] font-medium text-mist/75 hover:text-ember-bright">
                      or call (503) 555-0123
                    </a>
                  </div>
                  <p className="mt-4 text-[0.72rem] leading-relaxed text-mist/40">
                    This is an estimate. Final price is confirmed after review.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* FAQ + related                                                       */}
      {/* ------------------------------------------------------------------ */}
      <section className="section-light relative bg-mist py-20 sm:py-28" aria-labelledby="service-faq-heading">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4">
            <Reveal>
              <p className="eyebrow eyebrow-dark flex items-center gap-3">
                <span aria-hidden="true" className="inline-block h-px w-8 bg-ember-deep/70" />
                {service.shortName} questions
              </p>
              <h2 id="service-faq-heading" className="mt-4 text-display-sm text-ink">
                Good to know before you book.
              </h2>
              <p className="mt-4 text-[0.95rem] leading-relaxed text-stone-dark">
                Something not covered here?{" "}
                <Link href={`/contact?service=${service.slug}`} className="link-wipe font-semibold text-ember-deep">
                  Send a note
                </Link>{" "}
                or call{" "}
                <a href="tel:+15035550123" className="link-wipe font-semibold text-ember-deep">
                  (503) 555-0123
                </a>
                .
              </p>
            </Reveal>
          </div>
          <div className="lg:col-span-8">
            <Accordion items={service.faqs} variant="light" idPrefix={`faq-${service.slug}`} />
          </div>
        </div>

        <div className="container-x relative mt-20 sm:mt-24">
          <div className="flex flex-col gap-4 border-t border-ink/10 pt-10 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow eyebrow-dark">While you&apos;re here</p>
              <h2 className="mt-2 text-display-sm text-ink">Related help around the house.</h2>
            </div>
            <Link href="/services" className="btn btn-outline-dark shrink-0">
              All services
              <Icon name="arrow-right" size={16} />
            </Link>
          </div>

          <ul className="mt-8 grid gap-4 sm:grid-cols-3">
            {related.map((item, i) => {
              const r = priceRow(item.slug)
              return (
                <li key={item.slug} className="group relative">
                  <Reveal delay={i * 0.06} y={14}>
                    <div className="rim-card h-full rounded-2xl border border-ink/10 bg-white/70 p-5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="grid h-9 w-9 place-items-center rounded-full border border-ink/10 bg-mist text-ember-deep">
                          <Icon name={item.icon} size={17} />
                        </span>
                        {item.seasonal ? <span className="chip chip-ember-dark">Seasonal</span> : null}
                      </div>
                      <h3 className="mt-4 font-display text-[1.25rem] font-medium leading-tight tracking-[-0.02em] text-ink">
                        <Link
                          href={`/services/${item.slug}`}
                          className="link-wipe after:absolute after:inset-0 after:z-10"
                        >
                          {item.name}
                        </Link>
                      </h3>
                      <p className="mt-2 text-[0.86rem] leading-relaxed text-stone-dark">{item.cardBenefit}</p>
                      <p className="mt-4 flex items-center justify-between text-[0.8rem] font-semibold text-ink">
                        <span>from {tierFromPrice(item.slug)}</span>
                        <span className="flex items-center gap-1 font-medium text-stone-dark">
                          <span className="line-through decoration-stone-dark/50">{formatUsd(r.median)}</span>
                          <Icon name="arrow-up-right" size={13} className="text-ember-deep" />
                        </span>
                      </p>
                    </div>
                  </Reveal>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <FinalCTA />
    </>
  )
}
