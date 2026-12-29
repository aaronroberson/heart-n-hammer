"use client"

import Image from "next/image"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  FloatingArrow,
  FloatingPortal,
  arrow,
  autoUpdate,
  flip,
  offset,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
} from "@floating-ui/react"
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion"
import { Icon } from "@/components/brand/Icons"
import { BeforeAfter } from "@/components/gallery/BeforeAfter"
import { galleryCategories, galleryProjects, type GalleryCategory, type GalleryProject } from "@/config/gallery"
import { track } from "@/lib/analytics"
import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/* Info popover (Floating UI click popover with arrow)                        */
/* -------------------------------------------------------------------------- */

function InfoPopover({ project, light = false }: { project: GalleryProject; light?: boolean }) {
  const [open, setOpen] = useState(false)
  const arrowRef = useRef<SVGSVGElement | null>(null)
  const { refs, floatingStyles, context, middlewareData } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: "top",
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(12),
      flip({ padding: 14, fallbackPlacements: ["bottom", "top"] }),
      shift({ padding: 14 }),
      arrow({ element: arrowRef, padding: 10 }),
    ],
  })
  const click = useClick(context)
  const dismiss = useDismiss(context)
  const role = useRole(context, { role: "dialog" })
  const { getReferenceProps, getFloatingProps } = useInteractions([click, dismiss, role])

  const side = context.placement.split("-")[0] as "top" | "right" | "bottom" | "left"
  const staticSide = { top: "bottom", right: "left", bottom: "top", left: "right" }[side]
  const arrowX = middlewareData.arrow?.x
  const arrowY = middlewareData.arrow?.y

  return (
    <>
      <button
        ref={refs.setReference}
        type="button"
        {...getReferenceProps()}
        aria-label={`Project details: ${project.title}`}
        className={cn(
          "pointer-events-auto grid h-10 w-10 place-items-center rounded-full border backdrop-blur-md transition-colors",
          light
            ? "border-ink/15 bg-mist/90 text-ink hover:border-ember-deep hover:text-ember-deep"
            : "border-mist/20 bg-ink/70 text-mist hover:border-ember hover:text-ember-bright",
        )}
      >
        <Icon name="info" size={17} />
      </button>
      <FloatingPortal>
        <AnimatePresence>
          {open ? (
            <motion.div
              ref={refs.setFloating}
              style={{ ...floatingStyles, zIndex: 95 }}
              initial={{ opacity: 0, scale: 0.94, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 460, damping: 30, mass: 0.6 }}
              {...getFloatingProps()}
              className="w-[290px] rounded-2xl border border-mist/15 bg-ink/95 p-4 text-left text-mist shadow-lift backdrop-blur-xl"
            >
              <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-ember">{project.categoryLabel}</p>
              <p className="mt-1.5 font-display text-[1.12rem] font-medium leading-tight tracking-[-0.015em]">
                {project.title}
              </p>
              <p className="mt-2.5 text-[0.82rem] leading-relaxed text-mist/70">{project.story}</p>
              <dl className="mt-3.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 border-t border-mist/10 pt-3 text-[0.78rem]">
                <dt className="text-mist/45">Task</dt>
                <dd className="text-mist/85">{project.task}</dd>
                <dt className="text-mist/45">Time</dt>
                <dd className="text-mist/85">{project.time}</dd>
                <dt className="text-mist/45">Area</dt>
                <dd className="text-mist/85">{project.neighborhood}, Portland</dd>
              </dl>
              {project.placeholder ? (
                <p className="mt-3 text-[0.68rem] leading-relaxed text-mist/40">Placeholder stock photo — see README.</p>
              ) : null}
              <FloatingArrow
                ref={arrowRef}
                context={context}
                width={12}
                height={6}
                tipRadius={1.5}
                className="fill-ink"
                stroke="rgb(var(--mist) / 0.15)"
                strokeWidth={1}
                style={{
                  ...(arrowX != null ? { left: arrowX } : {}),
                  ...(arrowY != null ? { top: arrowY } : {}),
                  [staticSide]: "-6px",
                }}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </FloatingPortal>
    </>
  )
}

/* -------------------------------------------------------------------------- */
/* Lightbox                                                                    */
/* -------------------------------------------------------------------------- */

interface LightboxProps {
  project: GalleryProject
  index: number
  total: number
  onClose: () => void
  onPrev: () => void
  onNext: () => void
}

function Lightbox({ project, index, total, onClose, onPrev, onNext }: LightboxProps) {
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      else if (e.key === "ArrowLeft") onPrev()
      else if (e.key === "ArrowRight") onNext()
    }
    window.addEventListener("keydown", onKey)
    const lenis = window.__lenis
    lenis?.stop()
    const prevOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = "hidden"
    closeRef.current?.focus()
    return () => {
      window.removeEventListener("keydown", onKey)
      lenis?.start()
      document.documentElement.style.overflow = prevOverflow
    }
  }, [onClose, onPrev, onNext])

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} — before and after`}
      className="fixed inset-0 z-[140] flex flex-col bg-ink/97 backdrop-blur-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onTouchStart={(e) => {
        // Let the before/after slider handle its own horizontal drags.
        if ((e.target as HTMLElement).closest('[role="slider"]')) {
          touchStart.current = null
          return
        }
        const t = e.touches[0]
        if (t) touchStart.current = { x: t.clientX, y: t.clientY }
      }}
      onTouchEnd={(e) => {
        const start = touchStart.current
        const t = e.changedTouches[0]
        touchStart.current = null
        if (!start || !t) return
        const dx = t.clientX - start.x
        const dy = t.clientY - start.y
        if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx < 0) onNext()
          else onPrev()
        }
      }}
    >
      <div className="flex items-center justify-between gap-4 border-b border-mist/10 px-5 py-4 sm:px-8">
        <div className="min-w-0">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-ember">
            {project.categoryLabel} · {project.neighborhood}
          </p>
          <p className="mt-0.5 truncate font-display text-[1.25rem] font-medium tracking-[-0.02em] text-mist">
            {project.title}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="mr-1 hidden text-[0.78rem] tabular-nums text-mist/50 sm:inline">
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close project"
            className="grid h-11 w-11 place-items-center rounded-full border border-mist/20 text-mist transition-colors hover:border-ember hover:text-ember-bright"
          >
            <Icon name="close" size={18} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center overflow-hidden px-4 py-5 sm:px-8">
        <div className="relative w-full max-w-5xl">
          <BeforeAfter
            key={project.id}
            before={project.before}
            after={project.after}
            label={`${project.title}, ${project.neighborhood}`}
            priority
            hideHint
            disablePointer={false}
            sizes="(min-width: 1024px) 70vw, 100vw"
            className="aspect-[4/3] max-h-[58svh] w-full rounded-2xl border border-mist/10 sm:max-h-[62svh]"
          />
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous project"
            className="absolute -left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-mist/20 bg-ink/80 text-mist backdrop-blur transition-colors hover:border-ember hover:text-ember-bright sm:-left-14 sm:h-12 sm:w-12"
          >
            <Icon name="chevron-left" size={20} />
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next project"
            className="absolute -right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-mist/20 bg-ink/80 text-mist backdrop-blur transition-colors hover:border-ember hover:text-ember-bright sm:-right-14 sm:h-12 sm:w-12"
          >
            <Icon name="chevron-right" size={20} />
          </button>
        </div>
      </div>

      <div className="border-t border-mist/10 px-5 py-4 sm:px-8">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-[0.86rem] leading-relaxed text-mist/70">{project.story}</p>
          <div className="flex shrink-0 flex-wrap gap-2 text-[0.76rem]">
            <span className="chip chip-dark">
              <Icon name="hammer" size={12} className="text-ember" />
              {project.task}
            </span>
            <span className="chip chip-dark">
              <Icon name="clock" size={12} className="text-ember" />
              {project.time}
            </span>
          </div>
        </div>
        <p className="mx-auto mt-2 max-w-5xl text-[0.7rem] text-mist/35 sm:hidden">Swipe left or right to browse</p>
      </div>
    </motion.div>
  )
}

/* -------------------------------------------------------------------------- */
/* Horizontal rail card with scroll-linked parallax                            */
/* -------------------------------------------------------------------------- */

function RailCard({
  project,
  number,
  onOpen,
  railRef,
}: {
  project: GalleryProject
  number: number
  onOpen: () => void
  railRef: React.RefObject<HTMLDivElement | null>
}) {
  const cardRef = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: cardRef,
    container: railRef,
    offset: ["start end", "end start"],
  })
  const y = useTransform(scrollYProgress, [0, 1], ["-9%", "9%"])

  return (
    <div ref={cardRef} className="w-[80%] shrink-0 snap-start sm:w-[46%] lg:w-[32%]">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open ${project.title} in the lightbox`}
        className="group relative block aspect-[4/3] w-full overflow-hidden rounded-card bg-ink text-left"
      >
        <motion.div
          className="absolute inset-x-0 -inset-y-[12%]"
          style={reduce ? { top: 0, bottom: 0 } : { y }}
        >
          <Image
            src={project.after.src}
            alt={project.after.alt}
            fill
            sizes="(min-width: 1024px) 32vw, (min-width: 640px) 46vw, 80vw"
            placeholder="blur"
            blurDataURL={project.after.blurDataURL}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
        <span className="absolute right-4 top-4 font-display text-[2.2rem] font-medium leading-none tracking-[-0.05em] text-mist/45">
          {String(number).padStart(2, "0")}
        </span>
        <div className="absolute inset-x-0 bottom-0 p-5">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-ember-bright">
            {project.neighborhood} · {project.time}
          </p>
          <p className="mt-1.5 font-display text-[1.32rem] font-medium leading-tight tracking-[-0.02em] text-mist">
            {project.title}
          </p>
          <span className="mt-2.5 inline-flex items-center gap-1.5 text-[0.78rem] font-medium text-mist/70 transition-colors group-hover:text-ember-bright">
            Open project
            <Icon name="arrow-up-right" size={13} />
          </span>
        </div>
      </button>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Main gallery                                                                */
