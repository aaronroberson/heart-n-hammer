"use client"

import { useEffect } from "react"
import { Icon } from "@/components/brand/Icons"
import { LogoMark } from "@/components/brand/Logo"

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("[heart-n-hammer] route error", error)
  }, [error])

  return (
    <section className="section-dark grain relative flex min-h-[100svh] items-center overflow-hidden py-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(80%_80%_at_50%_0%,rgb(var(--teal)/0.34),transparent_55%),radial-gradient(70%_70%_at_50%_100%,rgb(var(--fir)/0.6),transparent_60%)]" />
        <div className="glow-ember absolute -bottom-24 left-1/2 h-[24rem] w-[24rem] -translate-x-1/2 blur-2xl opacity-70" />
      </div>

      <div className="container-x relative text-center">
        <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full border border-ember/40 bg-ember/10 text-ember">
          <LogoMark size={38} animate title={null} />
        </span>
        <p className="eyebrow mt-6 justify-center">Something slipped</p>
        <h1 className="mx-auto mt-5 max-w-2xl text-display-md text-mist">
          Something came <span className="italic text-ember">loose.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-body-lg text-mist/70">
          An unexpected error interrupted this page. Try again — if it keeps happening, call{" "}
          <a href="tel:+15035550123" className="link-wipe font-semibold text-ember-bright">
            (503) 555-0123
          </a>{" "}
          and I&apos;ll help you out the old-fashioned way.
        </p>

        {error.digest ? (
          <p className="mt-5 text-[0.75rem] text-mist/35">Reference: {error.digest}</p>
        ) : null}

        <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <button type="button" onClick={reset} className="btn btn-ember btn-lg">
            Try again
            <Icon name="spinner" size={18} />
          </button>
          <a href="/" className="btn btn-ghost btn-lg">
            Back to home
          </a>
        </div>
      </div>
    </section>
  )
}
