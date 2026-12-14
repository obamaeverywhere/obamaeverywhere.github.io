import { useRef } from 'react'
import { useCanvasLoop } from '../../hooks/useCanvasLoop'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

/**
 * A planar 3-joint arm (base yaw is implied) solved with analytic 2-link IK.
 * The end effector follows the pointer while hovered and traces a slow
 * Lissajous path otherwise.
 */
export function ArmCover() {
  const reduce = usePrefersReducedMotion()
  const target = useRef({ x: 0, y: 0, hover: false, sx: 0.62, sy: 0.38 })

  const ref = useCanvasLoop(
    (ctx, t, w, h) => {
      const tg = target.current
      const bx = w * 0.38
      const by = h * 0.82
      const L1 = Math.min(w, h) * 0.36
      const L2 = L1 * 0.85
      const L3 = L1 * 0.22

      const idleX = 0.6 + Math.sin(t * 0.55) * 0.18
      const idleY = 0.42 + Math.sin(t * 0.9) * 0.14
      const wantX = tg.hover ? tg.x : idleX
      const wantY = tg.hover ? tg.y : idleY
      tg.sx += (wantX - tg.sx) * 0.12
      tg.sy += (wantY - tg.sy) * 0.12

      // Wrist target = end effector minus a downward-pointing tool link.
      const ex = tg.sx * w
      const ey = tg.sy * h
      let dx = ex - bx
      let dy = ey - L3 - by
      const reach = L1 + L2 - 1
      const d = Math.min(Math.hypot(dx, dy), reach)
      const ang = Math.atan2(dy, dx)
      dx = Math.cos(ang) * d
      dy = Math.sin(ang) * d
      const cos2 = (d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2)
      const q2 = -Math.acos(Math.max(-1, Math.min(1, cos2)))
      const q1 = ang - Math.atan2(L2 * Math.sin(q2), L1 + L2 * Math.cos(q2))

      const j1 = { x: bx + Math.cos(q1) * L1, y: by + Math.sin(q1) * L1 }
      const j2 = { x: j1.x + Math.cos(q1 + q2) * L2, y: j1.y + Math.sin(q1 + q2) * L2 }
      const j3 = { x: j2.x, y: j2.y + L3 }

      ctx.clearRect(0, 0, w, h)

      // Workspace grid + reach envelope
      ctx.strokeStyle = 'rgba(255,255,255,0.05)'
      ctx.lineWidth = 1
      for (let gx = (bx % 28) - 28; gx < w; gx += 28) {
        ctx.beginPath()
        ctx.moveTo(gx, 0)
        ctx.lineTo(gx, h)
        ctx.stroke()
      }
      for (let gy = (by % 28) - 28; gy < h; gy += 28) {
        ctx.beginPath()
        ctx.moveTo(0, gy)
        ctx.lineTo(w, gy)
        ctx.stroke()
      }
      ctx.setLineDash([3, 6])
      ctx.strokeStyle = 'rgba(224,121,79,0.25)'
      ctx.beginPath()
      ctx.arc(bx, by, L1 + L2, Math.PI, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])

      // Floor
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'
      ctx.beginPath()
      ctx.moveTo(0, by + 14)
      ctx.lineTo(w, by + 14)
      ctx.stroke()

      // Target crosshair
      ctx.strokeStyle = tg.hover ? 'rgba(224,121,79,1)' : 'rgba(224,121,79,0.6)'
      ctx.beginPath()
      ctx.arc(ex, ey, 7, 0, Math.PI * 2)
      ctx.moveTo(ex - 13, ey)
      ctx.lineTo(ex + 13, ey)
      ctx.moveTo(ex, ey - 13)
      ctx.lineTo(ex, ey + 13)
      ctx.stroke()

      // Links
      const link = (a: { x: number; y: number }, b: { x: number; y: number }, wdt: number, c: string) => {
        ctx.strokeStyle = c
        ctx.lineCap = 'round'
        ctx.lineWidth = wdt
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      }
      const base = { x: bx, y: by }
      link(base, j1, 14, 'rgba(140,122,217,0.85)')
      link(j1, j2, 11, 'rgba(191,184,193,0.9)')
      link(j2, j3, 6, 'rgba(237,234,230,0.95)')

      // Base
      ctx.fillStyle = 'rgba(255,255,255,0.12)'
      ctx.fillRect(bx - 30, by + 2, 60, 12)

      // Joints
      for (const j of [base, j1, j2]) {
        ctx.fillStyle = '#08070a'
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(j.x, j.y, 6, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      }
      // Gripper
      ctx.strokeStyle = 'rgba(237,234,230,0.95)'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(j3.x - 7, j3.y + 7)
      ctx.lineTo(j3.x - 7, j3.y)
      ctx.lineTo(j3.x + 7, j3.y)
      ctx.lineTo(j3.x + 7, j3.y + 7)
      ctx.stroke()

      // Joint readout
      ctx.font = '10px ui-monospace, Menlo, monospace'
      ctx.fillStyle = 'rgba(163,169,194,0.8)'
      const deg = (r: number) => ((r * 180) / Math.PI).toFixed(0).padStart(4, ' ')
      ctx.fillText(`J1 ${deg(-q1)}°`, 16, 22)
      ctx.fillText(`J2 ${deg(-q2)}°`, 16, 36)
      ctx.fillText(`J3 ${deg(Math.PI / 2 + q1 + q2)}°`, 16, 50)
    },
    { still: reduce, maxDpr: 2 },
  )

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="block size-full"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        target.current.x = (e.clientX - r.left) / r.width
        target.current.y = (e.clientY - r.top) / r.height
        target.current.hover = true
      }}
      onPointerLeave={() => {
        target.current.hover = false
      }}
    />
  )
}
