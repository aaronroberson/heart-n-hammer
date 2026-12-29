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
}

/**
 * Heart & Hammer mark: a heart being tapped by a hammer.
 * Micro-animation: hammer winds up, strikes, heart pulses (heartbeat), settles.
 */
export function LogoMark({ size = 40, className, animate = true, title = "Heart & Hammer" }: LogoMarkProps) {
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
          {/* handle */}
          <rect x="24.2" y="15" width="3.4" height="24" rx="1.7" fill="rgb(var(--ember))" />
          {/* head */}
          <path d="M14.5 10.2h21.2c1 0 1.8.8 1.8 1.8v4.4c0 1-.8 1.8-1.8 1.8h-6.3l-2-2.1h-4.2l-2 2.1h-6.7c-1 0-1.8-.8-1.8-1.8V12c0-1 .8-1.8 1.8-1.8Z" fill="rgb(var(--ember))" />
          {/* highlight */}
          <path d="M17 12.6h13" stroke="rgb(255 255 255 / 0.45)" strokeWidth="1.1" strokeLinecap="round" />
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
