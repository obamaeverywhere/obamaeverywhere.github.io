import { ArrowUpRight, Plus } from 'lucide-react'
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useRef, useState, type FocusEvent, type PointerEvent, type ReactNode } from 'react'
import { projects, projectsHeading, type CoverKind, type Project } from '../content/projects'
import { ArmCover } from './covers/ArmCover'
import { GalaxyCover } from './covers/GalaxyCover'
import { MarsCover } from './covers/MarsCover'
import { PuzzleCover } from './covers/PuzzleCover'
import { SerialCover } from './covers/SerialCover'
import { GitHubIcon } from './Icons'
import { LinkOrPlaceholder } from './LinkOrPlaceholder'
import { ProjectDialog } from './ProjectDialog'
import { Reveal } from './Reveal'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { SectionHeading } from './SectionHeading'

const covers: Record<CoverKind, () => ReactNode> = {
  galaxy: () => <GalaxyCover />,
  arm: () => <ArmCover />,
  serial: () => <SerialCover />,
  mars: () => <MarsCover />,
  puzzle: () => <PuzzleCover />,
}

/** Updates CSS vars used by the .spotlight border glow. */
function trackSpotlight(e: PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

export function Projects() {
  const [open, setOpen] = useState<Project | null>(null)

  return (
    <section id="projects" aria-labelledby="projects-title" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading index="03" label="Featured projects" title={projectsHeading} id="projects-title" className="max-w-2xl" />
          <Reveal delay={0.1}>
            <p className="max-w-xs text-sm leading-relaxed text-fg-muted md:text-right">
              Computer vision, robotics, embedded systems and space tech.
              <span className="pointer-coarse:hidden"> Move your cursor over the covers to interact with them.</span>
            </p>
          </Reveal>
        </div>

        <ProjectStack onOpen={setOpen} />
      </div>

      <ProjectDialog project={open} onClose={() => setOpen(null)} />
    </section>
  )
}

/**
 * Stacking cards: each project pins just below the nav while the next one
 * slides up over it; the covered cards shrink and dim a little. Under reduced
 * motion the cards still stack, without the scaling.
 */
function ProjectStack({ onOpen }: { onOpen: (project: Project) => void }) {
  const ref = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  return (
    <ol ref={ref} className="mt-16" onFocus={revealFocusedCard}>
      {projects.map((p, i) => (
        <StackItem
          key={p.id}
          project={p}
          index={i}
          total={projects.length}
          progress={scrollYProgress}
          onOpen={() => onOpen(p)}
        />
      ))}
    </ol>
  )
}

/**
 * Keyboard focus can land on a card that later cards are stacked over. Scroll
 * back to where that card first pins, which leaves it fully uncovered.
 */
function revealFocusedCard(e: FocusEvent<HTMLOListElement>) {
  const target = e.target as HTMLElement
  if (!target.matches(':focus-visible')) return
  const list = e.currentTarget
  const item = target.closest('li')
  if (!item || item.parentElement !== list) return
  const items = [...list.children] as HTMLElement[]
  const index = items.indexOf(item)
  // Natural (unpinned) position: list top plus the height and margin of each earlier card.
  let y = list.getBoundingClientRect().top + window.scrollY
  for (const el of items.slice(0, index)) y += el.offsetHeight + parseFloat(getComputedStyle(el).marginBottom)
  const pinnedAt = item.getBoundingClientRect().top
  const naturalTop = y - window.scrollY
  // Only move if the card is pinned with others possibly on top (its natural spot is above the viewport slot).
  if (naturalTop < pinnedAt - 1) window.scrollTo({ top: y - pinnedAt, behavior: 'instant' })
}

function StackItem({
  project,
  index,
  total,
  progress,
  onOpen,
}: {
  project: Project
  index: number
  total: number
  progress: MotionValue<number>
  onOpen: () => void
}) {
  const reduce = usePrefersReducedMotion()
  const depth = total - 1 - index // how many cards will end up on top of this one
  const range = [index / total, 1]
  const scale = useTransform(progress, range, [1, 1 - depth * 0.05])
  const dim = useTransform(progress, range, [0, depth * 0.16])
  const last = index === total - 1
  const ref = useRef<HTMLLIElement>(null)

  // Mark the card as buried once the next card has stacked over it, so its
  // animated cover stops drawing (see useCanvasLoop).
  useMotionValueEvent(progress, 'change', () => {
    const el = ref.current
    const next = el?.nextElementSibling
    if (!el || !next) return
    const covered = next.getBoundingClientRect().top <= el.getBoundingClientRect().top + 64
    if (el.dataset.covered !== String(covered)) el.dataset.covered = String(covered)
  })

  return (
    <li
      ref={ref}
      data-stack-item
      className={`sticky ${last ? '' : 'mb-[10vh] sm:mb-[14vh]'}`}
      // Each card pins a little lower than the one before, so the stack's edges peek out.
      style={{ top: `calc(5.5rem + ${index * 1.1}rem)` }}
    >
      <motion.div className="relative origin-top" style={reduce ? undefined : { scale }}>
        <StackCard project={project} featured={index === 0} onOpen={onOpen} />
        {!reduce && depth > 0 && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl bg-ink-950"
            style={{ opacity: dim }}
          />
        )}
      </motion.div>
    </li>
  )
}

