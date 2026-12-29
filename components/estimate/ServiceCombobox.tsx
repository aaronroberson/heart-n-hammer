"use client"

import { useEffect, useId, useMemo, useRef, useState } from "react"
import {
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
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Icon } from "@/components/brand/Icons"
import { categories, services, tierFromPrice, type Service } from "@/data/services"
import { cn } from "@/lib/utils"

interface ServiceComboboxProps {
  value: string | null
  onSelect: (slug: string) => void
}

interface Group {
  label: string
  items: Service[]
}

function matches(service: Service, query: string): boolean {
  if (!query) return true
  const q = query.toLowerCase()
  const categoryName = categories.find((c) => c.slug === service.category)?.name ?? ""
  const haystack = `${service.name} ${service.shortName} ${service.summary} ${service.cardBenefit} ${categoryName} ${service.slug.replace(/-/g, " ")}`.toLowerCase()
  return q.split(/\s+/).every((token) => haystack.includes(token))
}

/**
 * Accessible service picker built on Floating UI: searchable combobox trigger with a
 * portalled listbox, flip/shift/size middleware, grouped results, and full keyboard support.
 */
export function ServiceCombobox({ value, onSelect }: ServiceComboboxProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const uid = useId()
  const listboxId = `${uid}-listbox`

  const selected = value ? services.find((s) => s.slug === value) ?? null : null

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: (next) => {
      setOpen(next)
      if (!next) setQuery("")
    },
    placement: "bottom-start",
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(10),
      flip({ padding: 14, fallbackPlacements: ["top-start"] }),
      shift({ padding: 14 }),
      size({
        padding: 14,
        apply({ rects, availableHeight, elements }) {
          elements.floating.style.width = `${rects.reference.width}px`
          elements.floating.style.maxHeight = `${Math.min(availableHeight, 440)}px`
        },
      }),
    ],
  })

  const click = useClick(context)
  const dismiss = useDismiss(context)
  const role = useRole(context, { role: "dialog" })
  const { getReferenceProps, getFloatingProps } = useInteractions([click, dismiss, role])

  const trimmed = query.trim()
  const groups = useMemo<Group[]>(() => {
    const filtered = services.filter((s) => matches(s, trimmed))
    return categories
      .map((c) => ({
        label: c.name,
        items: filtered.filter((s) => s.category === c.slug),
      }))
      .filter((g) => g.items.length > 0)
  }, [trimmed])

  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups])

  useEffect(() => {
    setActiveIndex(0)
  }, [trimmed])

  useEffect(() => {
    if (!open) return
    const id = window.setTimeout(() => inputRef.current?.focus(), 30)
    return () => window.clearTimeout(id)
  }, [open])

  useEffect(() => {
    if (!open) return
    const el = listRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
    el?.scrollIntoView({ block: "nearest" })
  }, [activeIndex, open])

  const choose = (service: Service) => {
    onSelect(service.slug)
    setOpen(false)
    setQuery("")
  }

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActiveIndex((i) => (flat.length === 0 ? 0 : (i + 1) % flat.length))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActiveIndex((i) => (flat.length === 0 ? 0 : (i - 1 + flat.length) % flat.length))
    } else if (e.key === "Enter") {
      e.preventDefault()
      const pick = flat[activeIndex]
      if (pick) choose(pick)
    } else if (e.key === "Escape") {
      e.preventDefault()
      setOpen(false)
    } else if (e.key === "Home") {
      e.preventDefault()
      setActiveIndex(0)
    } else if (e.key === "End") {
      e.preventDefault()
      setActiveIndex(Math.max(0, flat.length - 1))
    }
  }

  let runningIndex = -1

  return (
    <>
      <button
        ref={refs.setReference}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-haspopup="dialog"
        {...getReferenceProps({
          "aria-label": selected ? `Service: ${selected.name}. Change service` : "Choose a service",
        })}
        className={cn(
          "group flex w-full items-center justify-between gap-4 rounded-2xl border bg-ink/60 px-5 py-4 text-left transition-all duration-300 sm:px-6 sm:py-5",
          open
            ? "border-ember shadow-[0_0_0_4px_rgb(var(--ember)/0.16),0_0_36px_-10px_rgb(var(--ember)/0.5)]"
            : "border-mist/15 hover:border-mist/30",
        )}
      >
        <span className="flex min-w-0 items-center gap-3.5">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-mist/15 bg-mist/5 text-ember">
            <Icon name="search" size={18} />
          </span>
          {selected ? (
            <span className="min-w-0">
              <span className="block truncate font-display text-[1.15rem] font-medium leading-tight tracking-[-0.015em] text-mist">
                {selected.name}
              </span>
              <span className="mt-0.5 block text-[0.78rem] text-mist/55">
                {categories.find((c) => c.slug === selected.category)?.name} · from {tierFromPrice(selected.slug)}
              </span>
            </span>
          ) : (
            <span className="min-w-0">
              <span className="block text-[0.98rem] font-medium text-mist">Search for a job…</span>
              <span className="mt-0.5 block text-[0.78rem] text-mist/50">
                Try “gutter”, “drywall”, “TV mount” or “leak”
              </span>
            </span>
          )}
        </span>
        <span
          className={cn(
            "grid h-9 w-9 shrink-0 place-items-center rounded-full border border-mist/15 text-mist/70 transition-transform duration-300",
            open && "rotate-180 border-ember text-ember",
          )}
          aria-hidden="true"
        >
          <Icon name="chevron-down" size={17} />
        </span>
      </button>

      <FloatingPortal>
        <AnimatePresence>
          {open ? (
            <motion.div
              ref={refs.setFloating}
              id={listboxId}
              style={{ ...floatingStyles, zIndex: 95 }}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.99 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              {...getFloatingProps()}
              className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-mist/15 bg-ink/97 shadow-lift backdrop-blur-2xl"
            >
              <div className="flex items-center gap-3 border-b border-mist/10 px-4 py-3">
                <Icon name="search" size={17} className="shrink-0 text-ember" />
                <input
                  ref={inputRef}
                  type="text"
                  role="searchbox"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={onInputKeyDown}
                  placeholder="Type to search 17 services…"
                  aria-label="Search services"
                  aria-controls={listboxId}
                  aria-activedescendant={flat[activeIndex] ? `${uid}-opt-${flat[activeIndex]!.slug}` : undefined}
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full bg-transparent py-1 text-[0.95rem] text-mist outline-none placeholder:text-mist/35"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("")
                      inputRef.current?.focus()
                    }}
                    aria-label="Clear search"
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-mist/50 transition-colors hover:bg-mist/10 hover:text-mist"
                  >
                    <Icon name="close" size={13} />
                  </button>
                ) : null}
              </div>

              <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2" data-lenis-prevent>
                {flat.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <p className="text-[0.92rem] font-medium text-mist">No services match “{trimmed}”.</p>
                    <p className="mt-2 text-[0.82rem] leading-relaxed text-mist/55">
                      Try a simpler word like “door”, “paint” or “shelves” — or call{" "}
                      <a href="tel:+15035550123" className="font-semibold text-ember-bright">
                        (503) 555-0123
                      </a>{" "}
                      and we&apos;ll figure it out together.
                    </p>
                  </div>
                ) : (
                  <div role="listbox" aria-label="Services">
                    {groups.map((group) => (
                      <div key={group.label} className="mb-2 last:mb-0">
                        <p className="px-3 pb-1.5 pt-2 text-[0.64rem] font-semibold uppercase tracking-[0.18em] text-mist/40">
                          {group.label}
                        </p>
                        <ul>
                          {group.items.map((service) => {
                            runningIndex += 1
                            const idx = runningIndex
                            const active = idx === activeIndex
                            return (
                              <li key={service.slug} role="presentation">
                                <button
                                  type="button"
                                  id={`${uid}-opt-${service.slug}`}
                                  data-index={idx}
                                  role="option"
                                  aria-selected={active}
                                  tabIndex={-1}
                                  onMouseEnter={() => setActiveIndex(idx)}
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={() => choose(service)}
                                  className={cn(
                                    "flex w-full items-center justify-between gap-4 rounded-xl px-3 py-2.5 text-left transition-colors duration-150",
                                    active ? "bg-ember/12" : "hover:bg-mist/5",
                                  )}
                                >
                                  <span className="min-w-0">
                                    <span
                                      className={cn(
                                        "block truncate text-[0.93rem] font-medium",
                                        active ? "text-ember-bright" : "text-mist",
                                      )}
                                    >
                                      {service.name}
                                    </span>
                                    <span className="mt-0.5 block truncate text-[0.76rem] text-mist/50">
                                      {service.summary}
                                    </span>
                                  </span>
                                  <span className="shrink-0 text-[0.76rem] font-semibold tabular-nums text-mist/60">
                                    from {tierFromPrice(service.slug)}
                                  </span>
                                </button>
                              </li>
                            )
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="hidden items-center justify-between border-t border-mist/10 px-4 py-2.5 text-[0.7rem] text-mist/40 sm:flex">
                <span className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <kbd className="rounded border border-mist/15 px-1.5 py-0.5 font-sans text-[0.65rem]">↑</kbd>
                    <kbd className="rounded border border-mist/15 px-1.5 py-0.5 font-sans text-[0.65rem]">↓</kbd>
                    to move
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <kbd className="rounded border border-mist/15 px-1.5 py-0.5 font-sans text-[0.65rem]">Enter</kbd>
                    to pick
                  </span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-mist/15 px-1.5 py-0.5 font-sans text-[0.65rem]">Esc</kbd>
                  to close
                </span>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </FloatingPortal>
    </>
  )
}
