import { LogoMark } from "@/components/brand/Logo"

export default function Loading() {
  return (
    <section
      aria-busy="true"
      aria-live="polite"
      className="section-dark grain relative flex min-h-[100svh] items-center justify-center overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="glow-ember absolute left-1/2 top-1/2 h-[24rem] w-[24rem] -translate-x-1/2 -translate-y-1/2 blur-2xl opacity-60"
      />
      <div className="relative flex flex-col items-center gap-5 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full border border-ember/40 bg-ember/10 text-ember">
          <LogoMark size={38} animate title={null} />
        </span>
        <p className="font-display text-[1.35rem] font-medium tracking-[-0.02em] text-mist">Tightening the last bolt…</p>
        <span aria-hidden="true" className="relative block h-[3px] w-40 overflow-hidden rounded-pill bg-mist/10">
          <span className="absolute inset-y-0 left-0 w-1/2 animate-shimmer rounded-pill bg-ember" />
        </span>
        <span className="sr-only">Loading page</span>
      </div>
    </section>
  )
}
