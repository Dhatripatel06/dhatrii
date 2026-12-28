'use client'

import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Star } from 'lucide-react'

import { approvedTestimonials, clientTestimonials } from '@/data/content'
import Reveal from '@/components/ui/Reveal'
import TwoTone from '@/components/ui/TwoTone'
import { EASE } from '@/lib/motion'

/**
 * Client testimonials, directly above the pricing section so a real
 * endorsement is the last thing read before the numbers.
 *
 * One card at a time, as a carousel: it moves on by itself every few seconds,
 * can be swiped on a phone, and has prev/next and dot controls. Autoplay
 * pauses while the pointer or keyboard focus is inside it, and is off for
 * anyone who prefers reduced motion. Everything shown is
 * something the person actually said: no star rating, no photograph, no
 * satisfaction percentage and no review count, because none of those were
 * given. The reference layout carries a percentage in its top right; there is
 * deliberately no equivalent here.
 *
 * Every review is in the page's HTML, not only the one on show. Search engines
 * and AI assistants read the served HTML without running the carousel, so a
 * review that existed only after a click would be invisible to them. The
 * hidden cards are inert and hidden from screen readers, exactly as an
 * unmounted card was.
 */

/* "Vishrut Donda" -> "VD". Decorative: the name is rendered as text beside it,
   so identity never depends on reading the avatar. */
const initialsOf = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

const AUTOPLAY_MS = 6500
const SWIPE_PX = 60

/* `custom` carries the direction. The card coming in starts from the side it
   travels from and waits for the leaving card to clear; the leaving card
   slides out the other way. */
const ENTER = { duration: 0.35, ease: EASE, delay: 0.2 }
const LEAVE = { duration: 0.35, ease: EASE }
const SLIDE = {
  center: (dir) => ({ opacity: 1, x: [dir * 40, 0], transition: ENTER }),
  exit: (dir) => ({ opacity: 0, x: dir * -40, transition: LEAVE }),
}
const FADE = {
  center: { opacity: 1, transition: ENTER },
  exit: { opacity: 0, transition: LEAVE },
}

export default function ClientsSay() {
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [paused, setPaused] = useState(false)

  const items = approvedTestimonials
  const count = items.length
  const current = items[index]
  const step = (delta) => {
    setDirection(delta >= 0 ? 1 : -1)
    setIndex((current) => (current + delta + count) % count)
  }
  const goTo = (target) => {
    setDirection(target >= index ? 1 : -1)
    setIndex(target)
  }

  /* Autoplay. Restarts whenever the slide changes, so a manual move always
     gets a full interval before the next automatic one. */
  useEffect(() => {
    if (reduce || paused || count < 2) return undefined
    const timer = setTimeout(() => {
      setDirection(1)
      setIndex((current) => (current + 1) % count)
    }, AUTOPLAY_MS)
    return () => clearTimeout(timer)
  }, [index, paused, reduce, count])

  /* A horizontal swipe past the threshold, or a quick flick, changes slide. */
  const onDragEnd = (_event, { offset, velocity }) => {
    const swipe = offset.x + velocity.x * 0.2
    if (swipe < -SWIPE_PX) step(1)
    else if (swipe > SWIPE_PX) step(-1)
  }

  /* Left/right anywhere in the carousel, so the control is reachable without
     tabbing onto the arrow buttons first. */
  const onKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      step(-1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      step(1)
    }
  }

  return (
    <section aria-labelledby="clients-say-heading" className="section">
      <div className="shell">
        <TwoTone
          id="clients-say-heading"
          light={clientTestimonials.titleLight}
          bold={clientTestimonials.titleBold}
          lede={clientTestimonials.lede}
        />

        <Reveal className="mt-14">
          <div
            role="group"
            aria-roledescription="carousel"
            aria-label="Client testimonials"
            tabIndex={-1}
            onKeyDown={onKeyDown}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false)
            }}
            className="relative overflow-hidden rounded-card border border-line bg-surface shadow-card"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-accent/[0.07] blur-3xl"
            />

            {/* The card on show sets the height; the others sit on top of it,
                out of the flow, until their turn. */}
            {items.map((item, itemIndex) => {
              const isActive = itemIndex === index
              return (
                <motion.figure
                  key={item.name}
                  aria-hidden={isActive ? undefined : true}
                  inert={!isActive}
                  custom={direction}
                  variants={reduce ? FADE : SLIDE}
                  initial={false}
                  animate={isActive ? 'center' : 'exit'}
                  drag={isActive && count > 1 ? 'x' : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.18}
                  onDragEnd={onDragEnd}
                  className={`cursor-grab touch-pan-y select-none p-8 active:cursor-grabbing sm:p-11 ${
                    isActive ? 'relative' : 'pointer-events-none absolute inset-x-0 top-0'
                  }`}
                >
                  <figcaption className="flex items-center gap-4">
                    <span
                      aria-hidden="true"
                      className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-accent/40 bg-bg/60 font-display text-lg font-bold tracking-tight text-accent sm:h-16 sm:w-16 sm:text-xl"
                    >
                      {initialsOf(item.name)}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-lg font-bold tracking-[-0.02em] sm:text-xl">
                        {item.name}
                      </span>
                      <span className="mt-1 block text-sm text-muted">
                        {[item.project, item.location].filter(Boolean).join(' · ')}
                      </span>
                    </span>
                  </figcaption>

                  <blockquote className="mt-9 text-center">
                    <span
                      aria-hidden="true"
                      className="block font-display text-5xl leading-none text-muted/40"
                    >
                      &rdquo;
                    </span>
                    <p className="mt-4 text-pretty text-[clamp(1.05rem,2.4vw,1.4rem)] font-medium leading-[1.5]">
                      {item.quote}
                    </p>
                  </blockquote>

                  {/* Only ever rendered when the person actually gave a rating. */}
                  {typeof item.rating === 'number' && (
                    <div className="mt-7 flex justify-center gap-1 text-accent">
                      {Array.from({ length: item.rating }).map((_, starIndex) => (
                        <Star
                          key={starIndex}
                          size={16}
                          fill="currentColor"
                          strokeWidth={0}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  )}
                </motion.figure>
              )
            })}

            {/* Controls only exist when there is more than one to move between. */}
            {count > 1 && (
              <div className="relative flex items-center justify-center gap-2 px-6 pb-8 sm:pb-10">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous testimonial"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted transition-colors duration-300 hover:bg-white/[0.05] hover:text-text"
                >
                  <ChevronLeft size={20} aria-hidden="true" />
                </button>

                {items.map((dot, dotIndex) => {
                  const isActive = dotIndex === index
                  return (
                    <button
                      key={dot.name}
                      type="button"
                      onClick={() => goTo(dotIndex)}
                      aria-label={`Show the testimonial from ${dot.name}`}
                      aria-current={isActive ? 'true' : undefined}
                      className="grid h-8 w-8 place-items-center rounded-full transition-colors duration-300 hover:bg-white/[0.04]"
                    >
                      <span
                        className={`rounded-full transition-all duration-300 ${
                          isActive ? 'h-2 w-2 bg-accent' : 'h-1.5 w-1.5 bg-muted/50'
                        }`}
                      />
                    </button>
                  )
                })}

                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next testimonial"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted transition-colors duration-300 hover:bg-white/[0.05] hover:text-text"
                >
                  <ChevronRight size={20} aria-hidden="true" />
                </button>
              </div>
            )}

            {/* Announces the change to screen readers without moving focus. */}
            <p aria-live="polite" className="sr-only">
              Testimonial {index + 1} of {count}, from {current.name}, {current.project}, {current.location}.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
