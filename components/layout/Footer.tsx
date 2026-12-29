import Link from "next/link"
import { Logo } from "@/components/brand/Logo"
import { Icon } from "@/components/brand/Icons"
import { site } from "@/config/site"
import { categories, servicesInCategory } from "@/data/services"

/**
 * FOOTER NAP (Name, Address, Phone) MUST match config/site.ts and your Google
 * Business Profile character-for-character. If you update one, update all three:
 * config/site.ts, Google Business Profile, and any directory listings.
 */
export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="relative overflow-hidden border-t border-mist/10 bg-fir-deep text-mist">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_10%_0%,rgb(var(--teal)/0.28),transparent_60%),radial-gradient(60%_60%_at_100%_100%,rgb(var(--ember)/0.1),transparent_65%)]" />
        <div className="deco-lines absolute inset-0 opacity-40" />
      </div>

      <div className="container-x relative pb-10 pt-16 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/" aria-label={`${site.name} — home`} className="inline-flex text-mist">
              <Logo size={40} animate markClassName="text-ember" />
            </Link>
            <p className="mt-5 max-w-sm text-[0.97rem] leading-relaxed text-mist/70">
              Honest handyman work for Portland homes — fixed right, priced openly, and treated like family.
            </p>
            <div className="mt-6 space-y-2 text-[0.9rem] text-mist/70">
              <p className="flex items-center gap-2.5">
                <Icon name="clock" size={16} className="text-ember" />
                {site.hours.daysShort} · {site.hours.display} Pacific
              </p>
              <p className="flex items-center gap-2.5">
                <Icon name="map" size={16} className="text-ember" />
                {site.serviceArea.short}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="chip chip-dark">{site.credentials.license}</span>
              <span className="chip chip-dark">{site.credentials.insured}</span>
              <span className="chip chip-dark">{site.credentials.bonded}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h2 className="font-sans text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-mist/45">Explore</h2>
              <ul className="mt-4 space-y-2.5 text-[0.93rem]">
                {[
                  { href: "/", label: "Home" },
                  { href: "/services", label: "All services" },
                  { href: "/estimate", label: "Instant estimate" },
                  { href: "/gallery", label: "Before & after" },
                  { href: "/about", label: "About Aaron" },
                  { href: "/contact", label: "Contact" },
                ].map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="link-wipe text-mist/70 transition-colors hover:text-ember-bright">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-sans text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-mist/45">Services</h2>
              <ul className="mt-4 space-y-2.5 text-[0.93rem]">
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/services#${c.slug}`}
                      className="link-wipe text-mist/70 transition-colors hover:text-ember-bright"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[0.78rem] leading-relaxed text-mist/45">
                {categories.reduce((n, c) => n + servicesInCategory(c.slug).length, 0)} services across the Portland
                metro.
              </p>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h2 className="font-sans text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-mist/45">Contact</h2>
              <ul className="mt-4 space-y-3 text-[0.93rem]">
                <li>
                  <a
                    href={`tel:${site.ownerPhoneHref}`}
                    className="inline-flex items-center gap-2.5 text-mist transition-colors hover:text-ember-bright"
                  >
                    <Icon name="phone" size={16} className="text-ember" />
                    {site.ownerPhone}
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${site.ownerEmail}`}
                    className="inline-flex items-center gap-2.5 break-all text-mist/80 transition-colors hover:text-ember-bright"
                  >
                    <Icon name="mail" size={16} className="shrink-0 text-ember" />
                    {site.ownerEmail}
                  </a>
                </li>
                <li className="flex items-start gap-2.5 text-mist/70">
                  <Icon name="pin" size={16} className="mt-0.5 shrink-0 text-ember" />
                  <span>
                    {site.address.locality}, {site.address.region} {site.address.postalCode}
                    <span className="block text-[0.8rem] text-mist/45">Service-area business — we come to you</span>
                  </span>
                </li>
              </ul>
              <address className="mt-5 not-italic text-[0.8rem] leading-relaxed text-mist/55">
                <span className="font-semibold text-mist/75">{site.name}</span>
                <br />
                {site.address.display}
                <br />
                Serving {site.serviceArea.cities.slice(0, 6).join(", ")} &amp; nearby.
              </address>
              {/* GBP reminder: keep this NAP identical to the Google Business Profile listing. */}
              <a
                href={site.social.googleBusinessProfile}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 text-[0.83rem] font-semibold text-ember-bright transition-colors hover:text-mist"
              >
                Find us on Google
                <Icon name="arrow-up-right" size={14} />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-mist/10 pt-6">
          <div className="flex flex-col gap-3 text-[0.78rem] text-mist/45 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {year} {site.name}. Locally owned and operated in Portland, Oregon.
            </p>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>Licensed · Insured · Bonded</span>
              <span aria-hidden className="hidden h-1 w-1 rounded-full bg-mist/30 sm:inline-block" />
              <Link href="/estimate" className="link-wipe text-mist/70 hover:text-ember-bright">
                Get an estimate
              </Link>
              <span aria-hidden className="hidden h-1 w-1 rounded-full bg-mist/30 sm:inline-block" />
              <Link href="/contact" className="link-wipe text-mist/70 hover:text-ember-bright">
                Contact
              </Link>
            </p>
          </div>
          <p className="mt-3 text-[0.72rem] leading-relaxed text-mist/35">
            Licensing, insurance and bond numbers shown are placeholders until verified — see README launch checklist.
            Estimates are not binding quotes. Final price confirmed after review.
          </p>
        </div>
      </div>
    </footer>
  )
}
