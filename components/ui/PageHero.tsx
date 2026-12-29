import Link from "next/link"
import type { ReactNode } from "react"
import { Icon } from "@/components/brand/Icons"
import { cn } from "@/lib/utils"

export interface Crumb {
  name: string
  path: string
}

interface PageHeroProps {
  eyebrow: string
  title: ReactNode
  description?: ReactNode
  crumbs?: Crumb[]
  children?: ReactNode
  align?: "left" | "center"
  className?: string
}

/** Shared dark inner-page header. Leaves room for the fixed nav and layers in PNW gradient light. */
export function PageHero({ eyebrow, title, description, crumbs, children, align = "left", className }: PageHeroProps) {
  return (
    <section className={cn("section-dark grain relative overflow-hidden", className)}>
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_85%_-10%,rgb(var(--teal)/0.45),transparent_55%),radial-gradient(90%_80%_at_0%_100%,rgb(var(--fir)/0.75),transparent_60%)]" />
        <div className="deco-lines absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,#000,transparent_85%)]" />
        <div className="glow-ember absolute -right-24 top-10 h-96 w-96 blur-2xl" />
      </div>
      <div className="container-x relative pb-14 pt-[calc(var(--nav-h)+clamp(3.25rem,7vw,5.5rem))] sm:pb-20">
        {crumbs && crumbs.length > 0 ? (
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-1.5 text-[0.78rem] text-mist/60">
              {crumbs.map((c, i) => (
                <li key={c.path} className="flex items-center gap-1.5">
                  {i > 0 ? <Icon name="chevron-right" size={12} className="text-mist/35" /> : null}
                  {i === crumbs.length - 1 ? (
                    <span aria-current="page" className="text-mist/85">
                      {c.name}
                    </span>
                  ) : (
                    <Link href={c.path} className="link-wipe text-mist/65 transition-colors hover:text-ember-bright">
                      {c.name}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        ) : null}
        <div className={cn("max-w-4xl", align === "center" && "mx-auto text-center")}>
          <p className={cn("eyebrow flex items-center gap-3", align === "center" && "justify-center")}>
            <span aria-hidden className="inline-block h-px w-8 bg-ember/70" />
            {eyebrow}
          </p>
          <h1 className="mt-5 text-display-lg text-mist">{title}</h1>
          {description ? <p className={cn("lead mt-6 max-w-2xl", align === "center" && "mx-auto")}>{description}</p> : null}
          {children ? <div className="mt-8">{children}</div> : null}
        </div>
      </div>
    </section>
  )
}

/** Small reusable section heading for dark or light sections. */
export function SectionIntro({
  eyebrow,
  title,
  description,
  tone = "dark",
  align = "left",
  className,
  children,
}: {
  eyebrow: string
  title: ReactNode
  description?: ReactNode
  tone?: "dark" | "light"
  align?: "left" | "center"
  className?: string
  children?: ReactNode
}) {
  const light = tone === "light"
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      <p className={cn("eyebrow flex items-center gap-3", light && "eyebrow-dark", align === "center" && "justify-center")}>
        <span aria-hidden className={cn("inline-block h-px w-8", light ? "bg-ember-deep/70" : "bg-ember/70")} />
        {eyebrow}
      </p>
      <h2 className={cn("mt-4 text-display-md", light ? "text-ink" : "text-mist")}>{title}</h2>
      {description ? (
        <p className={cn("mt-5 text-body-lg", light ? "text-stone-dark" : "text-mist/70")}>{description}</p>
      ) : null}
      {children}
    </div>
  )
}
