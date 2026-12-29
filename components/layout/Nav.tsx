"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  FloatingFocusManager,
  FloatingPortal,
  autoUpdate,
  flip,
  offset,
  shift,
  size,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
} from "@floating-ui/react"
import { AnimatePresence, motion } from "framer-motion"
import { Logo } from "@/components/brand/Logo"
import { Icon } from "@/components/brand/Icons"
import { Magnetic } from "@/components/ui/Magnetic"
import { site } from "@/config/site"
import { cn } from "@/lib/utils"

const NAV_LINKS = [
  { href: "/services", label: "Services", index: "01" },
  { href: "/estimate", label: "Estimate", index: "02" },
  { href: "/gallery", label: "Gallery", index: "03" },
  { href: "/about", label: "About", index: "04" },
  { href: "/contact", label: "Contact", index: "05" },
]

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function Nav() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: "bottom-end",
    strategy: "fixed",
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(12),
      flip({ padding: 12 }),
      shift({ padding: 12 }),
      size({
        padding: 12,
        apply({ availableWidth, availableHeight, elements }) {
          elements.floating.style.maxWidth = `${Math.min(availableWidth, 400)}px`
          elements.floating.style.maxHeight = `${Math.max(200, Math.min(availableHeight, 620))}px`
        },
      }),
    ],
  })
  const click = useClick(context)
  const dismiss = useDismiss(context, { outsidePressEvent: "mousedown" })
  const role = useRole(context, { role: "dialog" })
  const { getReferenceProps, getFloatingProps } = useInteractions([click, dismiss, role])

  const solid = scrolled || open

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-[80] h-[var(--nav-h)] transition-[background-color,border-color,backdrop-filter] duration-500",
        solid
          ? "border-b border-mist/10 bg-ink/90 backdrop-blur-xl"
          : "border-b border-transparent bg-gradient-to-b from-ink/80 via-ink/35 to-transparent",
      )}
    >
      <div className="container-x flex h-full items-center justify-between gap-4">
        <Link
          href="/"
          aria-label={`${site.name} — home`}
          className="group inline-flex items-center text-mist transition-colors hover:text-mist"
        >
          <Logo size={36} animate markClassName="text-ember" />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const active = isActive(pathname, link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "link-wipe rounded-pill px-4 py-2 text-[0.9rem] font-medium transition-colors duration-300",
                  active ? "text-ember-bright" : "text-mist/80 hover:text-mist",
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href={`tel:${site.ownerPhoneHref}`}
            className="hidden items-center gap-2 rounded-pill px-3 py-2 text-[0.86rem] font-medium text-mist/80 transition-colors hover:text-ember-bright xl:inline-flex"
          >
            <Icon name="phone" size={15} />
            {site.ownerPhone}
          </a>
          <Magnetic className="hidden sm:inline-flex" strength={8}>
            <Link href="/estimate" className="btn btn-ember !px-5 !py-2.5 text-[0.86rem]">
              Instant estimate
              <Icon name="arrow-right" size={15} />
            </Link>
          </Magnetic>

          <button
            ref={refs.setReference}
            type="button"
            {...getReferenceProps({
              "aria-label": open ? "Close menu" : "Open menu",
              "aria-controls": "mobile-nav",
            })}
            className="grid h-11 w-11 place-items-center rounded-full border border-mist/20 text-mist transition-colors hover:border-ember hover:text-ember lg:hidden"
          >
            <span className="relative block h-4 w-5" aria-hidden="true">
              <span
                className={cn(
                  "absolute left-0 top-0.5 h-[1.5px] w-5 rounded bg-current transition-transform duration-300",
                  open && "translate-y-[5.5px] rotate-45",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 top-1/2 h-[1.5px] w-5 -translate-y-1/2 rounded bg-current transition-opacity duration-200",
                  open && "opacity-0",
                )}
              />
              <span
                className={cn(
                  "absolute bottom-0.5 left-0 h-[1.5px] w-5 rounded bg-current transition-transform duration-300",
                  open && "-translate-y-[5.5px] -rotate-45",
                )}
              />
            </span>
          </button>
        </div>
      </div>

      <FloatingPortal>
        <AnimatePresence>
          {open ? (
            <div ref={refs.setFloating} style={floatingStyles} className="z-[90]">
              <FloatingFocusManager context={context} modal={false}>
                <motion.div
                  id="mobile-nav"
                  initial={{ opacity: 0, y: -10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  {...getFloatingProps()}
                  className="origin-top-right overflow-y-auto rounded-[1.4rem] border border-mist/15 bg-ink/95 p-3 shadow-lift backdrop-blur-2xl no-scrollbar"
                >
                  <nav aria-label="Mobile" className="flex flex-col">
                    {NAV_LINKS.map((link) => {
                      const active = isActive(pathname, link.href)
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setOpen(false)}
                          className={cn(
                            "group flex items-center justify-between gap-4 rounded-2xl px-4 py-3.5 transition-colors",
                            active ? "bg-ember/10 text-ember-bright" : "text-mist hover:bg-mist/5 hover:text-ember-bright",
                          )}
                        >
                          <span className="flex items-baseline gap-3">
                            <span className="font-sans text-[0.68rem] font-semibold tracking-[0.16em] text-mist/40">
                              {link.index}
                            </span>
                            <span className="font-display text-[1.45rem] font-medium leading-none tracking-[-0.02em]">
                              {link.label}
                            </span>
                          </span>
                          <Icon
                            name="arrow-up-right"
                            size={18}
                            className="text-mist/40 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ember"
                          />
                        </Link>
                      )
                    })}
                  </nav>
                  <div className="mt-3 space-y-3 border-t border-mist/10 px-4 pb-2 pt-4">
                    <Link href="/estimate" onClick={() => setOpen(false)} className="btn btn-ember w-full">
                      Get an instant estimate
                      <Icon name="arrow-right" size={16} />
                    </Link>
                    <div className="flex items-center justify-between gap-3 text-[0.8rem] text-mist/60">
                      <a href={`tel:${site.ownerPhoneHref}`} className="inline-flex items-center gap-2 hover:text-ember-bright">
                        <Icon name="phone" size={14} />
                        {site.ownerPhone}
                      </a>
                      <span className="inline-flex items-center gap-1.5">
                        <Icon name="clock" size={14} />
                        {site.hours.daysShort} {site.hours.display}
                      </span>
                    </div>
                  </div>
                </motion.div>
              </FloatingFocusManager>
            </div>
          ) : null}
        </AnimatePresence>
      </FloatingPortal>
    </header>
  )
}
