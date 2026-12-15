import { ArrowUpRight } from 'lucide-react'
import {
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { useRef, useState, type FocusEvent } from 'react'
import { site } from '../content/site'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { isCompactViewport } from '../lib/device'
import { journeyProgress, stageRanges } from '../lib/journey'
import { MachineSystem } from './MachineSystem'
import { HeroBackground } from './HeroBackground'
import { GitHubIcon, InstagramIcon, LinkedInIcon } from './Icons'
import { LinkOrPlaceholder } from './LinkOrPlaceholder'
import { Magnetic } from './Magnetic'

const ease = [0.16, 1, 0.3, 1] as const

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1, delay, ease },
})

/**
 * Pinned, scroll-driven hero. The section is several viewports tall; its
 * content sticks to the viewport while scroll progress drives the scene:
 * the intro dissolves, three statements focus in and out, the camera rises
 * past the crystal, and the next section slides up over the final frame.
 */
export function Hero() {
  const reduce = usePrefersReducedMotion()
  return reduce ? <StaticHero /> : <JourneyHero />
}

function JourneyHero() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  useMotionValueEvent(p, 'change', (v) => journeyProgress.set(v))

  // Intro dissolve
  const introOpacity = useTransform(p, [0, 0.07, 0.15], [1, 1, 0])
  const introBlur = useTransform(p, [0.05, 0.15], [0, 14])
  const introFilter = useMotionTemplate`blur(${introBlur}px)`
  const introY = useTransform(p, [0, 0.15], [0, -70])
  const tracking = useTransform(p, [0, 0.15], ['0.22em', '0.55em'])
  const introEvents = useTransform(p, (v) => (v > 0.12 ? 'none' : 'auto'))

  // Atmosphere shifts as the journey advances
  const auroraShift = useTransform(p, [0.2, 0.45, 0.7], [0, 1, 0.6])
  const haze = useTransform(p, [0.45, 0.7], [0, 1])
  const cue = useTransform(p, [0, 0.04], [1, 0])

  // Phones: the field sits behind the wordmark and fades out above the intro
  // text; the fade lifts as the intro dissolves, so later stages show in full.
  const [compact] = useState(isCompactViewport)
  const fadeStart = useTransform(p, [0, 0.15], [32, 100])
  const fadeEnd = useTransform(p, [0, 0.15], [55, 130])
  const fieldMask = useMotionTemplate`linear-gradient(to bottom, black ${fadeStart}%, transparent ${fadeEnd}%)`


  return (
    <section ref={ref} id="top" aria-labelledby="hero-title" className="relative h-[440svh] sm:h-[340svh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <HeroBackground />

        {/* Mid-journey aurora band and the closing violet haze */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: auroraShift }}
          className="pointer-events-none absolute inset-0"
        >
          <div
            className="aurora-a absolute -top-[10%] left-[-10%] h-[70%] w-[120%] rounded-[50%]"
            style={{
              background:
                'radial-gradient(closest-side, rgb(63 181 173 / 0.22), rgb(91 111 214 / 0.18) 45%, transparent 80%)',
            }}
          />
        </motion.div>
        <motion.div
          aria-hidden="true"
          style={{ opacity: haze }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[75%]"
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 90% 70% at 50% 100%, rgb(140 122 217 / 0.35), rgb(91 111 214 / 0.12) 50%, transparent 80%)',
            }}
          />
        </motion.div>

        {/* Dimmer on phones, where the field sits right behind the text. The
            outer div holds that opacity; the inner one runs the fade-in. */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-70 sm:opacity-100"
          style={compact ? { maskImage: fieldMask, WebkitMaskImage: fieldMask } : undefined}
        >
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.8, ease }}
          >
            <MachineSystem />
          </motion.div>
        </motion.div>

        {/* Intro */}
        <motion.div
          style={{ opacity: introOpacity, filter: introFilter, y: introY, pointerEvents: introEvents }}
          className="absolute inset-0 flex items-center justify-center px-6 pb-16 pt-24 short:pb-6 short:pt-20 tiny:pb-2 tiny:pt-[4.5rem]"
          onFocus={showIntroOnFocus}
        >
          {/* Phones: a soft dark pool behind the text keeps it readable over the field. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[18%] bottom-[12%] bg-[radial-gradient(ellipse_at_center,rgb(8_7_10/0.82),rgb(8_7_10/0.5)_45%,transparent_72%)] sm:hidden"
          />
          <IntroContent tracking={tracking} />
        </motion.div>

        {/* Stage statements */}
        <ol aria-label="Highlights" className="pointer-events-none absolute inset-0">
          {site.journey.map((stage, i) => (
            <Stage key={stage.label} index={i} label={stage.label} text={stage.text} progress={p} />
          ))}
        </ol>

        <motion.a
          href="#about"
          style={{ opacity: cue }}
          onFocus={showIntroOnFocus}
          className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 text-fg-subtle transition-colors hover:text-fg short:hidden sm:bottom-8"
          aria-label="Skip to About section"
        >
          <span className="eyebrow">Scroll</span>
          <span aria-hidden="true" className="relative block h-10 w-px overflow-hidden bg-line">
            <span className="scroll-cue absolute inset-0 bg-fg-muted" />
          </span>
        </motion.a>
      </div>
    </section>
  )
}

