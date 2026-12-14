import { useMotionValueEvent } from 'motion/react'
import { useState } from 'react'
import { navItems, site } from '../content/site'
import { useActiveSection } from '../hooks/useActiveSection'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { journeyProgress, stageAt } from '../lib/journey'

const ids = navItems.map((n) => n.id)
const stages = site.journey.length

/**
 * Fixed telemetry, reflecting real scroll state only:
 * - a bottom-left readout of the hero journey stage, shown only while the
 *   pinned hero is on screen (its centred layout leaves the corner free);
 * - a right-edge rail of section ticks on wide screens, where the gutter fits it.
 */
export function Hud() {
  const active = useActiveSection(ids)
  const reduce = usePrefersReducedMotion()
  const [stage, setStage] = useState(0)
  const [inHero, setInHero] = useState(true)

  useMotionValueEvent(journeyProgress, 'change', (v) => {
    setStage(stageAt(v))
    setInHero(v < 0.66)
  })

  // No journey under reduced motion, so there is nothing for the readout to report.
  const showReadout = !reduce && inHero && !active

  return (
    <>
      <p
        aria-hidden="true"
        className={`eyebrow pointer-events-none fixed bottom-6 left-6 z-40 hidden text-[0.65rem] transition-opacity duration-500 lg:block ${
          showReadout ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <span className="text-fg">
          {stage === 0 ? 'Intro' : `Stage ${String(stage).padStart(2, '0')}`}
        </span>
        <span className="mx-3 text-line-strong">·</span>
        {stage === 0 ? site.name : site.journey[stage - 1].label}
        <span className="mx-3 text-line-strong">·</span>
        {stage < stages ? 'Scroll to explore' : 'Continue'}
      </p>

      <nav aria-label="Section progress" className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 xl:block">
        <ol className="flex flex-col items-end gap-3">
          {navItems.map((item, i) => {
            const on = active === item.id
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-label={`${item.label} section`}
                  aria-current={on ? 'true' : undefined}
                  className="group flex items-center gap-3 py-1"
                >
                  <span
                    className={`font-mono text-[0.62rem] tracking-[0.2em] transition-opacity duration-300 ${
                      on ? 'text-fg-muted opacity-100' : 'text-fg-subtle opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`block h-px transition-all duration-500 ease-aura ${
                      on ? 'w-7 bg-ember' : 'w-4 bg-line-strong group-hover:w-6 group-hover:bg-fg-subtle'
                    }`}
                  />
                </a>
              </li>
            )
          })}
        </ol>
      </nav>
    </>
  )
}
