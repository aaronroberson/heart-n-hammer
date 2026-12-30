import Image from "next/image"
import Link from "next/link"
import { Icon } from "@/components/brand/Icons"
import { FinalCTA } from "@/components/home/FinalCTA"
import { JsonLd } from "@/components/seo/JsonLd"
import { PageHero } from "@/components/ui/PageHero"
import { Reveal } from "@/components/ui/Reveal"
import { tripFeeWaived } from "@/config/pricing"
import { site } from "@/config/site"
import { values } from "@/data/services"
import { img } from "@/lib/images"
import { absoluteUrl, breadcrumbJsonLd, buildMetadata } from "@/lib/seo"

export const metadata = buildMetadata({
  title: "About Aaron Roberson | Heart & Hammer Handyman",
  description: `Meet Aaron Roberson, the Portland craftsman behind Heart & Hammer — straight answers, careful work, and upfront pricing 20–30% below the Oregon median${tripFeeWaived ? " with the trip fee waived" : ""}.`,
  path: "/about",
})

const PROCESS = [
  {
    n: "01",
    title: "You tell me what's going on",
    body: "Use the instant estimator or send a note. Photos help, but plain English works great — a dripping pipe, a door that sticks, a wall that needs patching.",
  },
  {
    n: "02",
    title: "You get a straight price",
    body: `An itemized estimate in about a minute — labor, materials and ${tripFeeWaived ? "a waived trip fee" : "trip fee"} — always 20–30% below the typical Oregon median. No account, no phone call required.`,
  },
  {
    n: "03",
    title: "We pick a time that works",
    body: "Book online in 30-minute windows, Sunday to Friday, 10 to 6 Pacific. You'll get a confirmation email and a calendar file for the visit.",
  },
  {
    n: "04",
    title: "I show up and fix it",
    body: "On time, with a text when I'm on the way. Drop cloths down, dust vacuumed, tools gone — and the price we agreed on.",
  },
]

const aboutJsonLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "About Heart & Hammer Handyman Services",
  url: absoluteUrl("/about"),
  description:
    "The story, values and process behind Heart & Hammer Handyman Services in Portland, Oregon.",
  mainEntity: {
    "@type": "Person",
    name: site.ownerName,
    jobTitle: "Owner & Craftsman",
    worksFor: { "@id": `${site.url}/#business` },
    address: { "@type": "PostalAddress", addressLocality: site.address.locality, addressRegion: site.address.region, addressCountry: "US" },
  },
}

