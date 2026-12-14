import { useRef } from 'react'
import { useCanvasLoop } from '../hooks/useCanvasLoop'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { useWindowPointer } from '../hooks/useWindowPointer'
import { journeyProgress } from '../lib/journey'

type Star = { x: number; y: number; z: number; r: number; tw: number; warm: boolean }

/**
 * Hero atmosphere: aurora haze along the top edge, an ember glow low on the
 * left, and a sparse star field with gentle pointer parallax.
 */
export function HeroBackground() {
  const reduce = usePrefersReducedMotion()
  const stars = useRef<Star[]>([])
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 })

  useWindowPointer((nx, ny) => {
    pointer.current.tx = nx
    pointer.current.ty = ny
  })

  const canvasRef = useCanvasLoop(
    (ctx, t, w, h) => {
      const p = pointer.current
      p.x += (p.tx - p.x) * 0.04
      p.y += (p.ty - p.y) * 0.04
      ctx.clearRect(0, 0, w, h)
      const jp = journeyProgress.get()
      for (const s of stars.current) {
        const px = s.x * w - p.x * s.z * 16
        // Stars stream downward (depth-scaled) as the journey progresses.
        const py = ((((s.y + jp * (0.6 + s.z * 2.4)) % 1) + 1) % 1) * h - p.y * s.z * 10
        ctx.globalAlpha = 0.2 + 0.6 * s.z * (0.6 + 0.4 * Math.sin(t * 1.1 + s.tw))
        ctx.fillStyle = s.warm ? '#f2b79a' : '#d9d4f0'
        ctx.beginPath()
        ctx.arc(px, py, s.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    },
    {
      still: reduce,
      maxDpr: 1.5,
      onResize: (w, h) => {
        const count = Math.round(Math.min(140, (w * h) / 10000))
        stars.current = Array.from({ length: count }, () => {
          const z = Math.random()
          return {
            x: Math.random(),
            y: Math.random(),
            z,
            r: 0.4 + z * 1.2,
            tw: Math.random() * 6.28,
            warm: Math.random() < 0.08,
          }
        })
      },
    },
  )

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Aurora band along the top */}
      <div
        className="aurora-a absolute -left-[15%] -top-[35%] h-[70%] w-[65%] rounded-[50%]"
        style={{ background: 'radial-gradient(closest-side, rgb(63 181 173 / 0.32), rgb(63 181 173 / 0.06) 60%, transparent 80%)' }}
      />
      <div
        className="aurora-b absolute -top-[40%] left-[25%] h-[75%] w-[70%] rounded-[50%]"
        style={{ background: 'radial-gradient(closest-side, rgb(91 111 214 / 0.34), rgb(140 122 217 / 0.08) 60%, transparent 80%)' }}
      />
      {/* Ember glow, low left */}
      <div
        // Hidden on phones, where it reads as a smudge on the left edge.
        className="absolute -left-[12%] top-[48%] hidden h-[48%] w-[30%] rounded-[50%] sm:block"
        style={{ background: 'radial-gradient(closest-side, rgb(224 121 79 / 0.2), transparent 75%)' }}
      />

      <canvas ref={canvasRef} className="absolute inset-0 size-full" />

      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-ink-950" />
    </div>
  )
}
