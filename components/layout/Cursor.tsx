"use client"

import { useEffect, useState } from "react"
import { motion, useAnimationControls, useMotionValue, useReducedMotion, useSpring } from "framer-motion"

/**
 * Custom cursor: a copper hammer that follows the pointer, lifts over interactive elements,
 * and swings like a hammer strike on click (with a small impact ring at the exact press point).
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
  const hammerX = useSpring(rawX, { stiffness: 900, damping: 45, mass: 0.3 })
  const hammerY = useSpring(rawY, { stiffness: 900, damping: 45, mass: 0.3 })
  const hammer = useAnimationControls()
  const ring = useAnimationControls()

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
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      setPressed(true)
      hammer.start({
        rotate: [-42, -78, -32, -42],
        transition: { duration: 0.4, times: [0, 0.3, 0.68, 1], ease: "easeInOut" },
      })
      ring.start({
        scale: [0.25, 1.8],
        opacity: [0.9, 0],
        transition: { duration: 0.5, ease: "easeOut" },
      })
    }
    const onUp = () => setPressed(false)
    const onLeave = () => setHidden(true)
    const onEnter = () => setHidden(false)

    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerdown", onDown, { passive: true })
    window.addEventListener("pointerup", onUp, { passive: true })
    window.addEventListener("pointercancel", onUp, { passive: true })
    document.documentElement.addEventListener("mouseleave", onLeave)
    document.documentElement.addEventListener("mouseenter", onEnter)

    return () => {
      root.classList.remove("has-custom-cursor")
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
      document.documentElement.removeEventListener("mouseleave", onLeave)
      document.documentElement.removeEventListener("mouseenter", onEnter)
    }
  }, [hammer, rawX, rawY, reduce, ring])

  if (!enabled) return null

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[130] hidden md:block">
      {/* Impact ring — placed at the raw press point with no spring lag */}
      <motion.div className="absolute left-0 top-0" style={{ x: rawX, y: rawY }}>
        <motion.span
          className="absolute -left-4 -top-4 block h-8 w-8 rounded-full border-2 border-ember-bright"
          initial={{ scale: 0.25, opacity: 0 }}
          animate={ring}
        />
      </motion.div>

      {/* Hammer cursor — the bottom-left corner of its head sits on the pointer hotspot */}
      <motion.div className="absolute left-0 top-0" style={{ x: hammerX, y: hammerY, opacity: hidden ? 0 : 1 }}>
        <div
          className="transition-transform duration-200 ease-out"
          style={{
            transformOrigin: "6px 22px",
            transform: `scale(${hovering ? 1.14 : pressed ? 0.94 : 1})`,
          }}
        >
          <svg
            width="46"
            height="46"
            viewBox="0 0 46 46"
            fill="none"
            className="absolute left-0 top-0 overflow-visible"
            style={{
              filter:
                "drop-shadow(0 1.2px 1.4px rgb(var(--ink) / 0.6)) drop-shadow(0 0 6px rgb(var(--ember) / 0.25))",
            }}
          >
            <defs>
              <linearGradient id="cursor-hammer-head" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="rgb(var(--ember-bright))" />
                <stop offset="1" stopColor="rgb(var(--ember))" />
              </linearGradient>
              <linearGradient id="cursor-hammer-handle" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="rgb(var(--ember))" />
                <stop offset="1" stopColor="rgb(var(--ember-deep))" />
              </linearGradient>
            </defs>

            {/* Pivots around the hotspot at (6, 22) so the strike swings from the head */}
            <motion.g
              animate={hammer}
              initial={{ rotate: -42 }}
              style={{ transformOrigin: "6px 22px" }}
            >
              {/* Shapes translated so the striking face's bottom-left corner is at (6, 22) */}
              <g transform="translate(-8.5 3.8)">
                {/* handle */}
                <rect
                  x="24.2"
                  y="15"
                  width="3.4"
                  height="24"
                  rx="1.7"
                  fill="url(#cursor-hammer-handle)"
                  stroke="rgb(var(--ink))"
                  strokeWidth="0.9"
                />
                {/* head */}
                <path
                  d="M14.5 10.2h21.2c1 0 1.8.8 1.8 1.8v4.4c0 1-.8 1.8-1.8 1.8h-6.3l-2-2.1h-4.2l-2 2.1h-6.7c-1 0-1.8-.8-1.8-1.8V12c0-1 .8-1.8 1.8-1.8Z"
                  fill="url(#cursor-hammer-head)"
                  stroke="rgb(var(--ink))"
                  strokeWidth="0.9"
                  strokeLinejoin="round"
                />
                {/* highlight */}
                <path
                  d="M17 12.6h13"
                  stroke="rgb(255 255 255 / 0.5)"
                  strokeWidth="1.1"
                  strokeLinecap="round"
                />
              </g>
            </motion.g>
          </svg>
        </div>
      </motion.div>
    </div>
  )
}
