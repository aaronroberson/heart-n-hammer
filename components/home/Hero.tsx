"use client"

import Image from "next/image"
import Link from "next/link"
import { useRef } from "react"
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion"
import { Icon } from "@/components/brand/Icons"
import { LogoMark } from "@/components/brand/Logo"
import { Magnetic } from "@/components/ui/Magnetic"
import { tripFeeWaived } from "@/config/pricing"
import { img } from "@/lib/images"

const LINE_ONE = ["Fixed", "right."]
const LINE_TWO = ["Treated", "like", "family."]

function Word({ word, delay, reduce, accent = false }: { word: string; delay: number; reduce: boolean; accent?: boolean }) {
  return (
    <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
      <motion.span
        className={accent ? "inline-block italic text-ember" : "inline-block"}
        initial={reduce ? { opacity: 0 } : { y: "112%", opacity: 0 }}
        animate={reduce ? { opacity: 1 } : { y: 0, opacity: 1 }}
        transition={{ duration: 1.05, delay, ease: [0.16, 1, 0.3, 1] }}
      >
        {word}
      </motion.span>
    </span>
  )
}

export function Hero() {
  const reduce = useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] })
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "16%"])
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0])
  const hero = img("hero-dusk")

  return (
    <section
      ref={sectionRef}
      className="section-dark grain relative flex min-h-[100svh] flex-col justify-end overflow-hidden"
      aria-labelledby="hero-heading"
    >
      {/* Background: slow zoom + scroll parallax */}
      <motion.div className="absolute inset-0" style={reduce ? undefined : { y: bgY }} aria-hidden="true">
        <div className="absolute inset-0 animate-slow-zoom">
          <Image
            src={hero.src}
            alt=""
            fill
            priority
            fetchPriority="high"
            sizes="100vw"
            placeholder="blur"
            blurDataURL={hero.blurDataURL}
            className="object-cover object-center"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/25" />
        <div className="absolute inset-0 bg-[radial-gradient(90%_80%_at_0%_100%,rgb(var(--fir)/0.75),transparent_60%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(var(--ink)/0.82),rgb(var(--ink)/0.25)_55%,transparent)]" />
        <div className="glow-ember absolute -bottom-32 -left-24 h-[28rem] w-[28rem] blur-2xl opacity-80" />
      </motion.div>

      <motion.div
        className="container-x relative z-10 pb-12 pt-36 sm:pb-16 lg:pb-20"
        style={reduce ? undefined : { y: contentY, opacity: contentOpacity }}
      >
        <div className="max-w-5xl">
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center gap-4"
          >
            <span className="inline-flex items-center gap-2.5 rounded-pill border border-mist/15 bg-ink/40 py-1.5 pl-2 pr-4 backdrop-blur-md">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-ember/15 text-ember">
                <LogoMark size={26} animate title={null} />
              </span>
              <span className="text-[0.78rem] font-semibold uppercase tracking-[0.18em] text-mist/80">
                Handyman services · Portland, OR
              </span>
            </span>
          </motion.div>

          <h1 id="hero-heading" className="mt-7 text-display text-mist">
            <span className="block">
              {LINE_ONE.map((w, i) => (
                <span key={w}>
                  <Word word={w} delay={0.22 + i * 0.09} reduce={Boolean(reduce)} />{" "}
                </span>
              ))}
            </span>
            <span className="block">
              {LINE_TWO.map((w, i) => (
                <span key={w}>
                  <Word word={w} delay={0.42 + i * 0.09} reduce={Boolean(reduce)} accent={i === 2} />{" "}
                </span>
              ))}
            </span>
          </h1>

          <motion.p
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="mt-7 max-w-2xl text-body-lg text-mist/80"
          >
            From dripping faucets to gutters full of fir needles, Heart &amp; Hammer is the Portland handyman who
            shows up on time, quotes the price up front, and treats your home like family.
          </motion.p>

          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.95, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 flex flex-col items-start gap-4 sm:flex-row sm:items-center"
          >
            <Magnetic strength={10}>
              <Link href="/estimate" className="btn btn-ember btn-lg">
                Get an instant estimate
                <Icon name="arrow-right" size={18} />
              </Link>
            </Magnetic>
            <Magnetic strength={8}>
              <Link href="/gallery" className="btn btn-ghost btn-lg">
                See the work
              </Link>
            </Magnetic>
            <a
              href="tel:+15035550123"
              className="group inline-flex items-center gap-2 text-[0.9rem] text-mist/70 transition-colors hover:text-ember-bright sm:ml-2"
            >
              <Icon name="phone" size={15} className="text-ember" />
              or call <span className="link-wipe font-semibold text-mist">(503) 555-0123</span>
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 1.15, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-mist/10 pt-6 text-[0.83rem] text-mist/70"
        >
          <span className="inline-flex items-center gap-2">
            <Icon name="shield" size={17} className="text-ember" />
            {tripFeeWaived
              ? "20–30% below the Oregon median — plus trip fee waived"
              : "20–30% below the Oregon median — every job"}
          </span>
          <span className="inline-flex items-center gap-2">
            <Icon name="clock" size={17} className="text-ember" />
            Sun–Fri · 10 AM–6 PM Pacific
          </span>
          <span className="inline-flex items-center gap-2">
            <Icon name="heart" size={17} className="text-ember" />
            Locally owned &amp; operated
          </span>
          <span className="ml-auto hidden items-center gap-2 text-mist/45 lg:inline-flex">
            Scroll
            <span aria-hidden className="block h-8 w-px bg-gradient-to-b from-ember to-transparent" />
          </span>
        </motion.div>
      </motion.div>
    </section>
  )
}
