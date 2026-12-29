import Image from "next/image"
import Link from "next/link"
import { Icon } from "@/components/brand/Icons"
import { Reveal } from "@/components/ui/Reveal"
import { img } from "@/lib/images"

export function AboutTeaser() {
  const portrait = img("owner-portrait")

  return (
    <section className="section-light bg-mist py-24 sm:py-32" aria-labelledby="about-teaser-heading">
      <div className="container-x relative grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <div className="relative mx-auto max-w-md">
            <div aria-hidden className="absolute -inset-3 -z-10 rounded-[2.2rem] border border-ink/10" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.8rem] bg-ink shadow-lift">
              <Image
                src={portrait.src}
                alt="Aaron Roberson, owner of Heart & Hammer Handyman Services, at work in Portland"
                fill
                sizes="(min-width: 1024px) 36vw, 90vw"
                placeholder="blur"
                blurDataURL={portrait.blurDataURL}
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="font-display text-[1.5rem] font-medium leading-none tracking-[-0.02em] text-mist">
                  Aaron Roberson
                </p>
                <p className="mt-2 text-[0.8rem] font-medium uppercase tracking-[0.16em] text-ember-bright">
                  Owner · Craftsman · Portland native
                </p>
              </div>
            </div>
            <div className="absolute -right-4 -top-4 rotate-3 rounded-2xl border border-ember/40 bg-ink px-4 py-3 text-mist shadow-lift sm:-right-8">
              <p className="font-display text-[1.6rem] font-semibold leading-none tracking-[-0.03em] text-ember">17</p>
              <p className="mt-1 text-[0.68rem] uppercase tracking-[0.16em] text-mist/60">things we fix</p>
            </div>
          </div>
        </Reveal>

        <div className="lg:col-span-7">
          <Reveal>
            <p className="eyebrow eyebrow-dark flex items-center gap-3">
              <span aria-hidden className="inline-block h-px w-8 bg-ember-deep/70" />
              The hands behind the hammer
            </p>
            <h2 id="about-teaser-heading" className="mt-4 text-display-md text-ink">
              I fix homes the way I'd want <span className="italic text-ember-deep">mine</span> fixed.
            </h2>
            <p className="mt-6 text-body-lg text-stone-dark">
              Hi, I'm Aaron. I grew up in Portland, bought my first fixer-upper in my twenties, and learned that the
              difference between a repair that lasts and one that doesn't is usually twenty minutes of care.
            </p>
            <p className="mt-4 text-[1rem] leading-relaxed text-stone-dark">
              Heart &amp; Hammer is small on purpose: you call, I answer; I quote it, I do the work. No call centers, no
              rotating crews, no surprise line items. Just a neighbor who's good with his hands and honest about what
              your home actually needs.
            </p>
          </Reveal>

          <Reveal delay={0.12} className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              { icon: "heart" as const, title: "Straight answers", body: "If it's not worth fixing, I'll tell you before you spend a dime." },
              { icon: "hammer" as const, title: "Real craftsmanship", body: "Level, square, sealed and finished — checked before I pack up." },
              { icon: "clock" as const, title: "Shows up when he says", body: "Mon–Sat, 10 to 6, with a text when I'm on the way." },
              { icon: "shield" as const, title: "Clean and careful", body: "Drop cloths, shoes off, dust vacuumed, tools gone." },
            ].map((v) => (
              <div key={v.title} className="rounded-2xl border border-ink/10 bg-white/60 p-4">
                <p className="flex items-center gap-2.5 text-[0.92rem] font-semibold text-ink">
                  <Icon name={v.icon} size={17} className="text-ember-deep" />
                  {v.title}
                </p>
                <p className="mt-1.5 text-[0.85rem] leading-relaxed text-stone-dark">{v.body}</p>
              </div>
            ))}
          </Reveal>

          <Reveal delay={0.18} className="mt-9">
            <Link href="/about" className="btn btn-outline-dark">
              More about Aaron
              <Icon name="arrow-right" size={16} />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
