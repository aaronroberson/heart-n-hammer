"use client"

import Image from "next/image"
import { useCallback, useRef, useState } from "react"
import { LogoMark } from "@/components/brand/Logo"
import { Icon } from "@/components/brand/Icons"
import { clamp, cn } from "@/lib/utils"

export interface CompareImage {
  src: string
  blurDataURL: string
  alt: string
}

interface BeforeAfterProps {
  before: CompareImage
  after: CompareImage
  /** Accessible name for the comparison slider. */
  label: string
  priority?: boolean
  className?: string
  initial?: number
  sizes?: string
  /** Hide the floating "Drag to compare" hint (e.g. inside the lightbox where controls are obvious). */
  hideHint?: boolean
  /** Disable pointer dragging (e.g. when a parent handles swiping). */
  disablePointer?: boolean
}

/**
 * Draggable before/after comparison with a copper heart-and-hammer handle.
 * Pointer, touch and keyboard (arrow keys, Home/End) all work.
 */
export function BeforeAfter({
  before,
  after,
  label,
  priority = false,
  className,
  initial = 50,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  hideHint = false,
  disablePointer = false,
}: BeforeAfterProps) {
  const [pos, setPos] = useState(initial)
  const [dragging, setDragging] = useState(false)
  const [interacted, setInteracted] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const updateFromClientX = useCallback((clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0) return
    setPos(clamp(((clientX - rect.left) / rect.width) * 100, 0, 100))
  }, [])

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disablePointer) return
    if (e.pointerType === "mouse" && e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
    setInteracted(true)
    updateFromClientX(e.clientX)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    updateFromClientX(e.clientX)
  }

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    setDragging(false)
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 4
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault()
      setPos((p) => clamp(p - step, 0, 100))
      setInteracted(true)
    } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault()
      setPos((p) => clamp(p + step, 0, 100))
      setInteracted(true)
    } else if (e.key === "Home") {
      e.preventDefault()
      setPos(0)
      setInteracted(true)
    } else if (e.key === "End") {
      e.preventDefault()
      setPos(100)
      setInteracted(true)
    }
  }

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={0}
      aria-label={`Before and after comparison: ${label}`}
      aria-orientation="horizontal"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pos)}
      aria-valuetext={`${Math.round(pos)}% after`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
      className={cn(
        "group/compare relative select-none overflow-hidden bg-ink outline-offset-[-3px]",
        dragging ? "cursor-ew-resize" : "cursor-col-resize",
        className,
      )}
      style={{ touchAction: "pan-y" }}
    >
      <Image
        src={before.src}
        alt={before.alt}
        fill
        sizes={sizes}
        priority={priority}
        placeholder="blur"
        blurDataURL={before.blurDataURL}
        className="pointer-events-none object-cover"
        draggable={false}
      />

      {/* After image, revealed from the right of the divider */}
      <div className="pointer-events-none absolute inset-0" style={{ clipPath: `inset(0 0 0 ${pos}%)` }}>
        <Image
          src={after.src}
          alt={after.alt}
          fill
          sizes={sizes}
          priority={priority}
          placeholder="blur"
          blurDataURL={after.blurDataURL}
          className="object-cover"
          draggable={false}
        />
      </div>

      {/* Labels */}
      <span
        className="pointer-events-none absolute left-3.5 top-3.5 rounded-pill bg-ink/75 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-mist backdrop-blur-sm transition-opacity duration-300 sm:left-4 sm:top-4"
        style={{ opacity: pos > 14 ? 1 : 0 }}
      >
        Before
      </span>
      <span
        className="pointer-events-none absolute right-3.5 top-3.5 rounded-pill bg-ember px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ink transition-opacity duration-300 sm:right-4 sm:top-4"
        style={{ opacity: pos < 86 ? 1 : 0 }}
      >
        After
      </span>

      {/* Divider + copper heart-and-hammer handle */}
      <div className="pointer-events-none absolute inset-y-0 z-10" style={{ left: `${pos}%` }}>
        <div className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-ember/90 shadow-[0_0_18px_rgb(var(--ember)/0.6)]" />
        <div
          className={cn(
            "absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-ember bg-ink text-ember shadow-glow-sm transition-transform duration-200 sm:h-12 sm:w-12",
            dragging ? "scale-95" : "group-hover/compare:scale-105",
          )}
        >
          <LogoMark size={24} animate={false} title={null} />
          <span className="sr-only">Drag to compare</span>
        </div>
        <span aria-hidden className="absolute left-1/2 top-1/2 hidden h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ember/40 opacity-60 sm:flex" style={{ transform: "translate(-50%, -50%) scale(1.55)" }} />
      </div>

      {/* Hover hint */}
      {!hideHint && !interacted ? (
        <span className="pointer-events-none absolute bottom-3.5 left-1/2 z-10 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-pill border border-mist/20 bg-ink/80 px-3.5 py-1.5 text-[0.74rem] font-medium text-mist opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover/compare:opacity-100 sm:bottom-4">
          <Icon name="drag" size={14} className="text-ember" />
          Drag to compare
        </span>
      ) : null}
    </div>
  )
}
