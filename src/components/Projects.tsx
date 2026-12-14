import { ArrowUpRight, Plus } from 'lucide-react'
import { useState, type PointerEvent, type ReactNode } from 'react'
import { projects, projectsHeading, type CoverKind, type Project } from '../content/projects'
import { ArmCover } from './covers/ArmCover'
import { GalaxyCover } from './covers/GalaxyCover'
import { MarsCover } from './covers/MarsCover'
import { SerialCover } from './covers/SerialCover'
import { GitHubIcon } from './Icons'
import { LinkOrPlaceholder } from './LinkOrPlaceholder'
import { ProjectDialog } from './ProjectDialog'
import { ProjectReel } from './ProjectReel'
import { Reveal } from './Reveal'
import { SectionHeading } from './SectionHeading'

const covers: Record<CoverKind, () => ReactNode> = {
  galaxy: () => <GalaxyCover />,
  arm: () => <ArmCover />,
  serial: () => <SerialCover />,
  mars: () => <MarsCover />,
}

/** Updates CSS vars used by the .spotlight border glow. */
function trackSpotlight(e: PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

export function Projects() {
  const [open, setOpen] = useState<Project | null>(null)
  const [featured, ...rest] = projects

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

        <Reveal className="mt-16">
          <FeaturedProject project={featured} onOpen={() => setOpen(featured)} />
        </Reveal>

        <div className="mt-6 grid gap-6 md:grid-cols-12">
          {rest.map((p, i) => (
            <Reveal
              key={p.id}
              delay={0.06 * i}
              className={i === 2 ? 'md:col-span-12' : i === 0 ? 'md:col-span-7' : 'md:col-span-5'}
            >
              <ProjectCard project={p} wide={i === 2} onOpen={() => setOpen(p)} />
            </Reveal>
          ))}
        </div>

        <ProjectReel onOpen={setOpen} />
      </div>

      <ProjectDialog project={open} onClose={() => setOpen(null)} />
    </section>
  )
}

function FeaturedProject({ project, onOpen }: { project: Project; onOpen: () => void }) {
  return (
    <article
      onPointerMove={trackSpotlight}
      className="spotlight group overflow-hidden rounded-2xl border border-line bg-ink-900/80"
      aria-labelledby={`${project.id}-title`}
    >
      <div className="grid lg:grid-cols-12">
        <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/10] lg:col-span-7 lg:aspect-auto lg:min-h-[34rem]">
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: 'radial-gradient(ellipse at 50% 50%, rgb(91 111 214 / 0.14), transparent 65%)' }}
          />
          {covers[project.cover]()}
          <p className="pointer-events-none absolute bottom-4 left-5 font-mono text-[0.65rem] tracking-wider text-fg-subtle uppercase">
            Interactive illustration<span className="pointer-coarse:hidden"> · move your cursor</span>
          </p>
        </div>

        <div className="relative flex flex-col p-7 sm:p-10 lg:col-span-5 lg:border-l lg:border-line">
          <div className="flex items-center justify-between">
            <p className="eyebrow">
              <span className="text-ember">{project.index}</span> · Flagship project
            </p>
          </div>
          <h3
            id={`${project.id}-title`}
            className="mt-6 pl-[0.1em] font-display text-[clamp(2.4rem,1.7rem+2.6vw,3.9rem)] font-medium leading-none tracking-[0.1em]"
          >
            {project.title}
          </h3>
          <p className="mt-4 font-mono text-[0.7rem] tracking-[0.2em] text-fg-muted uppercase">{project.category}</p>
          <p className="mt-6 leading-relaxed text-fg-muted text-pretty">{project.summary}</p>

          {project.features && (
            <ul className="mt-8 space-y-2.5 border-t border-line pt-6">
              {project.features.map((f) => (
                <li key={f} className="flex gap-3 text-sm text-fg">
                  <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-ember" />
                  {f}
                </li>
              ))}
            </ul>
          )}

          <TechList tech={project.tech} className="mt-8" />

          <div className="mt-auto flex flex-wrap items-center gap-3 pt-10">
            <button
              type="button"
              onClick={onOpen}
              className="btn-ember"
              aria-haspopup="dialog"
            >
              Project details
              <Plus className="size-4" />
            </button>
            <RepoLink project={project} />
          </div>
        </div>
      </div>
    </article>
  )
}

function ProjectCard({ project, wide, onOpen }: { project: Project; wide?: boolean; onOpen: () => void }) {
  return (
    <article
      onPointerMove={trackSpotlight}
      className={`spotlight group flex h-full overflow-hidden rounded-2xl border border-line bg-ink-900/70 transition-transform duration-500 ease-aura hover:-translate-y-1 ${
        wide ? 'flex-col md:flex-row' : 'flex-col'
      }`}
      aria-labelledby={`${project.id}-title`}
    >
      <div
        className={`relative overflow-hidden border-line bg-ink-950/60 ${
          wide ? 'aspect-[2/1] border-b md:aspect-auto md:w-7/12 md:border-b-0 md:border-r' : 'aspect-[16/10] border-b'
        }`}
      >
        <div className="size-full transition-transform duration-700 ease-aura group-hover:scale-[1.03]">
          {covers[project.cover]()}
        </div>
      </div>

      <div className={`flex flex-1 flex-col p-7 ${wide ? 'md:p-10' : ''}`}>
        <p className="eyebrow">
          <span className="text-ember">{project.index}</span> · {project.category}
        </p>
        <h3 id={`${project.id}-title`} className="mt-4 font-display text-2xl font-medium tracking-tight sm:text-3xl">
          {project.title}
        </h3>
        <p className="mt-3 leading-relaxed text-fg-muted text-pretty">{project.summary}</p>
        <TechList tech={project.tech} className="mt-6" />
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-8">
          <button
            type="button"
            onClick={onOpen}
            aria-haspopup="dialog"
            className="inline-flex items-center gap-1.5 font-mono text-[0.7rem] tracking-[0.22em] text-fg uppercase underline-offset-4 hover:underline"
          >
            Details
            <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
          <RepoLink project={project} subtle />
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

function RepoLink({ project, subtle }: { project: Project; subtle?: boolean }) {
  return (
    <LinkOrPlaceholder
      href={project.repo}
      placeholderLabel={`${project.title} repository link coming soon`}
      className={
        subtle
          ? 'inline-flex items-center gap-1.5 font-mono text-[0.7rem] tracking-[0.22em] text-fg-subtle uppercase hover:text-fg'
          : 'btn-line'
      }
    >
      <GitHubIcon className="size-4" />
      {project.repo ? 'Repository' : 'Repo coming soon'}
    </LinkOrPlaceholder>
  )
}