function Stage({
  index,
  label,
  text,
  progress,
}: {
  index: number
  label: string
  text: string
  progress: MotionValue<number>
}) {
  const [a, b, c, d] = stageRanges[index]
  const opacity = useTransform(progress, [a, b, c, d], [0, 1, 1, 0])
  const blur = useTransform(progress, [a, b, c, d], [14, 0, 0, 14])
  const filter = useMotionTemplate`blur(${blur}px)`
  const y = useTransform(progress, [a, d], [40, -40])

  return (
    <motion.li
      style={{ opacity, filter, y }}
      className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
    >
      <p className="eyebrow flex items-center gap-3 text-ember">
        <span aria-hidden="true" className="h-px w-7 bg-ember/60" />
        {String(index + 1).padStart(2, '0')} · {label}
        <span aria-hidden="true" className="h-px w-7 bg-ember/60" />
      </p>
      <p className="mt-6 max-w-4xl font-display text-display-md font-medium text-balance text-fg [text-shadow:0_2px_30px_rgb(8_7_10/0.9)] sm:text-display-lg">
        {text}
      </p>
    </motion.li>
  )
}

/**
 * The intro (and scroll cue) fade out as the journey scrolls. If keyboard focus
 * reaches them from further down the page, return to the top so they're visible.
 */
