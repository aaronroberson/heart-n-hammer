"use client"

import Link from "next/link"
import { Icon } from "@/components/brand/Icons"
import { Reveal } from "@/components/ui/Reveal"
import { Magnetic } from "@/components/ui/Magnetic"
import { Tooltip } from "@/components/ui/Tooltip"
import { tripFeeWaived } from "@/config/pricing"
import { featuredServices, priceRow, tierFromPrice, categories } from "@/data/services"
import { formatUsd } from "@/lib/utils"

function categoryLabel(slug: string): string {
  return categories.find((c) => c.slug === slug)?.name ?? slug
}

export function FeaturedServices() {
  return (
    <section className="section-dark grain py-24 sm:py-32" aria-labelledby="featured-heading">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="deco-lines absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,#000,transparent_75%)]" />
        <div className="glow-teal absolute -right-32 top-10 h-[30rem] w-[30rem] blur-2xl" />
      </div>

      <div className="container-x relative grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--nav-h)+3rem)]">
            <Reveal>
              <p className="eyebrow flex items-center gap-3">
                <span aria-hidden className="inline-block h-px w-8 bg-ember/70" />
                What we fix
              </p>
              <h2 id="featured-heading" className="mt-4 text-display-md text-mist">
                One call for the whole list.
              </h2>
              <p className="lead mt-5 max-w-md">
                The jobs that pile up on every Portland home — the leaky faucet, the wall that needs patching, the
                gutters before the rains. Pick one and see a real price in about a minute.
              </p>
            </Reveal>

            <Reveal delay={0.12} className="mt-8 hidden rounded-card border border-mist/10 bg-mist/[0.03] p-6 lg:block">
              <p className="flex items-start gap-3 text-[0.9rem] leading-relaxed text-mist/70">
                <Icon name="shield" size={20} className="mt-0.5 shrink-0 text-ember" />
                <span>
                  Prices on this page start from <strong className="font-semibold text-mist">real Oregon benchmarks</strong>,
                  then come down 20–30%{tripFeeWaived ? ", with the trip fee waived on top" : ""}. No made-up “from”
                  prices, no bait-and-switch.
                </span>
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Magnetic strength={8}>
                  <Link href="/services" className="btn btn-ember">
                    All 17 services
                    <Icon name="arrow-right" size={16} />
                  </Link>
                </Magnetic>
                <Link href="/estimate" className="link-wipe text-[0.9rem] font-medium text-mist/75 hover:text-ember-bright">
                  Or get an instant estimate
                </Link>
              </div>
            </Reveal>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ul className="border-t border-mist/10">
            {featuredServices.map((service, i) => {
              const row = priceRow(service.slug)
              const from = tierFromPrice(service.slug)
              return (
                <Reveal key={service.slug} delay={Math.min(i * 0.04, 0.24)} y={18}>
                  <li className="group relative border-b border-mist/10">
                    <div className="relative flex items-start gap-4 py-6 transition-colors duration-500 sm:gap-6">
                      <span className="hidden w-9 shrink-0 pt-2 font-sans text-[0.72rem] font-semibold tracking-[0.18em] text-mist/35 transition-colors duration-300 group-hover:text-ember sm:block">
                        {String(i + 1).padStart(2, "0")}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-mist/45">
                            {categoryLabel(service.category)}
                          </span>
                          {service.seasonal ? (
                            <span className="chip chip-ember">
                              <Icon name="spark" size={11} />
                              Seasonal
                            </span>
                          ) : null}
                        </div>

                        <h3 className="mt-2 font-display text-[clamp(1.35rem,2.4vw,1.95rem)] font-medium leading-[1.05] tracking-[-0.025em]">
                          <Link
                            href={`/services/${service.slug}`}
                            className="link-wipe text-mist transition-colors after:absolute after:inset-0 after:z-0 hover:text-ember-bright"
                          >
                            {service.name}
                          </Link>
                        </h3>
                        <p className="mt-2 max-w-lg text-[0.95rem] leading-relaxed text-mist/65">{service.cardBenefit}</p>
                      </div>

                      <div className="relative z-10 flex shrink-0 flex-col items-end gap-2 pt-1">
                        <Tooltip
                          content={
                            <>
                              <strong className="block text-mist">From {from}</strong>
                              <span className="mt-1 block text-mist/70">
                                A small, simple {row.unit.short === "ft" ? "run" : "job"} starts here. Typical Oregon
                                median is {formatUsd(row.median)} — your exact price is always 20–30% below it
                                {tripFeeWaived ? ", before the trip fee is waived" : ""}.
                              </span>
                            </>
                          }
                          placement="left"
                        >
                          <button
                            type="button"
                            aria-label={`How the ${service.name} starting price is calculated`}
                            className="chip chip-dark relative z-10 whitespace-nowrap transition-colors hover:border-ember hover:text-ember-bright"
                          >
                            from {from}
                            <Icon name="info" size={12} />
                          </button>
                        </Tooltip>
                        <Link
                          href={`/services/${service.slug}`}
                          tabIndex={-1}
                          aria-hidden="true"
                          className="inline-flex items-center gap-1 text-[0.8rem] font-medium text-mist/45 transition-colors group-hover:text-ember"
                        >
                          Details
                          <Icon
                            name="arrow-up-right"
                            size={14}
                            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          />
                        </Link>
                      </div>
                    </div>
                  </li>
                </Reveal>
              )
            })}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-4 lg:hidden">
            <Link href="/services" className="btn btn-ember">
              All 17 services
              <Icon name="arrow-right" size={16} />
            </Link>
            <Link href="/estimate" className="link-wipe text-[0.9rem] font-medium text-mist/75 hover:text-ember-bright">
              Instant estimate
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
