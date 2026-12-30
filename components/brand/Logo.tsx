"use client"

import { useCallback, useEffect, useMemo, useRef } from "react"
import { motion, useAnimationControls, useReducedMotion } from "framer-motion"
import { cn } from "@/lib/utils"

interface LogoMarkProps {
  size?: number
  className?: string
  /** Trigger the hammer-tap + heartbeat pulse on mount and periodically. */
  animate?: boolean
  /** Accessible label; pass null when decorative (wordmark already labels the link). */
  title?: string | null
  /**
   * Hammer silhouette. "classic" is the compact brand mark; "framing" is a
   * carpenter's claw hammer (flat striking face + curved claw + flared grip)
   * used for the oversized watermark behind the closing CTA.
   * "heartHammer" is a combined mark integrating a heart with a hammer claw.
   */
  hammerVariant?: "classic" | "framing" | "heartHammer"
}

/**
 * Heart & Hammer mark: a heart being tapped by a hammer.
 * Micro-animation: hammer winds up, strikes, heart pulses (heartbeat), settles.
 */
export function LogoMark({
  size = 40,
  className,
  animate = true,
  title = "Heart & Hammer",
  hammerVariant = "classic",
}: LogoMarkProps) {
  const reduce = useReducedMotion()
  const hammer = useAnimationControls()
  const heart = useAnimationControls()
  const ring = useAnimationControls()
  const reducedRef = useRef(Boolean(reduce))
  reducedRef.current = Boolean(reduce)

  const tap = useCallback(async () => {
    if (reducedRef.current) return
    hammer.start({
      rotate: [-34, 8, -34, 8, 0],
      transition: { duration: 1.05, times: [0, 0.22, 0.46, 0.68, 1], ease: "easeInOut" },
    })
    heart.start({
      scale: [1, 1, 1.13, 1, 1.07, 1],
      transition: { duration: 1.2, times: [0, 0.2, 0.28, 0.44, 0.54, 0.74], ease: "easeOut" },
    })
    ring.start({
      scale: [0.5, 1.9],
      opacity: [0.65, 0],
      transition: { duration: 0.9, delay: 0.24, ease: "easeOut" },
    })
  }, [hammer, heart, ring])

  useEffect(() => {
    if (!animate || Boolean(reduce)) return
    tap()
    const id = window.setInterval(tap, 7000)
    return () => window.clearInterval(id)
  }, [animate, reduce, tap])
  const titleId = useMemo(() => `logo-${Math.random().toString(36).slice(2, 8)}`, [])

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={cn("shrink-0 overflow-visible", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-labelledby={title ? titleId : undefined}
      onMouseEnter={animate ? tap : undefined}
    >
      {title ? <title id={titleId}>{title}</title> : null}

      {/* impact ring */}
      <motion.circle
        cx="26"
        cy="24"
        r="13"
        stroke="rgb(var(--ember))"
        strokeWidth="1.6"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={ring}
        style={{ transformOrigin: "26px 24px", opacity: 0 }}
      />

      {/* heart */}
      <motion.g animate={heart} style={{ transformOrigin: "24px 26px" }}>
        <path
          d="M24 42.2S5.6 31.4 5.6 19.4C5.6 13.4 10.1 8.8 15.8 8.8c3.2 0 6.1 1.5 8.2 4 2.1-2.5 5-4 8.2-4 5.7 0 10.2 4.6 10.2 10.6C42.4 31.4 24 42.2 24 42.2Z"
          fill="currentColor"
        />
      </motion.g>

      {/* hammer */}
      <motion.g
        animate={hammer}
        style={{ transformOrigin: "32px 13px" }}
        initial={{ rotate: 0 }}
      >
        <g transform="rotate(38 26 24)">
          {hammerVariant === "framing" ? (
            <>
              {/* flared carpenter's grip */}
              <path
                d="M24.3 15.2h3.4c.5 0 .9.4.9.9l.9 18.4c.1 1.8-1 3.2-2.8 3.2h-1.4c-1.8 0-2.9-1.4-2.8-3.2l.9-18.4c0-.5.4-.9.9-.9Z"
                fill="rgb(var(--ember))"
              />
              {/* framing-hammer head: striking face left, waist, eye, curved claw right */}
              <path
                d="M14.7 9.3H19.6C20.4 9.3 21 9.9 21.2 10.7L21.4 10.9H22.8C23.4 10.9 23.9 10.5 24.4 10C24.8 9.6 25.2 9.5 25.8 9.5H29.4C33.8 9.5 37.1 11.9 39 16.5C39.5 17.7 38.7 18.9 37.4 18.5C36.7 18.3 36.1 17.5 35.4 16.4C33.9 14.2 31.3 13.7 29.3 14.9C28.6 15.3 28.2 16.1 28 17C27.8 18 27.1 18.8 25.8 18.8H24.8C24.1 18.8 23.6 18.3 23.3 17.7L23.1 17.5H21.7L21.4 17.8C21.1 18.4 20.6 18.8 19.9 18.8H14.8C13.8 18.8 13.2 18.1 13.2 17.1V14.9C13.2 13.9 13.9 12.2 14.7 12.2Z"
                fill="rgb(var(--ember))"
              />
              {/* face highlight */}
              <path
                d="M15.6 11.2v5.8"
                stroke="rgb(255 255 255 / 0.42)"
                strokeWidth="1"
                strokeLinecap="round"
              />
            </>
          ) : hammerVariant === "heartHammer" ? (
            <>
              {/* heart-negative-space hammer head */}
              <path
                d="M12 14c1.5 0 3-1.3 3-3v-2c0-1.5-1.3-3-3-3s-3 1.3-3 3v2c0 1.5 1.3 3 3 3m0 2c-2.2 0-4-1.8-4-4h2c0 1.5 1.3 3 3 3s3-1.5 3-3h-2c0 2.2 1.8 4 4 4s4-1.8 4-4h-2c0 1.5 1.3 3 3 3s3-1.5 3-3h-3a4 4 0 0 1-4 4Z"
                fill="currentColor"
              />
              {/* heart outline within hammer head */}
              <path
                d="M16 16c0-2.2-1.8-4-4-4s-4 1.8-4 4v2c0 2.2 1.8 4 4 4s4-1.8 4-4v-2Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              {/* hammer handle */}
              <rect x="21" y="12" width="3" height="20" rx="1" fill="currentColor" />
              {/* hammer head highlight */}
              <path d="M14 12h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </>
          ) : (
            <>
              {/* handle */}
              <rect x="24.2" y="15" width="3.4" height="24" rx="1.7" fill="rgb(var(--ember))" />
              {/* head */}
              <path d="M14.5 10.2h21.2c1 0 1.8.8 1.8 1.8v4.4c0 1-.8 1.8-1.8 1.8h-6.3l-2-2.1h-4.2l-2 2.1h-6.7c-1 0-1.8-.8-1.8-1.8V12c0-1 .8-1.8 1.8-1.8Z" fill="rgb(var(--ember))" />
              {/* highlight */}
              <path d="M17 12.6h13" stroke="rgb(255 255 255 / 0.45)" strokeWidth="1.1" strokeLinecap="round" />
            </>
          )}
        </g>
      </motion.g>
    </svg>
  )
}

interface LogoProps {
  className?: string
  markClassName?: string
  size?: number
  animate?: boolean
  href?: string | null
  /** Show the wordmark text next to the mark */
  showWordmark?: boolean
}

export function Logo({ className, markClassName, size = 38, animate = true, showWordmark = true }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark size={size} className={markClassName} animate={animate} title={showWordmark ? null : "Heart & Hammer"} />
      {showWordmark ? (
        <span className="font-display text-[1.32rem] font-semibold leading-none tracking-[-0.02em]">
          Heart <span className="text-ember">&amp;</span> Hammer
        </span>
      ) : null}
    </span>
  )
}
