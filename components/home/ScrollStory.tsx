"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion"
import { Icon } from "@/components/brand/Icons"
import { img, type ImageInfo } from "@/lib/images"
import { cn } from "@/lib/utils"

interface StoryStep {
  n: string
  key: string
  label: string
  stage: string
  title: string
  body: string
  detail: string
  image: ImageInfo
  alt: string
  caption: string
}

const STEPS: StoryStep[] = [
  {
    n: "01",
    key: "problem",
    label: "Problem",
    stage: "Before",
    title: "Something's leaking, sticking, or just… off.",
    body: "A stain spreading on the ceiling. A door that catches every winter. Gutters overflowing in the first big storm. Portland weather finds the weak spots — and small problems get expensive fast.",
    detail: "You send a few details. We tell you what's likely going on and what it should cost.",
    image: img("g05-before"),
    alt: "Before: weathered exterior of an older Portland home before repair work",
    caption: "Irvington · soft porch boards",
  },
  {
    n: "02",
    key: "fix",
    label: "Fix",
    stage: "During",
    title: "We find the real cause — and fix it properly.",
    body: "Not a patch over a patch. We trace the leak, anchor into real studs, cut out the rot, and show you the price before any work begins. Premium materials, tidy edges, no shortcuts.",
    detail: "One clear price from the estimator. If the job changes, we stop and re-quote first.",
    image: img("story-fix"),
    alt: "During: carpenter cutting a replacement board for an exterior repair",
    caption: "Sellwood · cutting in a new board",
  },
  {
    n: "03",
    key: "done",
    label: "Done",
    stage: "After",
    title: "You get your home back — clean and done.",
    body: "Drop cloths up, dust vacuumed, tools gone. The wall looks like nothing happened. The door closes softly again. And you have a real person to call if anything ever isn't right.",
    detail: "Workmanship we'd point out to a friend — or it doesn't stay on the wall.",
    image: img("g01-after"),
    alt: "After: bright, freshly repaired and painted living room in a Portland home",
    caption: "Sellwood · patched, primed and painted",
  },
]

const TITLE_WORDS = ["Problem.", "Fix.", "Done."] as const
const STEP_AT = [0.33, 0.67] as const

