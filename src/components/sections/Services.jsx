'use client'

import { useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Phone, Rocket } from 'lucide-react'
import Link from 'next/link'
import { actionCards, planFor, services } from '@/data/content'
import Marquee from '@/components/ui/Marquee'
import TwoTone from '@/components/ui/TwoTone'
import Reveal from '@/components/ui/Reveal'
import { Stagger, StaggerItem } from '@/components/ui/Stagger'
import { EASE, SPRING } from '@/lib/motion'

const ACTION_ICONS = { Rocket, Phone }

/**
 * The two action buttons that close the services card — a plain one and an
 * accent-outlined one, sharing a row at the foot of the card as in the
 * reference. Only ever rendered here, so it lives beside its one caller.
 */
function ActionCards({ reduce }) {
  return (
    <Stagger className="mt-3 flex gap-2.5">
      {actionCards.map((card) => {
        const Icon = ACTION_ICONS[card.icon] ?? Rocket
        return (
          <StaggerItem key={card.label} className="flex-1">
            <motion.a
              href={card.href}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={reduce ? undefined : { y: -3 }}
              transition={SPRING}
              className={`group flex items-center justify-center gap-3 rounded-[20px] border px-4 py-5 transition-colors duration-500 ${
                card.outlined
                  ? 'border-accent bg-surface hover:bg-accent/[0.06]'
                  : 'border-line bg-surface hover:border-white/[0.16]'
              }`}
            >
              <Icon
                size={20}
                strokeWidth={1.8}
                aria-hidden="true"
                className="shrink-0 text-accent transition-transform duration-500 motion-safe:group-hover:scale-110"
              />
              <span className="font-display text-[0.95rem] font-bold tracking-tight sm:text-base">
                {card.label}
              </span>
            </motion.a>
          </StaggerItem>
        )
      })}
    </Stagger>
  )
}

/**
 * Tabbed services panel: a segmented accent pill selector above a card carrying
 * an outlined experience badge, the title, body, an oversized ghost numeral
 * and a large arrow — the reference's layout.
 */
export default function Services() {
  const reduce = useReducedMotion()
  const [activeKey, setActiveKey] = useState(services.items[0].key)
  const active = services.items.find((item) => item.key === activeKey) ?? services.items[0]
  /* Only the timeline is read from the pricing table here — the figures stay
     in the pricing section. */
  const plan = planFor(active.planKey)

  return (
    <section id="services" aria-labelledby="services-heading" className="section relative">
      {/* Oversized pixel wordmark drifting across the foot of the section.
          Decorative only — the Marquee clips itself, so the page never gains
          horizontal scroll. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 select-none"
      >
        <Marquee
          items={[services.ghost]}
          renderItem={(phrase) => (
            <span className="whitespace-nowrap font-pixel text-[clamp(2.75rem,9vw,7rem)] font-bold leading-[0.8] tracking-tight text-white/[0.06]">
              {phrase}
            </span>
          )}
        />
      </div>

      {/* `relative` keeps the card above the absolutely-placed wordmark. */}
      <div className="shell relative">
        <TwoTone
          id="services-heading"
          light={services.titleLight}
          bold={services.titleBold}
          lede={services.lede}
        />

        {/* One card holding the tab group, the panel and the action buttons, as
            in the reference */}
        <Reveal delay={0.08} className="mt-12">
          <div className="relative overflow-hidden rounded-card border border-line bg-sunken p-3 shadow-card sm:p-4">
            {/* Tab group: stacked full-width on mobile, one row from sm up */}
            <div
              role="tablist"
              aria-label="Service areas"
              className="grid grid-cols-2 gap-2 rounded-[26px] border border-line bg-bg/50 p-2 sm:grid-cols-4 sm:gap-1"
            >
              {services.items.map((tab) => {
                const isActive = tab.key === activeKey
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    id={`tab-${tab.key}`}
                    aria-selected={isActive}
                    aria-controls={`panel-${tab.key}`}
                    onClick={() => setActiveKey(tab.key)}
                    className={`relative rounded-full px-3 py-3.5 text-[0.9rem] font-medium transition-colors duration-300 sm:text-[0.95rem] ${
                      isActive ? 'text-bg' : 'text-text/80 hover:text-text'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="services-tab"
                        className="absolute inset-0 rounded-full bg-accent"
                        transition={reduce ? { duration: 0 } : SPRING}
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Panel reads as a lifted surface inside the darker card, with the
                action buttons sharing the card beneath it — the reference's
                composition. */}
            <div className="mt-3 rounded-[26px] bg-surface px-5 pb-6 pt-10 sm:px-8 sm:pb-10 sm:pt-14">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active.key}
                  id={`panel-${active.key}`}
                  role="tabpanel"
                  aria-labelledby={`tab-${active.key}`}
                  initial={reduce ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <span className="inline-flex rounded-full border border-accent px-4 py-1.5 text-sm font-medium text-accent">
                    {active.badge}
                  </span>

                  <h3 className="mt-7 font-display text-[clamp(1.75rem,5.6vw,2.6rem)] font-bold leading-[1.06] tracking-[-0.03em]">
                    {active.title}
                  </h3>

                  <p className="mt-5 max-w-lede text-pretty text-muted">{active.body}</p>

                  {/* Timeline and stack only. Prices live in the pricing
                      section and are not repeated across the site. */}
                  <dl className="mt-8 grid grid-cols-1 gap-4 border-t border-line pt-7 sm:grid-cols-2">
                    <div>
                      <dt className="text-xs uppercase tracking-[0.18em] text-muted">
                        Typical timeline
                      </dt>
                      <dd className="mt-2 font-display text-lg font-bold tracking-[-0.02em]">
                        {plan.delivery}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs uppercase tracking-[0.18em] text-muted">Built with</dt>
                      <dd className="mt-2 text-sm text-muted">{active.stack}</dd>
                    </div>
                  </dl>

                  <div className="mt-10 flex items-end justify-between gap-6">
                    {/* Ghost numeral */}
                    <span
                      aria-hidden="true"
                      className="select-none font-display text-[clamp(4rem,12vw,9rem)] font-bold leading-none text-white/[0.045]"
                    >
                      {active.number}
                    </span>
                    <Link
                      href={`/services/${active.slug}`}
                      aria-label={`Read more about ${active.title}`}
                      className="group shrink-0 text-text transition-colors duration-300 hover:text-accent"
                    >
                      <ArrowUpRight
                        size={56}
                        strokeWidth={1.4}
                        aria-hidden="true"
                        className="transition-transform duration-300 motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1"
                      />
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <ActionCards reduce={reduce} />

            <p className="px-2 pb-1 pt-6 text-center text-sm">
              <Link
                href={services.cta.href}
                className="link-underline font-medium text-accent"
              >
                {services.cta.label}
              </Link>
              <span className="text-muted"> — what each one includes, and how long it takes.</span>
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
