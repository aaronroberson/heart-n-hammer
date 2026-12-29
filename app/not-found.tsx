import Link from "next/link"
import { Icon } from "@/components/brand/Icons"
import { LogoMark } from "@/components/brand/Logo"

export default function NotFound() {
  return (
    <section className="section-dark grain relative flex min-h-[100svh] items-center overflow-hidden py-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(80%_80%_at_50%_0%,rgb(var(--teal)/0.38),transparent_55%),radial-gradient(70%_70%_at_50%_100%,rgb(var(--fir)/0.65),transparent_60%)]" />
        <div className="deco-lines absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,#000,transparent_75%)]" />
        <div className="glow-ember absolute -bottom-24 left-1/2 h-[26rem] w-[26rem] -translate-x-1/2 blur-2xl opacity-70" />
        <LogoMark
          size={620}
          animate={false}
          title={null}
          className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 text-mist/[0.03] lg:block"
        />
      </div>

      <div className="container-x relative text-center">
        <p className="font-display text-[clamp(6rem,22vw,15rem)] font-medium leading-[0.78] tracking-[-0.06em] text-mist/12 select-none">
          404
        </p>
        <p className="eyebrow mt-2 justify-center">Page not found</p>
        <h1 className="mx-auto mt-5 max-w-3xl text-display-md text-mist">
          This page took an <span className="italic text-ember">unplanned</span> day off.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-body-lg text-mist/70">
          The link may be old, or the page moved. No harm done — let&apos;s get you back to something useful.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link href="/" className="btn btn-ember btn-lg">
            Back to home
            <Icon name="arrow-right" size={18} />
          </Link>
          <Link href="/estimate" className="btn btn-ghost btn-lg">
            Get an instant estimate
          </Link>
          <Link href="/services" className="btn btn-ghost btn-lg">
            All services
          </Link>
        </div>

        <p className="mt-10 text-[0.86rem] text-mist/50">
          Or call{" "}
          <a href="tel:+15035550123" className="link-wipe font-semibold text-ember-bright">
            (503) 555-0123
          </a>{" "}
          and tell me what you were looking for.
        </p>
      </div>
    </section>
  )
}
