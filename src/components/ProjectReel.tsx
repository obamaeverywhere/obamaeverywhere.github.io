import { lazy, Suspense, useRef, useState } from 'react'
import { projects, type Project } from '../content/projects'
import { isCompactViewport } from '../lib/device'
import { supportsWebGL } from '../lib/webgl'
import { EffectBoundary } from './EffectBoundary'
import { useWebGLRecovery } from '../hooks/useWebGLRecovery'
import { Reveal } from './Reveal'

/** React Bits FlexCarousel (WebGL via ogl), loaded only when this section renders. */
const FlexCarousel = lazy(() => import('./reactbits/FlexCarousel'))

/** Stills of the site's own project cover illustrations, in public/covers (respecting the deploy base path). */
const covers = `${import.meta.env.BASE_URL}covers/`
const coverImage: Record<string, string> = {
  cosmos: `${covers}cosmos.webp`,
  'robotic-arm': `${covers}arm.webp`,
  'arduino-ros2': `${covers}serial.webp`,
  'mars-outpost': `${covers}mars.webp`,
}

const items = projects.map((p) => ({
  src: coverImage[p.id],
  alt: `${p.title} cover illustration`,
  title: p.title,
  subtitle: p.category,
}))

/**
 * A draggable strip of the project covers that bends through liquid glass at
 * its edges. Clicking the centred cover (or Enter) opens its details.
 */
export function ProjectReel({ onOpen }: { onOpen: (project: Project) => void }) {
  const [webgl] = useState(() => supportsWebGL())
  // Phones get a shorter strip with larger cards and tighter spacing.
  const [compact] = useState(isCompactViewport)
  const fallback = <StaticReel onOpen={onOpen} />
  // Rebuild the carousel if the browser drops its WebGL context; after a few
  // tries, fall back to the static covers.
  const box = useRef<HTMLDivElement>(null)
  const { generation, failed } = useWebGLRecovery(box)

  return (
    <Reveal className="mt-16 sm:mt-24">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-t border-line pt-8">
        <p className="eyebrow text-fg-muted">Project index</p>
        <p className="eyebrow text-fg-subtle">
          <span className="pointer-coarse:hidden">Drag, or focus and use the arrow keys · </span>
          Select a cover for details
        </p>
      </div>
      {!webgl || failed ? (
        fallback
      ) : (
        <div ref={box} className="relative mt-6 h-[24rem] sm:h-[28rem]">
          <EffectBoundary fallback={fallback}>
            <Suspense fallback={<div className="h-full w-full" aria-hidden="true" />}>
              <FlexCarousel
                key={generation}
                items={items}
                ariaLabel="Project covers"
                cardHeight={compact ? 0.52 : 0.55}
                gap={compact ? 16 : 28}
                radius={16}
                fit="landscape"
                focusOnClick={false}
                captureWheel={false}
                intro="rise"
                onSelect={(i) => onOpen(projects[i])}
                className="rounded-2xl text-fg focus-visible:shadow-[inset_0_0_0_1px_rgb(224_121_79/0.7)]"
              />
            </Suspense>
          </EffectBoundary>
        </div>
      )}
    </Reveal>
  )
}

/** Plain row of covers for browsers without WebGL. */
function StaticReel({ onOpen }: { onOpen: (project: Project) => void }) {
  return (
    <ul className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
      {projects.map((p, i) => (
        <li key={p.id}>
          <button
            type="button"
            onClick={() => onOpen(p)}
            className="group block w-full text-left"
          >
            <img
              src={items[i].src}
              alt=""
              loading="lazy"
              decoding="async"
              className="aspect-[16/10] w-full rounded-xl border border-line object-cover transition-[border-color,transform] duration-500 ease-aura group-hover:-translate-y-1 group-hover:border-line-strong"
            />
            <span className="mt-3 block text-sm text-fg">{p.title}</span>
            <span className="block text-xs text-fg-subtle">{p.category}</span>
            <span className="sr-only"> (open project details)</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
