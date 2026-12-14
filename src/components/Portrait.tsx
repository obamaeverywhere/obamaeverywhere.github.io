import { useState } from 'react'
import { site } from '../content/site'

/**
 * Editorial portrait for the About section. Slightly muted to sit in the dark
 * palette, returning to full colour on hover. Renders nothing if no image is
 * configured or the file can't be loaded.
 */
export function Portrait({ className = 'mb-10' }: { className?: string }) {
  const { portrait, fullName, education } = site
  const [failed, setFailed] = useState(false)
  // Files in public/ are served under the deploy base path (e.g. /Maheer/).
  const src = portrait.src ? `${import.meta.env.BASE_URL}${portrait.src}` : null
  if (!src || failed) return null

  return (
    <figure className={`group relative overflow-hidden rounded-2xl border border-line bg-ink-900 ${className}`}>
      <img
        src={src}
        alt={portrait.alt}
        width={800}
        height={1000}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="aspect-[4/5] w-full object-cover object-[50%_20%] transition-[filter,transform] duration-700 ease-aura pointer-fine:[filter:grayscale(0.35)_contrast(1.04)_brightness(0.92)] pointer-fine:group-hover:scale-[1.02] pointer-fine:group-hover:[filter:none]"
      />
      {/* Fade into the page and carry a mono caption, like the rest of the UI. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-transparent to-ink-950/90"
      />
      <figcaption className="eyebrow absolute bottom-4 left-5 right-5 flex items-center gap-2.5 text-fg-muted">
        <span className="ember-dot" aria-hidden="true" />
        {fullName} · {education.school}
      </figcaption>
    </figure>
  )
}