/* -------------------------------------------------------------------------- */

export function GalleryClient() {
  const [category, setCategory] = useState<GalleryCategory | "all">("all")
  const [lightboxId, setLightboxId] = useState<string | null>(null)
  const railRef = useRef<HTMLDivElement>(null)

  const filtered = useMemo(
    () => (category === "all" ? galleryProjects : galleryProjects.filter((p) => p.category === category)),
    [category],
  )

  const lightboxIndex = lightboxId ? filtered.findIndex((p) => p.id === lightboxId) : -1
  const lightboxProject = lightboxIndex >= 0 ? filtered[lightboxIndex]! : null

  const openLightbox = useCallback(
    (project: GalleryProject, source: string) => {
      setLightboxId(project.id)
      track("gallery_project_open", { project: project.id, source })
    },
    [],
  )
  const closeLightbox = useCallback(() => setLightboxId(null), [])
  const goPrev = useCallback(() => {
    setLightboxId((current) => {
      const i = filtered.findIndex((p) => p.id === current)
      if (i < 0) return current
      return filtered[(i - 1 + filtered.length) % filtered.length]!.id
    })
  }, [filtered])
  const goNext = useCallback(() => {
    setLightboxId((current) => {
      const i = filtered.findIndex((p) => p.id === current)
      if (i < 0) return current
      return filtered[(i + 1) % filtered.length]!.id
    })
  }, [filtered])

  return (
    <>
      {/* Sticky category bar */}
      <div className="sticky top-[var(--nav-h)] z-40 border-y border-mist/10 bg-ink/90 backdrop-blur-xl">
        <div className="container-x flex items-center gap-3 overflow-x-auto py-3 no-scrollbar">
          <span className="hidden shrink-0 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-mist/40 sm:inline">
            Filter
          </span>
          <div className="flex items-center gap-1.5" role="group" aria-label="Filter projects by category">
            {galleryCategories.map((c) => {
              const active = category === c.id
              const count =
                c.id === "all" ? galleryProjects.length : galleryProjects.filter((p) => p.category === c.id).length
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(c.id)}
                  className={cn(
                    "relative shrink-0 rounded-pill px-3.5 py-2 text-[0.82rem] font-medium transition-colors duration-300",
                    active ? "text-ink" : "text-mist/65 hover:text-mist",
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="gallery-filter-pill"
                      className="absolute inset-0 -z-10 rounded-pill bg-ember"
                      transition={{ type: "spring", stiffness: 480, damping: 36 }}
                    />
                  ) : (
                    <span aria-hidden className="absolute inset-0 -z-10 rounded-pill border border-mist/15" />
                  )}
                  {c.label}
                  <span className={cn("ml-1.5 text-[0.68rem] tabular-nums", active ? "text-ink/60" : "text-mist/35")}>
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Project grid */}
      <div className="container-x py-12 sm:py-16">
        <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:gap-8">
          <AnimatePresence mode="popLayout" initial={false}>
            {filtered.map((project, i) => {
              const wide = i % 5 === 0 && filtered.length > 2
              return (
                <motion.article
                  key={project.id}
                  id={project.id}
                  layout
                  initial={{ opacity: 0, y: 22, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className={cn("group/card scroll-mt-36", wide && "sm:col-span-2")}
                >
                  <div className="relative overflow-hidden rounded-card border border-mist/10 bg-ink shadow-lift">
                    <BeforeAfter
                      before={project.before}
                      after={project.after}
                      label={`${project.title}, ${project.neighborhood}`}
                      priority={i === 0}
                      sizes={wide ? "(min-width: 1024px) 1100px, 100vw" : "(min-width: 640px) 50vw, 100vw"}
                      className={cn("w-full", wide ? "aspect-[16/9] sm:aspect-[21/9]" : "aspect-[4/3]")}
                    />

                    {/* Controls live outside BeforeAfter so pointerdown never starts a drag */}
                    <div className="pointer-events-none absolute inset-0 z-20">
                      <div className="absolute right-3 top-14 sm:right-4 sm:top-16">
                        <InfoPopover project={project} />
                      </div>
                      <button
                        type="button"
                        onClick={() => openLightbox(project, "grid")}
                        aria-label={`Open ${project.title} fullscreen`}
                        className="pointer-events-auto absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-pill border border-mist/20 bg-ink/75 px-3.5 py-2 text-[0.78rem] font-semibold text-mist backdrop-blur-md transition-colors hover:border-ember hover:text-ember-bright"
                      >
                        <Icon name="expand" size={14} />
                        Fullscreen
                      </button>
                    </div>

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-ink via-ink/55 to-transparent p-5 pt-16 sm:p-6 sm:pt-20">
                      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-ember-bright">
                        {project.categoryLabel} · {project.neighborhood}
                      </p>
                      <h2 className="mt-1.5 font-display text-[clamp(1.35rem,2.2vw,1.85rem)] font-medium leading-[1.05] tracking-[-0.025em] text-mist">
                        {project.title}
                      </h2>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="chip chip-dark">
                          <Icon name="hammer" size={11} className="text-ember" />
                          {project.task}
                        </span>
                        <span className="chip chip-dark">
                          <Icon name="clock" size={11} className="text-ember" />
                          {project.time}
                        </span>
                        {project.placeholder ? <span className="chip chip-dark text-mist/55">Placeholder photo</span> : null}
                      </div>
                    </div>
                  </div>
                  <p className="mt-3 hidden max-w-2xl px-1 text-[0.86rem] leading-relaxed text-mist/55 sm:block">
                    {project.story}
                  </p>
                </motion.article>
              )
            })}
          </AnimatePresence>
        </motion.div>
        <p className="mt-10 text-[0.78rem] leading-relaxed text-mist/40">
          Every project above uses royalty-free Unsplash placeholder photography, flagged as{" "}
          <code className="rounded bg-mist/10 px-1.5 py-0.5">placeholder: true</code> in{" "}
          <code className="rounded bg-mist/10 px-1.5 py-0.5">config/gallery.ts</code>. Swap in real job photos before
          launch — see the README.
        </p>
      </div>

      {/* Horizontal scroll-snap rail with parallax */}
      <section className="section-light bg-mist py-20 sm:py-24" aria-labelledby="gallery-rail-heading">
        <div className="container-x">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow eyebrow-dark flex items-center gap-3">
                <span aria-hidden className="inline-block h-px w-8 bg-ember-deep/70" />
                The work, end to end
              </p>
              <h2 id="gallery-rail-heading" className="mt-3 text-display-sm text-ink">
                Scroll through a year of Portland fixes.
              </h2>
            </div>
            <p className="flex items-center gap-2 text-[0.82rem] font-medium text-stone-dark">
              <Icon name="drag" size={16} className="text-ember-deep" />
              Swipe or scroll sideways
            </p>
          </div>
        </div>
        <div
          ref={railRef}
          className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-[var(--gutter)] pb-4"
          tabIndex={0}
          aria-label="Project rail — scroll horizontally"
        >
          {galleryProjects.map((project, i) => (
            <RailCard
              key={project.id}
              project={project}
              number={i + 1}
              railRef={railRef}
              onOpen={() => openLightbox(project, "rail")}
            />
          ))}
          <div aria-hidden className="w-1 shrink-0" />
        </div>
      </section>

      <AnimatePresence>
        {lightboxProject ? (
          <Lightbox
            project={lightboxProject}
            index={lightboxIndex}
            total={filtered.length}
            onClose={closeLightbox}
            onPrev={goPrev}
            onNext={goNext}
          />
        ) : null}
      </AnimatePresence>
    </>
  )
}
