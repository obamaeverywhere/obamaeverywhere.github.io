import { X } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { life } from '../content/life'
import { isCompactViewport } from '../lib/device'
import { EffectBoundary } from './EffectBoundary'
import { Reveal } from './Reveal'

/** React Bits CircularCarousel, loaded only when the gallery nears the screen. */
const CircularCarousel = lazy(() => import('./reactbits/CircularCarousel'))

const dir = `${import.meta.env.BASE_URL}travel/`
const photos = life.gallery.map((p) => ({
  src: `${dir}${p.file}`,
  alt: `${p.title}, a photo by Maheer`,
  title: p.title,
  subtitle: p.subtitle,
}))

/**
 * Maheer's travel photos on a slowly turning 3D ring. Hovering a card lifts it
 * slightly; clicking or tapping it (or Enter) shows the whole, uncropped photo.
 * A click anywhere, the close button or Escape closes it.
 */
export function TravelGallery() {
  const [compact] = useState(isCompactViewport)
  const box = useRef<HTMLDivElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const [near, setNear] = useState(false)
  const [open, setOpen] = useState<number | null>(null)

  // Mount the carousel (and fetch its photos) only when it is about to scroll into view.
  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '600px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const close = () => {
    setOpen(null)
    // Keyboard and screen-reader users land back on the carousel.
    box.current?.querySelector<HTMLElement>('[aria-roledescription="carousel"]')?.focus({ preventScroll: true })
  }

  // While a photo is open: focus its close button, and let Escape close it.
  useEffect(() => {
    if (open === null) return
    closeButton.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const photo = open === null ? null : photos[open]

  return (
    <Reveal className="mt-16 sm:mt-20">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-t border-line pt-8">
        <p className="eyebrow text-fg-muted">{life.galleryLabel}</p>
        <p className="eyebrow text-fg-subtle">
          <span className="pointer-coarse:hidden">Drag to turn · click a photo to see all of it</span>
          <span className="hidden pointer-coarse:inline">Swipe to turn · tap a photo</span>
        </p>
      </div>

      <div ref={box} className="relative mt-6 h-[27rem] overflow-hidden rounded-2xl text-fg sm:h-[36rem]">
        {near && (
          <EffectBoundary fallback={<StaticGallery />}>
            <Suspense fallback={<div className="h-full w-full" aria-hidden="true" />}>
              <CircularCarousel
                items={photos}
                ariaLabel="Travel photos"
                preset="cylinder"
                intro="rise"
                cardWidth={230}
                aspectRatio={0.8}
                gap={compact ? 16 : 25}
                zoom={compact ? 2.6 : 1}
                speed={12}
                captions
                fadeColor="#08070a"
                cornerRadius={14}
                onItemClick={(_, i) => setOpen(i)}
                className="focus-visible:shadow-[inset_0_0_0_1px_rgb(224_121_79/0.7)]"
              />
            </Suspense>
          </EffectBoundary>
        )}

        {/* The whole photo, uncropped, over the ring. Rendered only while open. */}
        {photo && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={photo.title}
            className="absolute inset-0 z-40 flex animate-[gallery-open_260ms_ease-out_both] cursor-zoom-out items-center justify-center bg-ink-950/85 p-6 backdrop-blur-[3px] motion-reduce:animate-none sm:p-10"
            onClick={close}
          >
            <figure className="flex max-h-full max-w-full flex-col items-center">
              <img
                src={photo.src}
                alt={photo.alt}
                decoding="async"
                className="max-h-[calc(27rem-7rem)] max-w-full rounded-xl object-contain shadow-[0_30px_80px_-20px_rgb(0_0_0/0.9)] ring-1 ring-white/10 sm:max-h-[calc(36rem-9rem)]"
              />
              <figcaption className="mt-4 text-center text-sm text-fg">
                {photo.title}
                <span className="ml-2 text-fg-subtle">{photo.subtitle}</span>
              </figcaption>
            </figure>
            <button
              ref={closeButton}
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                close()
              }}
              className="absolute top-3 right-3 grid size-10 place-items-center rounded-full border border-line-strong bg-ink-900/80 text-fg-muted transition-colors hover:text-fg sm:top-4 sm:right-4"
            >
              <X className="size-4" aria-hidden="true" />
              <span className="sr-only">Close photo</span>
            </button>
          </div>
        )}
      </div>
    </Reveal>
  )
}

/** Plain photo grid if the carousel fails to load. */
function StaticGallery() {
  return (
    <ul className="grid h-full grid-cols-2 gap-4 overflow-y-auto sm:grid-cols-3 lg:grid-cols-4">
      {photos.map((p) => (
        <li key={p.src}>
          <figure>
            <img
              src={p.src}
              alt={p.alt}
              loading="lazy"
              decoding="async"
              className="w-full rounded-xl border border-line object-contain"
            />
            <figcaption className="mt-3 text-sm text-fg">{p.title}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  )
}
