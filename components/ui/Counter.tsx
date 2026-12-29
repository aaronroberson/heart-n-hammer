"use client"

import { useEffect, useRef, useState } from "react"
import { useInView, useReducedMotion } from "framer-motion"

interface CounterProps {
  value: number
  format?: (n: number) => string
  duration?: number
  start?: number
  className?: string
}

/**
 * Count-up numeral. Starts when scrolled into view, once.
 * Renders the final value immediately for reduced-motion users.
 */
export function Counter({ value, format = (n) => Math.round(n).toLocaleString("en-US"), duration = 1.5, start = 0, className }: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  const reduce = useReducedMotion()
  const [display, setDisplay] = useState(reduce ? value : start)

  useEffect(() => {
    if (reduce) {
      setDisplay(value)
      return
    }
    if (!inView) return
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / (duration * 1000))
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t)
      setDisplay(start + (value - start) * eased)
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, value, start, duration, reduce])

  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true" className="tabular-nums">
        {format(display)}
      </span>
      <span className="sr-only">{format(value)}</span>
    </span>
  )
}
