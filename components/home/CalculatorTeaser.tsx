"use client"

import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import { Icon } from "@/components/brand/Icons"
import { Magnetic } from "@/components/ui/Magnetic"
import { Reveal } from "@/components/ui/Reveal"

const SAMPLE = {
  service: "Gutter cleaning & repair",
  scope: "150 ft · typical condition",
  median: 380,
  price: 285,
  percent: 25,
  savings: 95,
  items: [
    { label: "Labor", detail: "2.5 hrs on site", amount: 201 },
    { label: "Materials & supplies", detail: "Sealant, hangers, fasteners", amount: 35 },
    { label: "Trip & minimum fee", detail: "Portland metro", amount: 49 },
  ],
}

const BULLETS = [
  "Real Oregon benchmarks, not made-up numbers",
  "Line-by-line breakdown — labor, materials, trip fee",
  "Always 20–30% below the typical median",
  "No account, no phone number, no pressure",
]

export function CalculatorTeaser() {
  const reduce = useReducedMotion()
  const ratio = SAMPLE.price / SAMPLE.median

  return (
    <section className="section-dark grain py-24 sm:py-32" aria-labelledby="calculator-teaser-heading">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(90%_90%_at_100%_0%,rgb(var(--teal)/0.35),transparent_55%),radial-gradient(70%_70%_at_0%_100%,rgb(var(--fir)/0.6),transparent_60%)]" />
        <div className="glow-ember absolute -left-24 top-1/3 h-[26rem] w-[26rem] blur-2xl" />
      </div>

      <div className="container-x relative grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <Reveal>
            <p className="eyebrow flex items-center gap-3">
              <span aria-hidden className="inline-block h-px w-8 bg-ember/70" />
              Instant estimate
            </p>
            <h2 id="calculator-teaser-heading" className="mt-4 text-display-md text-mist">
              Know the price <span className="italic text-ember">before</span> you call.
            </h2>
            <p className="lead mt-5 max-w-lg">
              Answer a few questions about the job, see a transparent range built on real Portland-area pricing — and
              keep 20–30% off the typical median.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {BULLETS.map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-[0.93rem] text-mist/75">
                  <Icon name="check" size={17} className="mt-0.5 shrink-0 text-ember" />
                  {b}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.18} className="mt-9 flex flex-wrap items-center gap-4">
            <Magnetic strength={10}>
              <Link href="/estimate" className="btn btn-ember btn-lg">
                Estimate my job
                <Icon name="arrow-right" size={18} />
              </Link>
            </Magnetic>
            <span className="text-[0.85rem] text-mist/55">
              Takes about <strong className="font-semibold text-mist/80">60 seconds</strong>
            </span>
          </Reveal>
        </div>

        <Reveal delay={0.12} className="lg:col-span-6">
          <div className="relative mx-auto max-w-xl">
            <div aria-hidden className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-ember/20 via-transparent to-teal/25 blur-2xl" />
            <div className="card-dark overflow-hidden !p-0 shadow-lift">
              <div className="flex items-center justify-between gap-4 border-b border-mist/10 px-6 py-4">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-mist/45">Sample estimate</p>
                  <p className="mt-1 font-display text-[1.15rem] font-medium tracking-[-0.015em] text-mist">
                    {SAMPLE.service}
                  </p>
                </div>
                <span className="chip chip-dark shrink-0">Sample</span>
              </div>

              <div className="px-6 pb-6 pt-5">
                <p className="text-[0.82rem] text-mist/55">{SAMPLE.scope}</p>

                {/* Comparison bars — scaleX only */}
                <div className="mt-6 space-y-4">
                  <div>
                    <div className="mb-1.5 flex items-baseline justify-between text-[0.82rem]">
                      <span className="text-mist/60">Typical Oregon median</span>
                      <span className="font-medium tabular-nums text-mist/55 line-through decoration-mist/35">
                        ${SAMPLE.median}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-pill bg-mist/10">
                      <motion.div
                        className="h-full w-full origin-left rounded-pill bg-mist/25"
                        initial={reduce ? false : { scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true, amount: 0.6 }}
                        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-baseline justify-between text-[0.82rem]">
                      <span className="font-medium text-mist">Heart &amp; Hammer</span>
                      <span className="font-display text-[1.45rem] font-semibold leading-none tracking-[-0.02em] text-ember">
                        ${SAMPLE.price}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-pill bg-mist/10">
                      <motion.div
                        className="h-full w-full origin-left rounded-pill bg-gradient-to-r from-ember to-ember-bright"
                        initial={reduce ? false : { scaleX: 0 }}
                        whileInView={{ scaleX: ratio }}
                        viewport={{ once: true, amount: 0.6 }}
                        transition={{ duration: 1.1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <motion.span
                    className="chip chip-ember"
                    initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ type: "spring", stiffness: 380, damping: 22, delay: 0.55 }}
                  >
                    You save ${SAMPLE.savings} · {SAMPLE.percent}% below median
                  </motion.span>
                  <span className="text-[0.72rem] text-mist/40">Illustrative sample numbers</span>
                </div>

                <div className="mt-6 divide-y divide-mist/10 border-t border-mist/10">
                  {SAMPLE.items.map((item) => (
                    <div key={item.label} className="flex items-center justify-between gap-4 py-3">
                      <div>
                        <p className="text-[0.9rem] font-medium text-mist/90">{item.label}</p>
                        <p className="text-[0.76rem] text-mist/45">{item.detail}</p>
                      </div>
                      <span className="font-display text-[1.05rem] font-semibold tabular-nums text-mist">
                        ${item.amount}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-[0.72rem] leading-relaxed text-mist/40">
                  This is an estimate. Final price is confirmed after review.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
