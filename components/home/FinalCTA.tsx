import Link from "next/link"
import { Icon } from "@/components/brand/Icons"
import { LogoMark } from "@/components/brand/Logo"
import { Magnetic } from "@/components/ui/Magnetic"
import { Reveal } from "@/components/ui/Reveal"
import { site } from "@/config/site"

export function FinalCTA() {
  return (
    <section className="section-dark grain py-24 sm:py-32" aria-labelledby="final-cta-heading">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(80%_100%_at_50%_100%,rgb(var(--fir)/0.9),transparent_65%)]" />
        <div className="glow-ember absolute left-1/2 top-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 blur-2xl opacity-80" />
        <div className="deco-lines absolute inset-0 opacity-40 [mask-image:linear-gradient(to_top,#000,transparent_80%)]" />
        <LogoMark
          size={560}
          animate={false}
          title={null}
          hammerVariant="framing"
          className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 text-mist/[0.035] lg:block"
        />
      </div>

      <div className="container-x relative text-center">
        <Reveal>
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-white/10 text-green-400">
            <LogoMark size={34} animate title={null} className="opacity-10" />
          </span>
          <h2 id="final-cta-heading" className="mx-auto mt-7 max-w-4xl text-display text-mist">
            <span className="opacity-75">Let&apos;s fix it.</span> <span className="italic text-white">Properly.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-body-lg text-mist/70">
            Get an honest price in about a minute, or call and tell me what's going on. Either way, you'll know exactly
            where you stand.
          </p>
        </Reveal>

        <Reveal delay={0.12} className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Magnetic strength={10}>
            <Link href="/estimate" className="btn btn-ember btn-lg">
              Get an instant estimate
              <Icon name="arrow-right" size={18} />
            </Link>
          </Magnetic>
          <Magnetic strength={8}>
            <a href={`tel:${site.ownerPhoneHref}`} className="btn btn-ghost btn-lg">
              <Icon name="phone" size={17} />
              {site.ownerPhone}
            </a>
          </Magnetic>
        </Reveal>

        <Reveal delay={0.2}>
          <p className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[0.83rem] text-mist/50">
            <span>{site.hours.daysShort} · {site.hours.display} Pacific</span>
            <span aria-hidden className="h-1 w-1 rounded-full bg-mist/25" />
            <span>{site.serviceArea.short}</span>
            <span aria-hidden className="h-1 w-1 rounded-full bg-mist/25" />
            <span>Licensed · Insured · Bonded</span>
          </p>
        </Reveal>
      </div>
    </section>
  )
}
