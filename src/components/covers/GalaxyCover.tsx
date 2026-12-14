import { useRef } from 'react'
import { useCanvasLoop } from '../../hooks/useCanvasLoop'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

type P = { r: number; a: number; y: number; size: number; color: string; speed: number }

const ARMS = 3
const COLORS = ['#ffffff', '#dfe6ff', '#9fb2ff', '#b9a3ff', '#7fe8e4']

function buildGalaxy(count: number): P[] {
  const out: P[] = []
  for (let i = 0; i < count; i++) {
    // Bias radius toward the core.
    const t = Math.pow(Math.random(), 1.25)
    const r = 0.03 + t * 0.97
    const arm = i % ARMS
    const spread = (Math.random() - 0.5) * (0.9 - r * 0.45) * (Math.random() < 0.85 ? 0.6 : 2.2)
    const a = (arm / ARMS) * Math.PI * 2 + r * 5.2 + spread
    const core = r < 0.18
    const color = core ? COLORS[Math.random() < 0.6 ? 0 : 1] : COLORS[2 + Math.floor(Math.random() * 3)]
    out.push({
      r,
      a,
      y: (Math.random() - 0.5) * 0.06 * (1 - r),
      size: core ? 0.6 + Math.random() * 0.8 : 0.5 + Math.random() * 1.1,
      color,
      speed: 0.14 / Math.sqrt(r + 0.08),
    })
  }
  return out
}

/**
 * Illustrative, lightweight 2D take on the COSMOS galaxy (a few thousand
 * particles — the real project renders ~72k with shaders). Pointer position
 * tilts and swirls the disc; hovering pushes particles away from the cursor.
 */
export function GalaxyCover({ className = '' }: { className?: string }) {
  const reduce = usePrefersReducedMotion()
  const particles = useRef<P[]>([])
  const pointer = useRef({ x: 0.5, y: 0.5, inside: false, tilt: 0.42, spin: 0, push: 0 })

  const ref = useCanvasLoop(
    (ctx, t, w, h) => {
      const p = pointer.current
      const targetTilt = p.inside ? 0.25 + p.y * 0.45 : 0.42
      p.tilt += (targetTilt - p.tilt) * 0.05
      p.spin += ((p.inside ? (p.x - 0.5) * 0.9 : 0) - p.spin) * 0.04
      p.push += ((p.inside ? 1 : 0) - p.push) * 0.08

      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, w, h)

      const cx = w / 2
      const cy = h / 2
      const R = Math.min(w * 0.45, h * 0.6)
      const mx = p.x * w
      const my = p.y * h

      // Core glow
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.5)
      g.addColorStop(0, 'rgba(230,225,255,0.55)')
      g.addColorStop(0.25, 'rgba(169,139,255,0.18)')
      g.addColorStop(1, 'rgba(111,140,255,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.ellipse(cx, cy, R * 0.6, R * 0.6 * p.tilt * 1.4, 0, 0, Math.PI * 2)
      ctx.fill()

      ctx.globalCompositeOperation = 'lighter'
      const cosT = p.tilt
      for (const q of particles.current) {
        const ang = q.a + t * q.speed + p.spin
        let x = cx + Math.cos(ang) * q.r * R
        let y = cy + (Math.sin(ang) * q.r * cosT + q.y) * R
        if (p.push > 0.01) {
          const dx = x - mx
          const dy = y - my
          const d2 = dx * dx + dy * dy
          if (d2 < 9000) {
            const f = (1 - d2 / 9000) * 26 * p.push
            const d = Math.sqrt(d2) || 1
            x += (dx / d) * f
            y += (dy / d) * f
          }
        }
        ctx.globalAlpha = q.r < 0.18 ? 0.35 : 0.3 + (1 - q.r) * 0.5
        ctx.fillStyle = q.color
        ctx.fillRect(x, y, q.size, q.size)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    },
    {
      still: reduce,
      maxDpr: 1.5,
      onResize: (w) => {
        if (!particles.current.length || Math.abs(particles.current.length - (w < 500 ? 2200 : 5000)) > 10) {
          particles.current = buildGalaxy(w < 500 ? 2200 : 5000)
        }
      },
    },
  )

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`block size-full ${className}`}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        pointer.current.x = (e.clientX - r.left) / r.width
        pointer.current.y = (e.clientY - r.top) / r.height
        pointer.current.inside = e.pointerType === 'mouse'
      }}
      onPointerLeave={() => {
        pointer.current.inside = false
      }}
    />
  )
}
