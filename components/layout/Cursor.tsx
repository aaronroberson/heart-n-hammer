"use client"

import { useEffect, useState } from "react"
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion"

/**
 * Custom cursor: a copper dot with a trailing ring that grows over interactive elements.
 * Fine pointers only, never for reduced-motion users (native cursor stays visible).
 */
export function Cursor() {
  const reduce = useReducedMotion()
  const [enabled, setEnabled] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [hidden, setHidden] = useState(true)

  const rawX = useMotionValue(-100)
  const rawY = useMotionValue(-100)
  const dotX = useSpring(rawX, { stiffness: 900, damping: 45, mass: 0.25 })
  const dotY = useSpring(rawY, { stiffness: 900, damping: 45, mass: 0.25 })
  const ringX = useSpring(rawX, { stiffness: 260, damping: 26, mass: 0.5 })
  const ringY = useSpring(rawY, { stiffness: 260, damping: 26, mass: 0.5 })

  useEffect(() => {
    if (reduce) return
    const fine = window.matchMedia("(pointer: fine)")
    if (!fine.matches) return

    setEnabled(true)
    const root = document.documentElement
    root.classList.add("has-custom-cursor")

    const interactiveSelector =
      'a, button, [role="button"], [role="slider"], [role="combobox"], input, select, textarea, label, summary, [data-cursor]'

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      rawX.set(e.clientX)
      rawY.set(e.clientY)
      setHidden(false)
      const target = e.target as Element | null
      setHovering(Boolean(target?.closest?.(interactiveSelector)))
    }
    const onDown = () => setPressed(true)
    const onUp = () => setPressed(false)
    const onLeave = () => setHidden(true)
    const onEnter = () => setHidden(false)

    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerdown", onDown, { passive: true })
    window.addEventListener("pointerup", onUp, { passive: true })
    document.documentElement.addEventListener("mouseleave", onLeave)
    document.documentElement.addEventListener("mouseenter", onEnter)

    return () => {
      root.classList.remove("has-custom-cursor")
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      document.documentElement.removeEventListener("mouseleave", onLeave)
      document.documentElement.removeEventListener("mouseenter", onEnter)
    }
  }, [rawX, rawY, reduce])

  if (!enabled) return null

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[130] hidden md:block">
      <motion.div
        className="absolute left-0 top-0"
        style={{ x: dotX, y: dotY, opacity: hidden ? 0 : 1 }}
      >
        <div
          className="h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember transition-transform duration-200"
          style={{ transform: pressed ? "translate(-50%, -50%) scale(0.65)" : "translate(-50%, -50%) scale(1)" }}
        />
      </motion.div>
      <motion.div
        className="absolute left-0 top-0"
        style={{ x: ringX, y: ringY, opacity: hidden ? 0 : 1 }}
      >
        <div
          className="h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-[transform,border-color,background-color] duration-300"
          style={{
            transform: pressed
              ? "translate(-50%, -50%) scale(0.8)"
              : hovering
                ? "translate(-50%, -50%) scale(1.65)"
                : "translate(-50%, -50%) scale(1)",
            borderColor: hovering ? "rgb(var(--ember-bright))" : "rgb(var(--mist) / 0.45)",
            backgroundColor: hovering ? "rgb(var(--ember) / 0.12)" : "transparent",
          }}
        />
      </motion.div>
    </div>
  )
}
