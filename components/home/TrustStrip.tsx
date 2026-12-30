"use client"

import { Counter } from "@/components/ui/Counter"
import { Reveal } from "@/components/ui/Reveal"
import { tripFeeWaived } from "@/config/pricing"

function trustItems() {
  return [
    {
      value: "20–30%",
      raw: null,
      label: tripFeeWaived
        ? "below typical Oregon pricing, plus the trip fee waived"
        : "below typical Oregon pricing, baked into every estimate",
    },
    {
      value: "17",
      raw: 17,
      suffix: "",
      label: "handyman services — repairs, installs, carpentry and seasonal work",
    },
    {
      value: "6",
      raw: 6,
      suffix: " days",
      label: "a week, Sunday to Friday, 10 AM – 6 PM Pacific",
    },
    {
      value: "0",
      raw: 0,
      suffix: "",
      label: "surprise invoices — every line item is shown before you book",
    },
  ]
}

export function TrustStrip() {
  const items = trustItems()
  return (
    <section aria-label="Why homeowners choose Heart & Hammer" className="section-light border-b border-ink/10 bg-mist">
      <div className="container-x py-12 sm:py-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {items.map((item, i) => (
            <Reveal
              key={item.label}
              delay={i * 0.07}
              className="relative pl-5 [&:not(:first-child)]:border-l [&:not(:first-child)]:border-ink/10 [&:nth-child(odd)]:border-l-0 [&:nth-child(odd)]:pl-0 sm:pl-6 lg:[&:nth-child(odd)]:border-l lg:[&:nth-child(odd)]:pl-6"
            >
              <p className="font-display text-[clamp(2.4rem,5.2vw,4.3rem)] font-medium leading-[0.9] tracking-[-0.045em] text-ink">
                {item.raw !== null ? (
                  <>
                    <Counter value={item.raw} />
                    {item.suffix ? <span className="text-[0.5em] tracking-normal text-ember-deep">{item.suffix}</span> : null}
                  </>
                ) : (
                  item.value
                )}
              </p>
              <p className="mt-3 max-w-[22ch] text-[0.88rem] leading-relaxed text-stone-dark">{item.label}</p>
              <span aria-hidden className="absolute left-0 top-1 h-2 w-2 -translate-x-1/2 rounded-full bg-ember" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