function usePinnedMode(): boolean {
  const reduce = useReducedMotion()
  const [pinned, setPinned] = useState(false)
  useEffect(() => {
    if (reduce) {
      setPinned(false)
      return
    }
    const mq = window.matchMedia("(min-width: 1024px)")
    const update = () => setPinned(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [reduce])
  return pinned
}

/** One before/during/after frame, scrubbed by scroll progress with parallax drift. */
function StoryFrame({
  step,
  index,
  progress,
}: {
  step: StoryStep
  index: number
  progress: MotionValue<number>
}) {
  // Keep every input range inside [0, 1] and strictly increasing: Framer Motion
  // accelerates scroll-linked values through the Web Animations API, which
  // rejects out-of-range or non-monotonic keyframe offsets.
  const opacityTimes =
    index === 0
      ? [0, 0.27, 0.39, 1]
      : index === 1
        ? [0, 0.27, 0.39, 0.6, 0.72, 1]
        : [0, 0.6, 0.72, 1]
  const opacityValues =
    index === 0
      ? [1, 1, 0, 0]
      : index === 1
        ? [0, 0, 1, 1, 0, 0]
        : [0, 0, 1, 1]
  const opacity = useTransform(progress, opacityTimes, opacityValues)

  // Parallax: each frame drifts upward and settles as its step passes through the viewport.
  const driftFrom = index === 0 ? 0 : index / 3 - 0.12
  const driftTo = index === 2 ? 1 : (index + 1) / 3 + 0.12
  const y = useTransform(progress, [driftFrom, driftTo], ["3.5%", "-3.5%"])
  const scale = useTransform(progress, [driftFrom, driftTo], [1.18, 1.1])

  return (
    <motion.div className="absolute inset-0" style={{ opacity }} aria-hidden="true">
      <motion.div className="absolute inset-0 will-change-transform" style={{ y, scale }}>
        <Image
          src={step.image.src}
          alt=""
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          placeholder="blur"
          blurDataURL={step.image.blurDataURL}
          className="object-cover"
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-7">
        <div>
          <p className="font-display text-[4.5rem] font-medium leading-[0.7] tracking-[-0.06em] text-mist/30 sm:text-[6rem]">
            {step.n}
          </p>
          <p className="mt-4 text-[0.82rem] font-medium text-mist/85">{step.caption}</p>
        </div>
        <span className="chip chip-ember">
          <span className="h-1.5 w-1.5 rounded-full bg-ember-bright" />
          {step.stage}
        </span>
      </div>
    </motion.div>
  )
}

/** Scroll story: the heading builds word-by-word and the right frame scrubs Before → During → After. */
function PinnedStory() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] })
  const [active, setActive] = useState(0)

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = v < STEP_AT[0] ? 0 : v < STEP_AT[1] ? 1 : 2
    setActive((prev) => (prev === next ? prev : next))
  })

  const step = STEPS[active]!
  const cardY = useTransform(scrollYProgress, [0, 1], [18, -18])
  const frameY = useTransform(scrollYProgress, [0, 1], [-14, 14])
  const fillLeft = useTransform(scrollYProgress, [0, 1], ["0%", "100%"])

  return (
    <div ref={sectionRef} className="relative" style={{ height: "320vh" }}>
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        <div className="container-x relative w-full pt-[var(--nav-h)]">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="eyebrow eyebrow-dark flex items-center gap-3">
                <span aria-hidden className="inline-block h-px w-8 bg-ember-deep/70" />
                How a job goes
              </p>

              <h2 id="story-heading" className="mt-4 text-display-md text-ink">
                <span className="sr-only">Problem. Fix. Done.</span>
                <span aria-hidden className="flex flex-wrap gap-x-[0.36em]">
                  {TITLE_WORDS.map((word, i) => {
                    const shown = i <= active
                    return (
                      <span
                        key={word}
                        className="inline-block overflow-hidden pb-[0.06em] -mb-[0.06em] align-baseline"
                      >
                        <motion.span
                          className={cn("inline-block", i === active ? "text-ember-deep" : "text-ink")}
                          initial={false}
                          animate={shown ? { y: "0%", opacity: 1 } : { y: "115%", opacity: 0 }}
                          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                        >
                          {word}
                        </motion.span>
                      </span>
                    )
                  })}
                </span>
              </h2>

              <div className="mt-8 flex items-center gap-2" aria-label="Jump to a step">
                {STEPS.map((s, i) => (
                  <button
                    key={s.key}
                    type="button"
                    aria-current={i === active ? "step" : undefined}
                    aria-label={`Step ${s.n}: ${s.label}`}
                    onClick={() => {
                      const el = sectionRef.current
                      if (!el) return
                      const top = el.getBoundingClientRect().top + window.scrollY
                      const total = el.offsetHeight - window.innerHeight
                      window.__lenis?.scrollTo(top + total * [0.12, 0.5, 0.88][i]!, { duration: 0.9 })
                    }}
                    className={cn(
                      "group flex items-baseline gap-2 rounded-full px-3 py-1.5 text-left text-[0.82rem] font-semibold transition-colors duration-300",
                      i === active ? "text-ember-deep" : "text-stone-dark hover:text-ink",
                    )}
                  >
                    <span className="font-sans text-[0.68rem] tracking-[0.16em]">{s.n}</span>
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="mt-8 min-h-[15.5rem] sm:min-h-[13.5rem]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={step.key}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <h3 className="max-w-xl font-display text-[clamp(1.7rem,2.8vw,2.5rem)] font-medium leading-[1.05] tracking-[-0.03em] text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-5 max-w-xl text-[1.02rem] leading-relaxed text-stone-dark">{step.body}</p>
                    <p className="mt-4 flex items-start gap-2.5 text-[0.88rem] font-medium text-ink/80">
                      <Icon name="check" size={17} className="mt-0.5 shrink-0 text-ember-deep" />
                      {step.detail}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-8 max-w-md">
                <div
                  className="relative h-[3px] w-full rounded-pill bg-ink/10"
                  role="progressbar"
                  aria-label="Scroll story progress"
                  aria-valuemin={1}
                  aria-valuemax={3}
                  aria-valuenow={active + 1}
                  aria-valuetext={`${step.label} — ${step.stage}`}
                >
                  {STEP_AT.map((t) => (
                    <span
                      key={t}
                      aria-hidden
                      className="absolute top-1/2 h-[9px] w-px -translate-y-1/2 bg-ink/25"
                      style={{ left: `${t * 100}%` }}
                    />
                  ))}
                  <motion.div
                    aria-hidden
                    className="absolute inset-0 origin-left rounded-pill bg-ember"
                    style={{ scaleX: scrollYProgress }}
                  />
                  <motion.span
                    aria-hidden
                    className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-mist bg-ember shadow-[0_0_0_1px_rgb(184_74_24_/_0.4)]"
                    style={{ left: fillLeft }}
                  />
                </div>
                <div className="mt-3 flex items-center justify-between text-[0.68rem] font-semibold uppercase tracking-[0.16em]">
                  <span className={cn("transition-colors duration-300", active === 0 ? "text-ink" : "text-stone-dark")}>
                    Start
                  </span>
                  <span aria-live="polite" className="text-ember-deep">
                    {step.label} · {String(active + 1).padStart(2, "0")} / 03
                  </span>
                  <span className={cn("transition-colors duration-300", active === 2 ? "text-ink" : "text-stone-dark")}>
                    Done
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <motion.div className="relative" style={{ y: cardY }}>
                <motion.div
                  aria-hidden
                  className="absolute -inset-3 rounded-[2.3rem] border border-ember/35"
                  style={{ y: frameY }}
                />
                <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] bg-ink shadow-lift">
                  {STEPS.map((s, i) => (
                    <StoryFrame key={s.key} step={s} index={i} progress={scrollYProgress} />
                  ))}
                  {/* Static accessible description of the active frame for assistive tech */}
                  <span className="sr-only">{step.alt}</span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function ScrollStory() {
  const pinned = usePinnedMode()

  return (
    <section className="section-light overflow-visible bg-mist" aria-labelledby="story-heading">
      <div
        aria-hidden
        className="deco-lines-dark pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,#000,transparent_70%)]"
      />
      {pinned ? (
        <PinnedStory />
      ) : (
        <div className="container-x relative py-20 sm:py-24">
          <p className="eyebrow eyebrow-dark flex items-center gap-3">
            <span aria-hidden className="inline-block h-px w-8 bg-ember-deep/70" />
            How a job goes
          </p>
          <h2 id="story-heading" className="mt-4 text-display-md text-ink">
            Problem. Fix. Done.
          </h2>
          <ol className="mt-10 space-y-12">
            {STEPS.map((s) => (
              <li key={s.key} className="grid gap-6">
                <div className="relative aspect-[16/10] overflow-hidden rounded-card bg-ink">
                  <Image
                    src={s.image.src}
                    alt={s.alt}
                    fill
                    sizes="100vw"
                    placeholder="blur"
                    blurDataURL={s.image.blurDataURL}
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-transparent to-transparent" />
                  <span className="absolute left-5 top-4 font-display text-[3.2rem] font-medium leading-none tracking-[-0.05em] text-mist/40">
                    {s.n}
                  </span>
                  <span className="chip chip-ember absolute bottom-4 left-5">{s.stage}</span>
                </div>
                <div>
                  <h3 className="font-display text-[1.55rem] font-medium leading-[1.08] tracking-[-0.025em] text-ink">
                    {s.title}
                  </h3>
                  <p className="mt-3 text-[0.98rem] leading-relaxed text-stone-dark">{s.body}</p>
                  <p className="mt-3 flex items-start gap-2.5 text-[0.88rem] font-medium text-ink/80">
                    <Icon name="check" size={17} className="mt-0.5 shrink-0 text-ember-deep" />
                    {s.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  )
}
