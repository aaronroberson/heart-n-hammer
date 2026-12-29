"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { LogoMark } from "@/components/brand/Logo"

/**
 * First-visit brand loader: hammer tap, heartbeat pulse, wordmark mask-lift.
 * Plays once per browser session, never for reduced-motion users, and lifts away
 * like a curtain so it never blocks navigation.
 */
export function Loader() {
  const reduce = useReducedMotion()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (reduce) return
    try {
      if (window.sessionStorage.getItem("hh-loader-seen")) return
      window.sessionStorage.setItem("hh-loader-seen", "1")
    } catch {
      /* storage may be unavailable in private modes — still show once */
    }
    setVisible(true)
    const timer = window.setTimeout(() => setVisible(false), 1450)
    return () => window.clearTimeout(timer)
  }, [reduce])

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          className="fixed inset-0 z-[160] grid place-items-center overflow-hidden bg-ink"
          initial={{ y: 0 }}
          exit={{ y: "-101%" }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          aria-hidden="true"
        >
          <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_45%,rgb(var(--fir)/0.55),transparent_70%)]" />
          <div className="relative flex flex-col items-center gap-5">
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="text-ember"
            >
              <LogoMark size={72} animate title={null} />
            </motion.div>
            <div className="overflow-hidden">
              <motion.p
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.65, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="font-display text-[1.6rem] font-semibold leading-none tracking-[-0.03em] text-mist"
              >
                Heart <span className="text-ember">&amp;</span> Hammer
              </motion.p>
            </div>
            <div className="h-px w-40 overflow-hidden bg-mist/15">
              <motion.div
                className="h-full w-full origin-left bg-ember"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
