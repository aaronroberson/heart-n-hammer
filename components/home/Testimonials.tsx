import { Icon } from "@/components/brand/Icons"
import { Reveal } from "@/components/ui/Reveal"
import { SectionIntro } from "@/components/ui/PageHero"
import { testimonials } from "@/data/services"

export function Testimonials() {
  return (
    <section className="section-dark grain py-24 sm:py-32" aria-labelledby="testimonials-heading">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(80%_80%_at_0%_0%,rgb(var(--teal)/0.28),transparent_55%)]" />
        <div className="glow-ember absolute -bottom-24 right-0 h-[24rem] w-[24rem] blur-2xl opacity-70" />
      </div>

      <div className="container-x relative">
        <Reveal>
          <SectionIntro
            eyebrow="From the neighborhood"
            title={<span id="testimonials-heading">What Portland neighbors say.</span>}
            description="We'd rather show a handful of real notes than a wall of five-star noise. Here's what early customers have told us."
          />
        </Reveal>

        <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.1} className="relative flex flex-col">
              <Icon name="quote" size={34} className="text-ember/80" />
              <blockquote className="mt-5 flex-1 font-display text-[clamp(1.2rem,1.7vw,1.42rem)] font-normal leading-[1.32] tracking-[-0.015em] text-mist">
                “{t.quote}”
              </blockquote>
              <footer className="mt-7 border-t border-mist/10 pt-5">
                <p className="text-[0.9rem] font-semibold text-mist">{t.name}</p>
                <p className="mt-0.5 text-[0.8rem] text-mist/55">
                  {t.neighborhood} · {t.service}
                </p>
              </footer>
              <span
                aria-hidden
                className="pointer-events-none absolute -top-6 right-0 font-display text-[4.5rem] font-medium leading-none tracking-[-0.06em] text-mist/[0.06]"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
            </Reveal>
          ))}
        </div>

        <p className="mt-10 text-[0.75rem] leading-relaxed text-mist/40">
          * Sample testimonials shown while verified customer reviews are collected. Replace them in
          <code className="mx-1 rounded bg-mist/10 px-1.5 py-0.5 text-mist/60">data/services.ts</code>
          before launch — see README.
        </p>
      </div>
    </section>
  )
}
