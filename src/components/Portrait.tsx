import { useState } from 'react'
import { site } from '../content/site'

/**
 * Portrait for the About section, shown exactly as supplied: no crop, filter
 * or overlay. Renders nothing if no image is configured or it can't be loaded.
 */
export function Portrait({ className = 'mb-10' }: { className?: string }) {
  const { portrait, fullName, education } = site
  const [failed, setFailed] = useState(false)
  // Files in public/ are served under the deploy base path (e.g. /Maheer/).
  const src = portrait.src ? `${import.meta.env.BASE_URL}${portrait.src}` : null
  if (!src || failed) return null

  return (
    <figure className={className}>
      <img
        src={src}
        alt={portrait.alt}
        width={portrait.width}
        height={portrait.height}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="h-auto w-full rounded-2xl border border-line"
      />
      <figcaption className="eyebrow mt-4 flex items-center gap-2.5 text-fg-muted">
        <span className="ember-dot" aria-hidden="true" />
        {fullName} · {education.school}
      </figcaption>
    </figure>
  )
}