export default function AboutPage() {
  const portrait = img("owner-portrait")
  const detailPhoto = img("cta-craftsman")

  return (
    <>
      <JsonLd data={aboutJsonLd} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />

      <PageHero
        crumbs={[
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ]}
        eyebrow="About Heart & Hammer"
        title={
          <>
            Small on purpose. <span className="italic text-ember">Careful</span> by habit.
          </>
        }
        description="Heart & Hammer is one Portland craftsman who answers his own phone, quotes the price up front, and finishes the job like it's his own home."
      />

      {/* Story */}
      <section className="section-light relative bg-mist py-20 sm:py-28" aria-labelledby="story-heading">
        <div
          aria-hidden="true"
          className="deco-lines-dark pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,#000,transparent_65%)]"
        />
        <div className="container-x relative grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)]">
              <Reveal className="relative mx-auto max-w-md">
                <div aria-hidden="true" className="absolute -inset-3 -z-10 rounded-[2.2rem] border border-ink/10" />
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
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <p className="font-display text-[1.6rem] font-medium leading-none tracking-[-0.02em] text-mist">
                      Aaron Roberson
                    </p>
                    <p className="mt-2 text-[0.78rem] font-medium uppercase tracking-[0.16em] text-ember-bright">
                      Owner · Craftsman · Portland native
                    </p>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={0.12} className="mx-auto mt-8 grid max-w-md grid-cols-3 gap-3">
                {[
                  { value: "17", label: "services" },
                  { value: "6", label: "days a week" },
                  { value: "20–30%", label: tripFeeWaived ? "below median + waived trip fee" : "below median" },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-2xl border border-ink/10 bg-white/65 p-4">
                    <p className="font-display text-[1.5rem] font-semibold leading-none tracking-[-0.03em] text-ink">
                      {stat.value}
                    </p>
                    <p className="mt-1.5 text-[0.72rem] leading-snug text-stone-dark">{stat.label}</p>
                  </div>
                ))}
              </Reveal>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Reveal>
              <p className="eyebrow eyebrow-dark flex items-center gap-3">
                <span aria-hidden="true" className="inline-block h-px w-8 bg-ember-deep/70" />
                The hands behind the hammer
              </p>
              <h2 id="story-heading" className="mt-4 text-display-md text-ink">
                I fix homes the way I&apos;d want <span className="italic text-ember-deep">mine</span> fixed.
              </h2>
            </Reveal>

            <Reveal delay={0.08} className="mt-7 space-y-5 text-[1.02rem] leading-relaxed text-stone-dark">
              <p className="text-body-lg text-ink/80">
                Hi, I&apos;m Aaron. I grew up in Portland, bought my first fixer-upper in my twenties, and learned that
                the difference between a repair that lasts and one that doesn&apos;t is usually twenty minutes of care.
              </p>
              <p>
                After years of helping friends and neighbors with the jobs that never quite make it to the top of a
                contractor&apos;s list — the leaky faucet, the drywall patch, the gutters before the rains — I started
                Heart &amp; Hammer to do that work properly, for a fair price, on a schedule that respects your time.
              </p>
              <p>
                Heart &amp; Hammer is small on purpose. You call, I answer. I quote it, I do the work. No call centers,
                no rotating crews, no surprise line items at the end. I&apos;d rather do fewer jobs and do them right
                than rush through a dozen I&apos;d be embarrassed to point out to a friend.
              </p>
              <p>
                And every estimate on this site starts with real Oregon pricing benchmarks, then comes down 20–30%
                from the median{tripFeeWaived ? " — and right now the trip fee is waived on top of that" : ""} —
                because a fair price shouldn&apos;t only be available to people who know how to negotiate.
              </p>
            </Reveal>

            <Reveal delay={0.14} className="mt-8">
              <blockquote className="relative rounded-2xl border-l-2 border-ember bg-white/70 p-6">
                <Icon name="quote" size={26} className="text-ember-deep" />
                <p className="mt-3 font-display text-[clamp(1.3rem,2vw,1.6rem)] font-normal leading-[1.3] tracking-[-0.015em] text-ink">
                  If it isn&apos;t something I&apos;d point out to a friend, it doesn&apos;t stay on the wall.
                </p>
                <footer className="mt-4 text-[0.82rem] font-medium text-stone-dark">
                  — Aaron Roberson, owner
                </footer>
              </blockquote>
            </Reveal>

            <Reveal delay={0.18} className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/estimate" className="btn btn-ember">
                Get an instant estimate
                <Icon name="arrow-right" size={16} />
              </Link>
              <Link href="/services" className="btn btn-outline-dark">
                Browse all 17 services
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section-dark grain relative overflow-hidden py-20 sm:py-28" aria-labelledby="values-heading">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(80%_90%_at_100%_0%,rgb(var(--teal)/0.36),transparent_55%)]" />
          <div className="glow-ember absolute -left-24 bottom-0 h-[24rem] w-[24rem] blur-2xl opacity-70" />
        </div>

        <div className="container-x relative">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <Reveal className="lg:col-span-7">
              <p className="eyebrow flex items-center gap-3">
                <span aria-hidden="true" className="inline-block h-px w-8 bg-ember/70" />
                What I stand for
              </p>
              <h2 id="values-heading" className="mt-4 text-display-md text-mist">
                Four rules I don&apos;t bend on.
              </h2>
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-5">
              <p className="text-[0.98rem] leading-relaxed text-mist/65">
                They&apos;re not slogans on a van. They&apos;re the reasons people call me back for the next job — and
                tell their neighbors to do the same.
              </p>
            </Reveal>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {values.map((value, i) => (
              <Reveal key={value.title} delay={i * 0.07}>
                <article className="card-dark h-full !p-7 transition-colors duration-500 hover:border-ember/40 sm:!p-8">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-display text-[2.6rem] font-medium leading-none tracking-[-0.05em] text-ember">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-ember/40 to-transparent" />
                  </div>
                  <h3 className="mt-6 font-display text-[1.6rem] font-medium leading-tight tracking-[-0.025em] text-mist">
                    {value.title}
                  </h3>
                  <p className="mt-3 text-[0.96rem] leading-relaxed text-mist/65">{value.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How I work */}
      <section className="section-light relative bg-mist py-20 sm:py-28" aria-labelledby="process-heading">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)]">
              <Reveal>
                <p className="eyebrow eyebrow-dark flex items-center gap-3">
                  <span aria-hidden="true" className="inline-block h-px w-8 bg-ember-deep/70" />
                  How I work
                </p>
                <h2 id="process-heading" className="mt-4 text-display-md text-ink">
                  Four steps. No surprises.
                </h2>
                <p className="mt-5 text-body-lg text-stone-dark">
                  From the first question to the final walkthrough, you always know what happens next — and what it
                  costs.
                </p>
              </Reveal>

              <Reveal delay={0.1} className="mt-8 hidden overflow-hidden rounded-[1.6rem] bg-ink shadow-lift lg:block">
                <div className="relative aspect-[4/3]">
                  <Image
                    src={detailPhoto.src}
                    alt="Aaron from Heart & Hammer measuring and cutting trim for a repair"
                    fill
                    sizes="(min-width: 1024px) 36vw, 90vw"
                    placeholder="blur"
                    blurDataURL={detailPhoto.blurDataURL}
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
                  <p className="absolute inset-x-0 bottom-0 p-5 text-[0.82rem] font-medium text-mist/85">
                    Measure twice. Quote once. Fix it properly.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ol className="divide-y divide-ink/10 border-y border-ink/10">
              {PROCESS.map((step, i) => (
                <Reveal key={step.n} delay={i * 0.06}>
                  <li className="grid grid-cols-[auto_1fr] gap-5 py-7 sm:gap-7">
                    <span className="font-display text-[2.4rem] font-medium leading-none tracking-[-0.05em] text-ink/20 sm:text-[3rem]">
                      {step.n}
                    </span>
                    <div>
                      <h3 className="font-display text-[1.42rem] font-medium leading-tight tracking-[-0.02em] text-ink">
                        {step.title}
                      </h3>
                      <p className="mt-2 max-w-xl text-[0.97rem] leading-relaxed text-stone-dark">{step.body}</p>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Service area + credentials */}
      <section className="section-dark grain relative overflow-hidden py-20 sm:py-24" aria-labelledby="area-heading">
        <div className="container-x relative grid gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow flex items-center gap-3">
              <span aria-hidden="true" className="inline-block h-px w-8 bg-ember/70" />
              Where I work
            </p>
            <h2 id="area-heading" className="mt-4 text-display-sm text-mist">
              Portland &amp; the metro area.
            </h2>
            <p className="mt-4 max-w-xl text-[0.96rem] leading-relaxed text-mist/65">
              Based in Portland and on the road across the metro. If you&apos;re not sure whether your address is in
              range, call{" "}
              <a href={`tel:${site.ownerPhoneHref}`} className="link-wipe font-semibold text-ember-bright">
                {site.ownerPhone}
              </a>{" "}
              — if I can&apos;t get to you, I&apos;ll tell you straight.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {site.serviceArea.neighborhoods.map((hood) => (
                <span key={hood} className="chip chip-dark">
                  {hood}
                </span>
              ))}
            </div>
            <p className="mt-5 text-[0.85rem] leading-relaxed text-mist/50">
              Also serving{" "}
              <span className="text-mist/75">
                {site.serviceArea.cities.slice(0, -1).join(", ")} &amp; {site.serviceArea.cities.slice(-1)}
              </span>
              .
            </p>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-5">
            <div className="card-dark h-full !p-6 sm:!p-7">
              <p className="flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-ember">
                <Icon name="shield" size={15} />
                Credentials
              </p>
              <dl className="mt-5 space-y-4">
                <div className="flex items-start justify-between gap-4 border-b border-mist/10 pb-4">
                  <dt className="text-[0.86rem] text-mist/55">Oregon CCB</dt>
                  <dd className="text-right text-[0.9rem] font-medium text-mist">{site.credentials.license}</dd>
                </div>
                <div className="flex items-start justify-between gap-4 border-b border-mist/10 pb-4">
                  <dt className="text-[0.86rem] text-mist/55">Insurance</dt>
                  <dd className="text-right text-[0.9rem] font-medium text-mist">{site.credentials.insured}</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-[0.86rem] text-mist/55">Bonding</dt>
                  <dd className="text-right text-[0.9rem] font-medium text-mist">{site.credentials.bonded}</dd>
                </div>
              </dl>
              <p className="mt-5 rounded-xl border border-mist/10 bg-mist/[0.03] p-3.5 text-[0.76rem] leading-relaxed text-mist/50">
                These credential fields are placeholders. Before launch, swap in the real CCB number, insurance and
                bond details in <code className="rounded bg-mist/10 px-1 py-0.5">config/site.ts</code> — they also
                flow into the footer and structured data.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href="/contact" className="btn btn-ember">
                  Get in touch
                  <Icon name="arrow-right" size={16} />
                </Link>
                <a
                  href={site.social.googleBusinessProfile}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-wipe text-[0.85rem] font-medium text-mist/70 hover:text-ember-bright"
                >
                  Find us on Google
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <FinalCTA />
    </>
  )
}
