"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  type MotionValue,
} from "framer-motion"
import { Icon } from "@/components/brand/Icons"
import { img, type ImageInfo } from "@/lib/images"
import { cn } from "@/lib/utils"

interface StoryStep {
  n: string
  key: string
  label: string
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
    title: "Something's leaking, sticking, or just… off.",
    body: "A stain spreading on the ceiling. A door that catches every winter. Gutters overflowing in the first big storm. Portland weather finds the weak spots — and small problems get expensive fast.",
    detail: "You send a few details. We tell you what's likely going on and what it should cost.",
    image: img("g05-before"),
    alt: "Weathered exterior of an older Portland home before repair work",
    caption: "Irvington · soft porch boards",
  },
  {
    n: "02",
    key: "fix",
    label: "Fix",
    title: "We find the real cause — and fix it properly.",
    body: "Not a patch over a patch. We trace the leak, anchor into real studs, cut out the rot, and show you the price before any work begins. Premium materials, tidy edges, no shortcuts.",
    detail: "One clear price from the estimator. If the job changes, we stop and re-quote first.",
    image: img("story-fix"),
    alt: "Carpenter cutting a replacement board for an exterior repair",
    caption: "Sellwood · cutting in a new board",
  },
  {
    n: "03",
    key: "done",
    label: "Done",
    title: "You get your home back — clean and done.",
    body: "Drop cloths up, dust vacuumed, tools gone. The wall looks like nothing happened. The door closes softly again. And you have a real person to call if anything ever isn't right.",
    detail: "Workmanship we'd point out to a friend — or it doesn't stay on the wall.",
    image: img("g01-after"),
    alt: "Bright, freshly repaired and painted living room in a Portland home",
    caption: "Sellwood · patched, primed and painted",
  },
]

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

function ProgressRail({ progress }: { progress: MotionValue<number> }) {
  return (
    <div className="relative h-[3px] w-full overflow-hidden rounded-pill bg-ink/10">
      <motion.div className="absolute inset-0 origin-left rounded-pill bg-ember" style={{ scaleX: progress }} />
    </div>
  )
}

function PinnedStory() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] })
  const [active, setActive] = useState(0)

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = v < 0.34 ? 0 : v < 0.67 ? 1 : 2
    setActive((prev) => (prev === next ? prev : next))
  })

  const step = STEPS[active]!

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
                    Problem. Fix. Done.
                  </h2>

                  <div className="mt-8 flex items-center gap-2" aria-label="Jump to a step">
                    {STEPS.map((s, i) => (
                      <button
                        key={s.key}
                        type="button"
                        aria-current={i === active ? "step" : undefined}
                        aria-label={`Step ${s.n}: ${s.label}`}
                        onClick={() => {
                          const top = sectionRef.current?.offsetTop ?? 0
                          const total = (sectionRef.current?.offsetHeight ?? 0) - window.innerHeight
                          window.__lenis?.scrollTo(top + total * [0.05, 0.4, 0.75][i]!, { duration: 0.9 })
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
                    <ProgressRail progress={scrollYProgress} />
                    <div className="mt-2 flex justify-between text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-stone-dark">
                      <span>Start</span>
                      <span>{String(active + 1).padStart(2, "0")} / 03</span>
                      <span>Done</span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] bg-ink shadow-lift">
                    {STEPS.map((s, i) => (
                      <motion.div
                        key={s.key}
                        className="absolute inset-0"
                        initial={false}
                        animate={{ opacity: i === active ? 1 : 0, scale: i === active ? 1 : 1.06 }}
                        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                        aria-hidden={i !== active}
                      >
                        <Image
                          src={s.image.src}
                          alt={s.alt}
                          fill
                          sizes="(min-width: 1024px) 50vw, 100vw"
                          placeholder="blur"
                          blurDataURL={s.image.blurDataURL}
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
                      </motion.div>
                    ))}
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-7">
                      <div>
                        <p className="font-display text-[4.5rem] font-medium leading-[0.7] tracking-[-0.06em] text-mist/30 sm:text-[6rem]">
                          {step.n}
                        </p>
                        <p className="mt-4 text-[0.82rem] font-medium text-mist/85">{step.caption}</p>
                      </div>
                      <span className="chip chip-ember">
                        <span className="h-1.5 w-1.5 rounded-full bg-ember-bright" />
                        {step.label}
                      </span>
                    </div>
                  </div>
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
    <section className="section-light bg-mist" aria-labelledby="story-heading">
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
                  <span className="chip chip-ember absolute bottom-4 left-5">{s.label}</span>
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
