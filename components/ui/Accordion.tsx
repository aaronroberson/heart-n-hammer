"use client"

import { useId, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Icon } from "@/components/brand/Icons"
import { cn } from "@/lib/utils"

export interface AccordionItem {
  q: string
  a: string
}

interface AccordionProps {
  items: AccordionItem[]
  variant?: "dark" | "light"
  idPrefix?: string
  defaultOpen?: number | null
  className?: string
}

/** FAQ accordion with height animation and a plus→close icon morph. */
export function Accordion({ items, variant = "dark", idPrefix, defaultOpen = 0, className }: AccordionProps) {
  const autoId = useId()
  const prefix = idPrefix ?? autoId
  const [open, setOpen] = useState<number | null>(defaultOpen)
  const reduce = useReducedMotion()
  const light = variant === "light"

  return (
    <div className={cn("divide-y", light ? "divide-ink/10" : "divide-mist/10", className)}>
      {items.map((item, i) => {
        const isOpen = open === i
        const buttonId = `${prefix}-trigger-${i}`
        const panelId = `${prefix}-panel-${i}`
        return (
          <div key={item.q} className="group">
            <h3 className="m-0">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : i)}
                className={cn(
                  "flex w-full items-center justify-between gap-6 py-5 text-left font-display text-[1.08rem] font-medium leading-snug tracking-[-0.01em] transition-colors duration-300 sm:text-[1.18rem]",
                  light ? "text-ink hover:text-ember-deep" : "text-mist hover:text-ember-bright",
                )}
              >
                <span>{item.q}</span>
                <span
                  className={cn(
                    "grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-all duration-500",
                    light ? "border-ink/15" : "border-mist/15",
                    isOpen
                      ? "rotate-45 border-ember bg-ember text-ink"
                      : light
                        ? "text-ink/70 group-hover:border-ember-deep group-hover:text-ember-deep"
                        : "text-mist/70 group-hover:border-ember group-hover:text-ember",
                  )}
                  style={{ transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)" }}
                  aria-hidden="true"
                >
                  <Icon name="plus" size={16} strokeWidth={2} />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={reduce ? { duration: 0.01 } : { height: { duration: 0.45, ease: [0.16, 1, 0.3, 1] }, opacity: { duration: 0.3 } }}
                  className="overflow-hidden"
                >
                  <p className={cn("max-w-[62ch] pb-6 pr-10 text-[0.97rem] leading-relaxed", light ? "text-stone-dark" : "text-mist/70")}>
                    {item.a}
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}
