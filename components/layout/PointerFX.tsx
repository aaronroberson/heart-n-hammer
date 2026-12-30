"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"

interface Ripple {
  id: number
  x: number
  y: number
}

/**
 * Native cursor stays untouched. Clicking an interactive element emits a quiet
 * copper ripple at the press point — a small bit of tactile feedback, fine
 * pointers only, and never for reduced-motion users.
 */
export function PointerFX() {
  const reduce = useReducedMotion()
  const [enabled, setEnabled] = useState(false)
  const [ripples, setRipples] = useState<Ripple[]>([])
  const nextId = useRef(0)
  const timers = useRef<number[]>([])

  useEffect(() => {
    if (reduce) return
    if (!window.matchMedia("(pointer: fine)").matches) return
    setEnabled(true)

    const interactiveSelector =
      'a, button, [role="button"], [role="slider"], [role="combobox"], input, select, textarea, label, summary, [data-cursor]'

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      const target = e.target as Element | null
      if (!target?.closest?.(interactiveSelector)) return

      const id = ++nextId.current
      setRipples((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }])
      const timer = window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id))
      }, 480)
      timers.current.push(timer)
    }

    window.addEventListener("pointerdown", onDown, { passive: true })
    return () => {
      window.removeEventListener("pointerdown", onDown)
      timers.current.forEach((t) => window.clearTimeout(t))
      timers.current = []
    }
  }, [reduce])

  if (!enabled) return null

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[128] overflow-hidden">
      {ripples.map((r) => (
        <motion.span
          key={r.id}
          className="absolute block h-9 w-9 rounded-full border border-ember-bright/90"
          style={{ left: r.x, top: r.y, x: "-50%", y: "-50%" }}
          initial={{ scale: 0.35, opacity: 0.9 }}
          animate={{ scale: 1.75, opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="absolute inset-[38%] rounded-full bg-ember-bright/80" />
        </motion.span>
      ))}
    </div>
  )
}
