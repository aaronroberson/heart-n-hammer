"use client"

import { useEffect, useId, useMemo, useRef, useState } from "react"
import {
  FloatingFocusManager,
  FloatingOverlay,
  FloatingPortal,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
} from "@floating-ui/react"
import { motion, useReducedMotion } from "framer-motion"
import { Icon } from "@/components/brand/Icons"
import { categories, services, tierFromPrice, type Service } from "@/data/services"
import { suggestServices } from "@/lib/service-match"
import { cn } from "@/lib/utils"

interface ServiceComboboxProps {
  value: string | null
  selectedSlugs?: string[]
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
 * Accessible service picker built on Floating UI: a searchable dialog centred in the
 * viewport with a portalled overlay, focus trap, plain-English fallback matching and
 * full keyboard support.
 */
export function ServiceCombobox({ value, selectedSlugs = [], onSelect }: ServiceComboboxProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const uid = useId()
  const dialogId = `${uid}-dialog`
  const listboxId = `${uid}-listbox`
  const titleId = `${uid}-title`

  const selected = value ? services.find((s) => s.slug === value) ?? null : null
  const selectedCount = selectedSlugs.length

  const { refs, context } = useFloating({
    open,
    onOpenChange: (next) => {
      setOpen(next)
      if (!next) setQuery("")
    },
  })

  const click = useClick(context)
  const dismiss = useDismiss(context)
  const role = useRole(context, { role: "dialog" })
  const { getReferenceProps, getFloatingProps } = useInteractions([click, dismiss, role])

  // Pause Lenis while the dialog is open so the page behind stays put.
  useEffect(() => {
    if (!open) return
    const lenis = window.__lenis
    lenis?.stop()
    return () => {
      lenis?.start()
    }
  }, [open])

  const trimmed = query.trim()
  const groups = useMemo<Group[]>(() => {
    let filtered: Service[]
    if (!trimmed) {
      filtered = services
    } else {
      const direct = services.filter((s) => matches(s, trimmed))
      const semantic = suggestServices(trimmed, 17).map((m) => m.service)
      const seen = new Set<string>()
      filtered = [...direct, ...semantic].filter((s) => {
        if (seen.has(s.slug)) return false
        seen.add(s.slug)
        return true
      })
    }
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
    const el = listRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
    el?.scrollIntoView({ block: "nearest" })
  }, [activeIndex, open])

  const choose = (service: Service) => {
    setOpen(false)
    setQuery("")
    window.__lenis?.start()
    onSelect(service.slug)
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
        {...getReferenceProps({
          "aria-label": selected
            ? `Service: ${selected.name}. Add or manage services`
            : selectedCount > 0
              ? `Service: ${selectedCount} selected. Add another service`
              : "Select a service",
          "aria-controls": dialogId,
          "aria-expanded": open,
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
          ) : selectedCount > 0 ? (
            <span className="min-w-0">
              <span className="block text-[0.98rem] font-medium text-mist">Add another service</span>
              <span className="mt-0.5 block text-[0.78rem] text-mist/50">
                {selectedCount} selected — pick one to add it to this estimate
              </span>
            </span>
          ) : (
            <span className="min-w-0">
              <span className="block text-[0.98rem] font-medium text-mist">Select a service</span>
              <span className="mt-0.5 block text-[0.78rem] text-mist/50">
                Search all 17 services — or describe the problem
              </span>
            </span>
          )}
        </span>
        <span
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-mist/15 text-mist/70 transition-colors duration-300 group-hover:border-ember group-hover:text-ember"
          aria-hidden="true"
        >
          <Icon name="arrow-up-right" size={16} />
        </span>
      </button>

      <FloatingPortal>
        {open ? (
          <FloatingOverlay
            lockScroll
            data-lenis-prevent
            className="z-[120] bg-ink/85 backdrop-blur-md"
          >
            <div className="flex min-h-full items-center justify-center p-4 sm:p-6">
              <FloatingFocusManager context={context} modal initialFocus={inputRef} returnFocus>
                <motion.div
                  ref={refs.setFloating}
                  id={dialogId}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  {...getFloatingProps({
                    "aria-modal": "true",
                    "aria-labelledby": titleId,
                  })}
                  className="relative flex max-h-[min(84svh,44rem)] w-full max-w-[36rem] min-h-0 flex-col overflow-hidden rounded-3xl border border-mist/15 bg-ink/97 shadow-lift"
                >
                  <div className="flex items-start justify-between gap-4 border-b border-mist/10 px-5 pb-4 pt-5 sm:px-6">
                    <div>
                      <h2
                        id={titleId}
                        className="font-display text-[1.4rem] font-medium leading-tight tracking-[-0.02em] text-mist"
                      >
                        Select a service
                      </h2>
                      <p className="mt-1 text-[0.82rem] text-mist/50">
                        Search all 17 services — or type what&apos;s going wrong.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      aria-label="Close service selector"
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-mist/15 text-mist/65 transition-colors hover:border-ember hover:text-ember-bright"
                    >
                      <Icon name="close" size={14} />
                    </button>
                  </div>

                  <div className="px-5 pt-4 sm:px-6">
                    <div className="flex items-center gap-3 rounded-2xl border border-mist/15 bg-ink/60 px-4 transition-all duration-300 focus-within:border-ember focus-within:shadow-[0_0_0_4px_rgb(var(--ember)/0.16),0_0_28px_-8px_rgb(var(--ember)/0.45)]">
                      <Icon name="search" size={17} className="shrink-0 text-ember" />
                      <label htmlFor={`${uid}-search`} className="sr-only">
                        Search services
                      </label>
                      <input
                        ref={inputRef}
                        id={`${uid}-search`}
                        type="text"
                        role="searchbox"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={onInputKeyDown}
                        placeholder="Search by name or problem…"
                        aria-controls={listboxId}
                        aria-activedescendant={
                          flat[activeIndex] ? `${uid}-opt-${flat[activeIndex]!.slug}` : undefined
                        }
                        autoComplete="off"
                        spellCheck={false}
                        className="w-full bg-transparent py-3 text-[0.95rem] text-mist outline-none placeholder:text-mist/35"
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
                  </div>

                  <div
                    ref={listRef}
                    className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 sm:p-3"
                    data-lenis-prevent
                  >
                    {flat.length === 0 ? (
                      <div className="px-4 py-8 text-center">
                        <p className="text-[0.92rem] font-medium text-mist">
                          No services match &ldquo;{trimmed}&rdquo;.
                        </p>
                        <p className="mt-2 text-[0.82rem] leading-relaxed text-mist/55">
                          Try a simpler word like &ldquo;door&rdquo;, &ldquo;paint&rdquo; or &ldquo;shelves&rdquo; — or
                          call{" "}
                          <a href="tel:+15035550123" className="font-semibold text-ember-bright">
                            (503) 555-0123
                          </a>{" "}
                          and we&apos;ll figure it out together.
                        </p>
                      </div>
                    ) : (
                      <div role="listbox" id={listboxId} aria-label="Services">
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
                                      <span className="flex shrink-0 flex-col items-end gap-0.5">
                                        <span className="text-[0.76rem] font-semibold tabular-nums text-mist/60">
                                          from {tierFromPrice(service.slug)}
                                        </span>
                                        {selectedSlugs.includes(service.slug) ? (
                                          <span className="inline-flex items-center gap-1 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-ember-bright">
                                            <Icon name="check" size={11} strokeWidth={2.4} />
                                            Added
                                          </span>
                                        ) : null}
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

                  <div className="hidden items-center justify-between border-t border-mist/10 px-5 py-2.5 text-[0.7rem] text-mist/40 sm:flex">
                    <span className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <kbd className="rounded border border-mist/15 px-1.5 py-0.5 font-sans text-[0.65rem]">↑</kbd>
                        <kbd className="rounded border border-mist/15 px-1.5 py-0.5 font-sans text-[0.65rem]">↓</kbd>
                        to move
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <kbd className="rounded border border-mist/15 px-1.5 py-0.5 font-sans text-[0.65rem]">
                          Enter
                        </kbd>
                        to pick
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <kbd className="rounded border border-mist/15 px-1.5 py-0.5 font-sans text-[0.65rem]">Esc</kbd>
                      to close
                    </span>
                  </div>
                </motion.div>
              </FloatingFocusManager>
            </div>
          </FloatingOverlay>
        ) : null}
      </FloatingPortal>
    </>
  )
}
