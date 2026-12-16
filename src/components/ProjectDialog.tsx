import { ArrowUpRight, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { Project } from '../content/projects'
import { GitHubIcon } from './Icons'
import { LinkOrPlaceholder } from './LinkOrPlaceholder'

type Props = {
  project: Project | null
  onClose: () => void
}

/** Project details in a native <dialog>: built-in focus trap, Escape and top-layer stacking. */
export function ProjectDialog({ project, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (project && !d.open) d.showModal()
    if (!project && d.open) d.close()
  }, [project])

  return (
    <dialog
      ref={ref}
      className="project-dialog"
      aria-labelledby="project-dialog-title"
      onClose={onClose}
      onClick={(e) => {
        // Click on the backdrop (the dialog element itself) closes.
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
    >
      {project && (
        <div className="relative overflow-y-auto rounded-2xl border border-line bg-ink-900 p-7 sm:p-10">
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="absolute right-5 top-5 grid size-10 place-items-center rounded-full text-fg-muted transition-colors hover:bg-white/10 hover:text-fg"
            aria-label="Close project details"
          >
            <X className="size-5" />
          </button>

          <p className="eyebrow">
            <span className="text-ember">{project.index}</span> · {project.category}
          </p>
          <h3 id="project-dialog-title" className="mt-4 font-display text-display-md font-medium">
            {project.title}
          </h3>
          <p className="mt-5 leading-relaxed text-fg-muted text-pretty">{project.summary}</p>

          {project.features && (
            <div className="mt-8">
              <h4 className="eyebrow">Features</h4>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {project.features.map((f) => (
                  <li key={f} className="flex gap-3 text-sm text-fg">
                    <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-ember" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8">
            <h4 className="eyebrow">Technology</h4>
            <ul className="mt-4 flex flex-wrap gap-2">
              {project.tech.map((t) => (
                <li key={t} className="rounded-full border border-line px-3 py-1 text-xs text-fg-muted">
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="hairline mt-10" />

          <div className="mt-6 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-3">
              {project.live && (
                <LinkOrPlaceholder href={project.live} placeholderLabel="" className="btn-ember">
                  Play it
                  <ArrowUpRight className="size-4" />
                </LinkOrPlaceholder>
              )}
              {project.repo && (
                <LinkOrPlaceholder href={project.repo} placeholderLabel="" className="btn-line">
                  <GitHubIcon className="size-4" />
                  View repository
                  <ArrowUpRight className="size-4" />
                </LinkOrPlaceholder>
              )}
            </div>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="font-mono text-[0.7rem] tracking-[0.22em] text-fg-muted uppercase underline-offset-4 hover:text-fg hover:underline"
            >
              Back to projects
            </button>
          </div>
        </div>
      )}
    </dialog>
  )
}
