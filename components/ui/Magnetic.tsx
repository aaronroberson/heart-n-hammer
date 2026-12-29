"use client"

import { useRef, type ReactNode } from "react"
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion"
import { cn } from "@/lib/utils"

interface MagneticProps {
  children: ReactNode
  className?: string
  /** Maximum pull in pixels. */
  strength?: number
}

/** Wraps a button or link and pulls it gently toward the pointer. */
export function Magnetic({ children, className, strength = 12 }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const xRaw = useMotionValue(0)
  const yRaw = useMotionValue(0)
  const spring = { stiffness: 220, damping: 18, mass: 0.4 }
  const x = useSpring(xRaw, spring)
  const y = useSpring(yRaw, spring)

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)
    const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)
    xRaw.set(Math.max(-1, Math.min(1, relX)) * strength)
    yRaw.set(Math.max(-1, Math.min(1, relY)) * strength)
  }

  const handleLeave = () => {
    xRaw.set(0)
    yRaw.set(0)
  }

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ x, y }}
      className={cn("inline-flex", className)}
    >
      {children}
    </motion.div>
  )
}