function StackCard({ project, featured, onOpen }: { project: Project; featured: boolean; onOpen: () => void }) {
  return (
    <article
      onPointerMove={trackSpotlight}
      className="spotlight group overflow-hidden rounded-2xl border border-line bg-ink-900 shadow-[0_-20px_60px_-20px_rgb(0_0_0/0.7)]"
      aria-labelledby={`${project.id}-title`}
    >
      <div className="grid lg:grid-cols-12">
        <div className="relative aspect-[2/1] overflow-hidden border-b border-line bg-ink-950/60 sm:aspect-[16/10] lg:col-span-7 lg:aspect-auto lg:min-h-[32rem] lg:border-b-0">
          {featured && (
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{ background: 'radial-gradient(ellipse at 50% 50%, rgb(91 111 214 / 0.14), transparent 65%)' }}
            />
          )}
          <div className="size-full transition-transform duration-700 ease-aura group-hover:scale-[1.02]">
            {covers[project.cover]()}
          </div>
          <p className="pointer-events-none absolute bottom-4 left-5 hidden font-mono text-[0.65rem] tracking-wider text-fg-subtle uppercase sm:block">
            Interactive illustration<span className="pointer-coarse:hidden"> · move your cursor</span>
          </p>
        </div>

        <div className="relative flex flex-col p-5 sm:p-10 lg:col-span-5 lg:border-l lg:border-line">
          <p className="eyebrow">
            <span className="text-ember">{project.index}</span> · Project
          </p>
          <h3
            id={`${project.id}-title`}
            className={`mt-5 font-display font-medium leading-none ${
              featured
                ? 'pl-[0.1em] text-[clamp(2.4rem,1.7rem+2.6vw,3.9rem)] tracking-[0.1em]'
                : 'text-[clamp(1.9rem,1.5rem+1.6vw,2.8rem)] tracking-tight'
            }`}
          >
            {project.title}
          </h3>
          <p className="mt-4 font-mono text-[0.7rem] tracking-[0.2em] text-fg-muted uppercase">{project.category}</p>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-fg-muted text-pretty sm:mt-5 sm:text-base">{project.summary}</p>

          {project.features && (
            <ul className="mt-7 hidden space-y-2.5 border-t border-line pt-6 sm:block">
              {project.features.map((f) => (
                <li key={f} className="flex gap-3 text-sm text-fg">
                  <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-ember" />
                  {f}
                </li>
              ))}
            </ul>
          )}

          <TechList tech={project.tech} className="mt-5 sm:mt-7" />

          <div className="mt-auto flex flex-wrap items-center gap-3 pt-6 sm:pt-8">
            <button type="button" onClick={onOpen} className="btn-ember" aria-haspopup="dialog">
              Project details
              <Plus className="size-4" />
            </button>
            <LiveLink project={project} />
            <RepoLink project={project} />
          </div>
        </div>
      </div>
    </article>
  )
}

function TechList({ tech, className = '' }: { tech: string[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-x-1.5 gap-y-2 ${className}`} aria-label="Technology stack">
      {tech.map((t) => (
        <li key={t} className="rounded-full bg-white/[0.04] px-2.5 py-1 font-mono text-[0.7rem] text-fg-muted ring-1 ring-white/[0.06]">
          {t}
        </li>
      ))}
    </ul>
  )
}

/** Lets "Play it" and "Repository" share one row on phones. */
const COMPACT_ON_PHONES = 'max-sm:px-4 max-sm:tracking-[0.14em]'

/** "Play it" button for projects with a live version. */
function LiveLink({ project }: { project: Project }) {
  if (!project.live) return null
  return (
    <LinkOrPlaceholder href={project.live} placeholderLabel="" className={`btn-line ${COMPACT_ON_PHONES}`}>
      Play it
      <ArrowUpRight className="size-4" />
    </LinkOrPlaceholder>
  )
}

/** Repository button; nothing is shown for projects without a repo link. */
function RepoLink({ project }: { project: Project }) {
  if (!project.repo) return null
  return (
    <LinkOrPlaceholder
      href={project.repo}
      placeholderLabel=""
      className={`btn-line ${project.live ? COMPACT_ON_PHONES : ''}`}
    >
      <GitHubIcon className="size-4" />
      {/* On the narrowest phones a project with "Play it" keeps just the icon, so both fit on one row. */}
      <span className={project.live ? 'max-[379px]:sr-only' : undefined}>Repository</span>
    </LinkOrPlaceholder>
  )
}
