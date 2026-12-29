import Link from "next/link"
import { Icon } from "@/components/brand/Icons"
import { ContactForm } from "@/components/contact/ContactForm"
import { FinalCTA } from "@/components/home/FinalCTA"
import { JsonLd } from "@/components/seo/JsonLd"
import { PageHero } from "@/components/ui/PageHero"
import { Reveal } from "@/components/ui/Reveal"
import { site } from "@/config/site"
import { servicesBySlug } from "@/data/services"
import { absoluteUrl, breadcrumbJsonLd, buildMetadata } from "@/lib/seo"

export const metadata = buildMetadata({
  title: "Contact | Heart & Hammer Handyman in Portland, OR",
  description:
    "Questions about a repair, a quote or a booking? Call, email or send a note to Heart & Hammer in Portland, OR — Aaron usually replies the same day.",
  path: "/contact",
})

const contactJsonLd = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: "Contact Heart & Hammer Handyman Services",
  url: absoluteUrl("/contact"),
  description: "Call, email or send a message to Heart & Hammer Handyman Services in Portland, Oregon.",
  mainEntity: { "@id": `${site.url}/#business` },
}

interface ContactPageProps {
  searchParams: Promise<{ service?: string | string[] }>
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const sp = await searchParams
  const raw = Array.isArray(sp.service) ? sp.service[0] : sp.service
  const defaultService = raw && servicesBySlug[raw] ? raw : "not-sure"

  return (
    <>
      <JsonLd data={contactJsonLd} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />

      <PageHero
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ]}
        eyebrow="Contact · Portland, OR"
        title={
          <>
            Tell me what&apos;s <span className="italic text-ember">going on.</span>
          </>
        }
        description="Call, email or send a note below. Aaron reads every message himself and usually replies the same business day."
      />

      <section className="section-light relative bg-mist py-20 sm:py-24" aria-label="Contact options and message form">
        <div
          aria-hidden="true"
          className="deco-lines-dark pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,#000,transparent_65%)]"
        />
        <div className="container-x relative grid gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Contact details */}
          <div className="lg:col-span-5">
            <Reveal>
              <p className="eyebrow eyebrow-dark flex items-center gap-3">
                <span aria-hidden="true" className="inline-block h-px w-8 bg-ember-deep/70" />
                Reach a real person
              </p>
              <h2 className="mt-4 text-display-sm text-ink">The phone rings at Aaron&apos;s bench.</h2>
              <p className="mt-4 max-w-md text-[0.98rem] leading-relaxed text-stone-dark">
                No call center, no dispatch queue. If I&apos;m on a ladder I&apos;ll call you back by the end of the
                day — usually much sooner.
              </p>
            </Reveal>

            <Reveal delay={0.08} className="mt-8 space-y-4">
              <a
                href={`tel:${site.ownerPhoneHref}`}
                className="group block rounded-2xl border border-ink/10 bg-white/70 p-5 transition-colors hover:border-ember-deep/50"
              >
                <p className="flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-ember-deep">
                  <Icon name="phone" size={14} />
                  Call or text
                </p>
                <p className="mt-2 font-display text-[1.85rem] font-semibold leading-none tracking-[-0.025em] text-ink transition-colors group-hover:text-ember-deep">
                  {site.ownerPhone}
                </p>
                <p className="mt-2 text-[0.82rem] text-stone-dark">
                  {site.hours.daysShort} · {site.hours.display} Pacific
                </p>
              </a>

              <a
                href={`mailto:${site.ownerEmail}`}
                className="group block rounded-2xl border border-ink/10 bg-white/70 p-5 transition-colors hover:border-ember-deep/50"
              >
                <p className="flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-ember-deep">
                  <Icon name="mail" size={14} />
                  Email
                </p>
                <p className="mt-2 break-all font-display text-[1.25rem] font-medium leading-tight tracking-[-0.015em] text-ink transition-colors group-hover:text-ember-deep">
                  {site.ownerEmail}
                </p>
                <p className="mt-2 text-[0.82rem] text-stone-dark">
                  Photos of the problem welcome — they help me quote accurately.
                </p>
              </a>

              <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
                <p className="flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-ember-deep">
                  <Icon name="pin" size={14} />
                  Service area
                </p>
                <p className="mt-2 text-[0.92rem] font-medium text-ink">{site.serviceArea.primary} &amp; the metro area</p>
                <p className="mt-1.5 text-[0.82rem] leading-relaxed text-stone-dark">
                  {site.serviceArea.neighborhoods.slice(0, 8).join(", ")} and {site.serviceArea.cities.slice(0, 4).join(", ")} — plus
                  surrounding neighborhoods.
                </p>
                <p className="mt-2 text-[0.8rem] font-medium text-stone-dark">
                  Service-area business · {site.address.display}
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.14} className="mt-8 rounded-2xl border border-ember-deep/25 bg-ember/[0.07] p-5">
              <p className="flex items-start gap-2.5 text-[0.9rem] leading-relaxed text-ink/80">
                <Icon name="alert" size={17} className="mt-0.5 shrink-0 text-ember-deep" />
                <span>
                  <strong className="font-semibold text-ink">Active leak or safety issue?</strong> Call{" "}
                  <a href={`tel:${site.ownerPhoneHref}`} className="link-wipe font-semibold text-ember-deep">
                    {site.ownerPhone}
                  </a>{" "}
                  instead of using the form — we&apos;ll get you sorted as quickly as possible.
                </span>
              </p>
            </Reveal>

            <Reveal delay={0.18} className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/estimate" className="btn btn-ember">
                Skip the back-and-forth
                <Icon name="arrow-right" size={16} />
              </Link>
              <span className="text-[0.84rem] text-stone-dark">Instant estimate · about 60 seconds</span>
            </Reveal>
          </div>

          {/* Form */}
          <div className="lg:col-span-7">
            <Reveal delay={0.06}>
              <h2 className="text-display-sm text-ink">Send a message.</h2>
              <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed text-stone-dark">
                Tell me what&apos;s going on, when you&apos;re hoping to get it fixed, and how you&apos;d like me to
                reply. I&apos;ll get back to you with honest next steps — even if that&apos;s “you don&apos;t need a
                handyman for that.”
              </p>
            </Reveal>
            <Reveal delay={0.12} className="mt-7">
              <ContactForm defaultService={defaultService} />
            </Reveal>
          </div>
        </div>
      </section>

      <FinalCTA />
    </>
  )
}
