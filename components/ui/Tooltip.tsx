"use client"

import { useId, useRef, useState, type ReactElement, type ReactNode } from "react"
import {
  FloatingArrow,
  FloatingPortal,
  arrow,
  autoUpdate,
  flip,
  offset,
  safePolygon,
  shift,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useInteractions,
  useMergeRefs,
  useRole,
  type Placement,
} from "@floating-ui/react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { cn } from "@/lib/utils"

interface TooltipProps {
  content: ReactNode
  children: ReactElement
  placement?: Placement
  className?: string
  /** Adds a hidden description for screen readers when the visible trigger has no text of its own. */
  ariaLabel?: string
}

/**
 * Floating UI tooltip: offset + flip + shift + arrow middleware, spring-in animation,
 * hover + keyboard focus, dismiss on Escape / outside press.
 */
export function Tooltip({ content, children, placement = "top", className, ariaLabel }: TooltipProps) {
  const [open, setOpen] = useState(false)
  const arrowRef = useRef<SVGSVGElement | null>(null)
  const reduce = useReducedMotion()
  const id = useId()

  const { refs, floatingStyles, context, middlewareData } = useFloating({
    open,
    onOpenChange: setOpen,
    placement,
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(10),
      flip({ padding: 12, fallbackPlacements: ["bottom", "top", "right", "left"] }),
      shift({ padding: 12 }),
      arrow({ element: arrowRef, padding: 8 }),
    ],
  })

  const hover = useHover(context, {
    move: false,
    delay: { open: 60, close: 80 },
    handleClose: safePolygon({ blockPointerEvents: false }),
  })
  const focus = useFocus(context)
  const dismiss = useDismiss(context)
  const role = useRole(context, { role: "tooltip" })
  const { getReferenceProps, getFloatingProps } = useInteractions([hover, focus, dismiss, role])

  const childRef = (children as unknown as { ref?: React.Ref<HTMLElement> }).ref
  const mergedRef = useMergeRefs([refs.setReference, childRef ?? null])

  const arrowX = middlewareData.arrow?.x
  const arrowY = middlewareData.arrow?.y
  const staticSide = { top: "bottom", right: "left", bottom: "top", left: "right" }[
    context.placement.split("-")[0] as "top" | "right" | "bottom" | "left"
  ]

  return (
    <>
      {cloneWithProps(children, {
        ref: mergedRef,
        ...getReferenceProps({
          "aria-describedby": open ? id : undefined,
          "aria-label": ariaLabel,
        }),
      })}
      <FloatingPortal>
        <AnimatePresence>
          {open ? (
            <motion.div
              ref={refs.setFloating}
              id={id}
              style={{ ...floatingStyles, zIndex: 90 }}
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 4 }}
              transition={
                reduce
                  ? { duration: 0.12 }
                  : { type: "spring", stiffness: 520, damping: 30, mass: 0.6 }
              }
              className={cn(
                "pointer-events-none max-w-[280px] rounded-xl border border-mist/15 bg-ink/95 px-3.5 py-2.5 text-left text-[0.78rem] leading-[1.45] text-mist shadow-lift backdrop-blur-md",
                className,
              )}
              {...getFloatingProps()}
            >
              {content}
              <FloatingArrow
                ref={arrowRef}
                context={context}
                width={12}
                height={6}
                tipRadius={1.5}
                className="fill-ink"
                stroke="rgb(var(--mist) / 0.15)"
                strokeWidth={1}
                style={{
                  ...(arrowX != null ? { left: arrowX } : {}),
                  ...(arrowY != null ? { top: arrowY } : {}),
                  [staticSide]: "-6px",
                }}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </FloatingPortal>
    </>
  )
}

type AnyProps = Record<string, unknown>

function cloneWithProps(element: ReactElement, props: AnyProps): ReactElement {
  return {
    ...element,
    props: {
      ...(element.props as AnyProps),
      ...props,
    },
  } as unknown as ReactElement
}
