import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { site } from '../content/site'
import { supportsWebGL } from '../lib/webgl'
import { EffectBoundary } from './EffectBoundary'
import { useWebGLRecovery } from '../hooks/useWebGLRecovery'

const Lanyard = lazy(() => import('./reactbits/Lanyard'))

/**
 * Portrait for the About section: the photo printed on a 3D badge hanging from
 * a lanyard (drag, throw or click it to flip). The photo itself is used
 * exactly as supplied. Without WebGL, or if the 3D badge fails, the plain
 * photo is shown instead. Renders nothing if no image is configured.
 */
export function Portrait({ className = 'mb-10' }: { className?: string }) {
  const { portrait, fullName, education } = site
  // Files in public/ are served under the deploy base path (BASE_PATH, '/' by default).
  const src = portrait.src ? `${import.meta.env.BASE_URL}${portrait.src}` : null
  // three.js (r163+) renders with WebGL 2 only, so check for that specifically.
  const [webgl] = useState(() => supportsWebGL('webgl2'))
  const [badgeFailed, setBadgeFailed] = useState(false)
  if (!src) return null

  const photo = <StaticPhoto src={src} />
  return (
    <figure className={className}>
      {webgl ? (
        <EffectBoundary fallback={photo} onError={() => setBadgeFailed(true)}>
          {badgeFailed ? photo : <Badge src={src} onFail={() => setBadgeFailed(true)} />}
        </EffectBoundary>
      ) : (
        photo
      )}
      <figcaption className="eyebrow mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-fg-muted">
        <span className="ember-dot" aria-hidden="true" />
        {fullName} · {education.school}
      </figcaption>
      {webgl && !badgeFailed && <p className="eyebrow mt-2 pl-[1.1rem] text-fg-subtle">Drag it, throw it, tap to flip</p>}
    </figure>
  )
}

function StaticPhoto({ src }: { src: string }) {
  const { portrait } = site
  const [failed, setFailed] = useState(false)
  if (failed) return null
  return (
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
  )
}

/**
 * The 3D badge. It mounts only when the section is about to scroll into view,
 * so three.js isn't downloaded up front and the drop-in plays when it's seen.
 */
function Badge({ src, onFail }: { src: string; onFail: () => void }) {
  const { portrait } = site
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  // Rebuild the badge if the browser drops its WebGL context; give up after a few tries.
  const { generation, failed } = useWebGLRecovery(ref)
  useEffect(() => {
    if (failed) onFail()
  }, [failed, onFail])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true)
          io.disconnect()
        }
      },
      { rootMargin: '200px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      role="img"
      aria-label={portrait.alt}
      // Wider than its column so the badge can swing without being clipped;
      // the canvas is transparent and the margins sit over empty gutter.
      className="relative -mx-6 h-[24rem] w-[calc(100%+3rem)] sm:h-[27rem] lg:-mx-12 lg:w-[calc(100%+6rem)]"
    >
      {near && (
        <Suspense fallback={null}>
          <Lanyard
            key={generation}
            frontImage={src}
            backImage={`${import.meta.env.BASE_URL}avatar.webp`}
            orientation="landscape"
            imageFit="cover"
            finish="glossy"
            cardColor="#16141a"
            strapColor="#1c1a22"
            metal="graphite"
            size={0.5}
            strapLength={0.5}
            breeze={0.2}
            damping={0.65}
          />
        </Suspense>
      )}
    </div>
  )
}