function showIntroOnFocus(e: FocusEvent<HTMLElement>) {
  if ((e.target as HTMLElement).matches(':focus-visible') && window.scrollY > 0) {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
}

function IntroContent({ tracking }: { tracking?: MotionValue<string> }) {
  const { hero, links } = site
  return (
    <div className="relative flex w-full max-w-4xl flex-col items-center text-center">
      <h1 id="hero-title" className="flex flex-col items-center">
        <motion.span
          {...rise(0.15)}
          style={tracking ? { letterSpacing: tracking, paddingLeft: tracking } : undefined}
          className="block pl-[0.22em] font-display text-wordmark font-medium tiny:text-[clamp(2.6rem,14svh,10rem)] tracking-[0.22em] text-fg uppercase [text-shadow:0_2px_40px_rgb(8_7_10/0.6)]"
        >
          {site.name}
        </motion.span>
        <motion.span
          {...rise(0.3)}
          className="eyebrow mt-5 block text-fg-muted short:mt-3 tiny:mt-2 [text-shadow:0_1px_14px_rgb(8_7_10),0_0_4px_rgb(8_7_10)] sm:tracking-[0.5em]"
        >
          {site.roles.slice(1, 4).map((role, i) => (
            <span key={role} className={i === 2 ? 'hidden sm:inline' : ''}>
              {i > 0 && <span aria-hidden="true"> · </span>}
              {role}
            </span>
          ))}
        </motion.span>
        <motion.span
          {...rise(0.45)}
          className="mt-10 block font-display text-[clamp(1.45rem,1.1rem+1.4vw,2.3rem)] short:mt-5 tiny:mt-3 tiny:text-[1.35rem] leading-[1.15] font-medium tracking-[-0.025em] text-balance text-fg [text-shadow:0_2px_30px_rgb(8_7_10/0.8)]"
        >
          {hero.headline[0]} <span className="text-fg-muted">{hero.headline[1]}</span>
        </motion.span>
      </h1>

      <motion.p
        {...rise(0.6)}
        className="mt-6 max-w-[21rem] text-[0.95rem] short:mt-3 leading-relaxed text-fg-muted text-pretty [text-shadow:0_1px_20px_rgb(8_7_10/0.9)] sm:max-w-lg sm:text-base"
      >
        {hero.intro}
      </motion.p>

      <motion.div
        {...rise(0.75)}
        className="mt-9 grid w-full max-w-sm grid-cols-2 gap-3 short:mt-5 sm:mt-10 sm:short:mt-5 sm:flex sm:w-auto sm:max-w-none sm:flex-wrap sm:items-center sm:justify-center"
      >
        <Magnetic>
          <a
            href="#projects"
            className="btn-ember w-full justify-center bg-ink-950/40 backdrop-blur-sm max-sm:gap-2 max-sm:px-3 max-sm:tracking-[0.14em]"
          >
            <span className="ember-dot" aria-hidden="true" />
            View Projects
          </a>
        </Magnetic>
        <Magnetic>
          <a
            href="#contact"
            className="btn-line w-full justify-center bg-ink-950/40 backdrop-blur-sm max-sm:gap-2 max-sm:px-3 max-sm:tracking-[0.14em]"
          >
            Contact Me
            <ArrowUpRight className="size-3.5" />
          </a>
        </Magnetic>
      </motion.div>

      <motion.div {...rise(0.85)} className="mt-6 flex items-center gap-1 short:mt-2">
        <LinkOrPlaceholder
          href={links.github}
          placeholderLabel="GitHub profile link coming soon"
          className="grid size-11 place-items-center rounded-full text-fg-subtle transition-colors hover:text-fg"
        >
          <GitHubIcon className="size-[18px]" />
          {links.github && <span className="sr-only">GitHub</span>}
        </LinkOrPlaceholder>
        <LinkOrPlaceholder
          href={links.linkedin}
          placeholderLabel="LinkedIn profile link coming soon"
          className="grid size-11 place-items-center rounded-full text-fg-subtle transition-colors hover:text-fg"
        >
          <LinkedInIcon className="size-[18px]" />
          {links.linkedin && <span className="sr-only">LinkedIn</span>}
        </LinkOrPlaceholder>
        <LinkOrPlaceholder
          href={links.instagram}
          placeholderLabel="Instagram profile link coming soon"
          className="grid size-11 place-items-center rounded-full text-fg-subtle transition-colors hover:text-fg"
        >
          <InstagramIcon className="size-[18px]" />
          {links.instagram && <span className="sr-only">Instagram</span>}
        </LinkOrPlaceholder>
      </motion.div>
    </div>
  )
}

/** Reduced-motion hero: no pinning, no scroll-driven effects; statements shown statically. */
function StaticHero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden">
      <div className="relative flex min-h-[100svh] items-center justify-center px-6 pb-20 pt-28">
        <HeroBackground />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-55 sm:opacity-100">
          <MachineSystem />
        </div>
        <IntroContent />
      </div>
      <ol aria-label="Highlights" className="mx-auto grid max-w-6xl gap-10 px-6 pb-16 md:grid-cols-3">
        {site.journey.map((stage, i) => (
          <li key={stage.label} className="border-t border-line pt-6">
            <p className="eyebrow text-ember">
              {String(i + 1).padStart(2, '0')} · {stage.label}
            </p>
            <p className="mt-4 font-display text-2xl font-medium tracking-tight text-fg">{stage.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
