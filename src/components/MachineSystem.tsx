import { useRef } from 'react'
import { useCanvasLoop } from '../hooks/useCanvasLoop'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { useWindowPointer } from '../hooks/useWindowPointer'
import { journeyProgress } from '../lib/journey'

/* ── Computer geometry (units: the screen is ~2 wide) ──────── */

type V3 = [number, number, number]
type Seg = [V3, V3]
type Pt = [number, number]

/** One piece of the computer and the scroll window in which it flies into place. */
type Part = { segs: Seg[]; win: [number, number]; off: V3; spin: number; seed: number; strong?: boolean }

const MON = { x: 1, top: 0.92, bottom: -0.34, back: -0.16 }
const SCR = { x: 0.9, top: 0.83, bottom: -0.25 }

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

const rectXY = (x0: number, y0: number, x1: number, y1: number, z: number): Seg[] => [
  [[x0, y0, z], [x1, y0, z]],
  [[x1, y0, z], [x1, y1, z]],
  [[x1, y1, z], [x0, y1, z]],
  [[x0, y1, z], [x0, y0, z]],
]

const rectXZ = (x0: number, z0: number, x1: number, z1: number, y: number): Seg[] => [
  [[x0, y, z0], [x1, y, z0]],
  [[x1, y, z0], [x1, y, z1]],
  [[x1, y, z1], [x0, y, z1]],
  [[x0, y, z1], [x0, y, z0]],
]

function buildParts(): Part[] {
  const r = rng(7)
  const scatter = (): V3 => {
    const a = r() * Math.PI * 2
    const d = 1.35 * (0.75 + r() * 0.5)
    return [Math.cos(a) * d * 1.5, Math.sin(a) * d, (r() - 0.5) * 1.6]
  }
  const parts: Part[] = []
  const add = (segs: Seg[], win: [number, number], strong = false) =>
    parts.push({ segs, win, off: scatter(), spin: (r() - 0.5) * 2.4, seed: r() * 10, strong })

  add(rectXY(-MON.x, MON.bottom, MON.x, MON.top, 0), [0.13, 0.21], true)
  add(rectXY(-SCR.x, SCR.bottom, SCR.x, SCR.top, 0.001), [0.15, 0.23])
  const bx = MON.x * 0.86
  add(
    [
      ...rectXY(-bx, MON.bottom + 0.06, bx, MON.top - 0.06, MON.back),
      [[-MON.x, MON.top, 0], [-bx, MON.top - 0.06, MON.back]],
      [[MON.x, MON.top, 0], [bx, MON.top - 0.06, MON.back]],
      [[-MON.x, MON.bottom, 0], [-bx, MON.bottom + 0.06, MON.back]],
      [[MON.x, MON.bottom, 0], [bx, MON.bottom + 0.06, MON.back]],
    ],
    [0.17, 0.25],
  )
  add(
    [
      [[-0.07, MON.bottom, -0.08], [-0.09, -0.62, -0.08]],
      [[0.07, MON.bottom, -0.08], [0.09, -0.62, -0.08]],
    ],
    [0.19, 0.27],
  )
  add(rectXZ(-0.42, -0.3, 0.42, 0.14, -0.62), [0.2, 0.28])
  const kb: Seg[] = rectXZ(-0.86, 0.34, 0.86, 0.8, -0.64)
  for (let i = 1; i < 4; i++) {
    const z = 0.34 + (0.46 * i) / 4
    kb.push([[-0.86, -0.64, z], [0.86, -0.64, z]])
  }
  for (let i = 1; i < 12; i++) {
    const x = -0.86 + (1.72 * i) / 12
    kb.push([[x, -0.64, 0.34], [x, -0.64, 0.8 - (i % 3 === 0 ? 0.115 : 0)]])
  }
  add(kb, [0.22, 0.3])
  return parts
}

/* ── The program on screen; lines 1–4 become the system's nodes ── */

type Tok = [text: string, kind: 'kw' | 'fn' | 'id' | 'pun']

const CODE: Tok[][] = [
  [['def ', 'kw'], ['run', 'fn'], ['(', 'pun'], ['frame', 'id'], ['):', 'pun']],
  [['    hands ', 'id'], ['= ', 'pun'], ['track', 'fn'], ['(', 'pun'], ['frame', 'id'], [')', 'pun']],
  [['    gesture ', 'id'], ['= ', 'pun'], ['classify', 'fn'], ['(', 'pun'], ['hands', 'id'], [')', 'pun']],
  [['    galaxy', 'id'], ['.', 'pun'], ['rotate', 'fn'], ['(', 'pun'], ['gesture', 'id'], [')', 'pun']],
  [['    ', 'id'], ['return ', 'kw'], ['render', 'fn'], ['(', 'pun'], ['galaxy', 'id'], [')', 'pun']],
]
const TEXT = CODE.map((l) => l.map((t) => t[0]).join(''))
const TOTAL = TEXT.reduce((n, l) => n + l.length, 0)
/** Node label for each line (line 0, the header, stays on screen). */
const LABEL = ['', 'track', 'classify', 'rotate', 'render']

const COLOR: Record<Tok[1], string> = {
  kw: '224,121,79',
  fn: '183,166,255',
  id: '214,208,222',
  pun: '139,132,145',
}

/* ── Math ───────────────────────────────────────────────────── */

const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
const smooth = (x: number) => x * x * (3 - 2 * x)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ramp = (p: number, a: number, b: number) => smooth(clamp01((p - a) / (b - a)))

function rot(v: V3, ry: number, rx: number): V3 {
  const cy = Math.cos(ry)
  const sy = Math.sin(ry)
  const x = v[0] * cy + v[2] * sy
  const z = -v[0] * sy + v[2] * cy
  const cx = Math.cos(rx)
  const sx = Math.sin(rx)
  return [x, v[1] * cx - z * sx, v[1] * sx + z * cx]
}

function bez(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const u = 1 - t
  const a = u * u * u
  const b = 3 * u * u * t
  const c = 3 * u * t * t
  const d = t * t * t
  return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2))
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.arcTo(x + w, y, x + w, y + h, rr)
  ctx.arcTo(x + w, y + h, x, y + h, rr)
  ctx.arcTo(x, y + h, x, y, rr)
  ctx.arcTo(x, y, x + w, y, rr)
  ctx.closePath()
}

/**
 * The vertical band the animation may use, in canvas pixels: from just below
 * the fixed nav to just above the highest stage label. Null when the stage
 * statements aren't on the page (reduced-motion hero).
 */
function measureBand(canvas: HTMLCanvasElement): { top: number; bottom: number } | null {
  const labels = document.querySelectorAll<HTMLElement>('#top ol[aria-label="Highlights"] p.eyebrow')
  if (!labels.length) return null
  const canvasTop = canvas.getBoundingClientRect().top
  // Layout position (ignores the stages' scroll transforms): sum offsets up to
  // the first ancestor that also contains the canvas.
  let labelTop = Infinity
  labels.forEach((label) => {
    let y = 0
    let el: HTMLElement | null = label
    while (el && !el.contains(canvas)) {
      y += el.offsetTop
      el = el.offsetParent as HTMLElement | null
    }
    labelTop = Math.min(labelTop, y)
  })
  const nav = document.querySelector('header')
  const navBottom = nav ? nav.getBoundingClientRect().bottom - canvasTop : 72
  // The canvas sits at the top of the pinned stage, so stage offsets are canvas offsets.
  return { top: Math.max(0, navBottom) + 10, bottom: labelTop - 14 }
}

/* Screen-local coordinates for the code: 1000 wide, 600 tall. */
const LOCAL_W = 1000
const LOCAL_H = 600
const PAD_X = 64
const LINE_Y0 = 118
const LINE_DY = 92
const FONT = 46

/**
 * Scroll-driven background for the pinned hero: a computer builds itself, the
 * code is written on its screen, and the code comes out as a running system.
 *   Intro   — loose computer parts float as faint wireframes.
 *   Stage 1 — the parts fly in and lock together; the screen powers on.
 *   Stage 2 — a short program types itself out on the screen and runs.
 *   Stage 3 — its lines fly out and become nodes wired around the machine;
 *             data leaves the computer, flows through them and comes back.
 * Then it pushes towards the viewer and fades as the content sheet rises.
 * Plain 2D canvas with a light perspective projection, no WebGL.
 */
export function MachineSystem({ className = '' }: { className?: string }) {
  const reduce = usePrefersReducedMotion()
  const parts = useRef<Part[] | null>(null)
  // Free band between the nav and the highest stage label, re-measured now and then.
  const band = useRef({ top: 0, bottom: 0, at: -Infinity, w: 0, h: 0 })
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 })

  useWindowPointer((nx, ny) => {
    pointer.current.tx = nx
    pointer.current.ty = ny
  })

  const ref = useCanvasLoop(
    (ctx, t, w, h) => {
      if (!parts.current) parts.current = buildParts()
      const pt = pointer.current
      pt.x += (pt.tx - pt.x) * 0.035
      pt.y += (pt.ty - pt.y) * 0.035

      // Reduced motion: one still frame of the running system, kept quiet
      // because it sits behind the intro text.
      const jp = reduce ? 0.66 : journeyProgress.get()
      const exit = reduce ? 0 : ramp(jp, 0.68, 0.84)
      let fade = reduce ? 0.4 : 1 - exit

      const narrow = w < 640
      // Sits above the stage statements (which are centred), so they stay readable.
      const cx = w / 2
      // Default size and place; on short or narrow screens, shrink to fit the
      // band between the nav and the stage statements so nothing overlaps.
      const b = band.current
      if (t - b.at > 0.75 || b.w !== w || b.h !== h) {
        const m = measureBand(ctx.canvas)
        b.top = m?.top ?? 0
        b.bottom = m?.bottom ?? 0
        b.at = t
        b.w = w
        b.h = h
      }
      let cy = h * (narrow ? 0.27 : 0.285)
      let R0 = narrow ? Math.min(w * 0.28, h * 0.16) : Math.min(w * 0.17, h * 0.19)
      // 1 when it has its own space; lower when it has to sit behind the text.
      let dim = 1
      if (!reduce && b.bottom > b.top) {
        // Projected figure: ~1.0 R above the centre (monitor top) and ~1.05 R
        // below (keyboard front), i.e. about 2.1 R tall.
        const nodeRoom = narrow ? 80 : 150
        const byWidth = (w / 2 - 12 - nodeRoom) / 1.05
        const minR = narrow ? 70 : 95
        const fit = (b.bottom - b.top) / 2.1
        if (fit >= minR) {
          R0 = Math.min(R0, fit, byWidth)
          cy = b.top + 1.02 * R0 + Math.max(0, (b.bottom - b.top - 2.1 * R0) / 2)
        } else {
          // Too short to fit above the statements (e.g. a short window): keep
          // it below the nav and let it sit, dimmed, behind the text.
          const avail = h - 40 - b.top
          R0 = Math.max(minR * 0.8, Math.min(R0, avail / 2.1, byWidth))
          cy = b.top + 1.02 * R0 + Math.max(0, (avail - 2.1 * R0) / 2)
          dim = 0.38
        }
      }
      const R = R0 * (1 + exit * 1.8)
      fade *= dim
      const cam = 4.2
      const sway = reduce ? 0 : Math.sin(t * 0.3) * 0.06
      const ry = -0.32 + sway + pt.x * 0.25
      const rx = 0.14 + pt.y * 0.1

      const project = (v: V3): Pt => {
        const p = rot(v, ry, rx)
        const k = cam / (cam - p[2])
        return [cx + p[0] * R * k, cy - p[1] * R * k]
      }

      ctx.clearRect(0, 0, w, h)
      ctx.lineCap = 'round'

      const power = ramp(jp, 0.28, 0.34)
      const typed = Math.floor(ramp(jp, 0.34, 0.45) * TOTAL)
      const running = ramp(jp, 0.45, 0.5)
      const lift = LABEL.map((_, i) => (i === 0 ? 0 : ramp(jp, 0.5 + (i - 1) * 0.022, 0.57 + (i - 1) * 0.022)))
      const wired = ramp(jp, 0.55, 0.63)
      const live = ramp(jp, 0.6, 0.66)

      // Screen corners -> an affine map for drawing the code on the screen.
      const TL = project([-SCR.x, SCR.top, 0.002])
      const TR = project([SCR.x, SCR.top, 0.002])
      const BL = project([-SCR.x, SCR.bottom, 0.002])
      const BR = project([SCR.x, SCR.bottom, 0.002])
      const ax = (TR[0] - TL[0]) / LOCAL_W
      const ay = (TR[1] - TL[1]) / LOCAL_W
      const bx = (BL[0] - TL[0]) / LOCAL_H
      const by = (BL[1] - TL[1]) / LOCAL_H
      const toScreen = (u: number, v: number): Pt => [TL[0] + ax * u + bx * v, TL[1] + ay * u + by * v]

      // Screen glow once powered.
      if (power > 0.01) {
        const [gx, gy] = toScreen(LOCAL_W / 2, LOCAL_H / 2)
        const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, R * 1.2)
        g.addColorStop(0, `rgba(140,122,217,${0.3 * power * fade})`)
        g.addColorStop(0.65, `rgba(91,111,214,${0.14 * power * fade})`)
        g.addColorStop(1, `rgba(91,111,214,${0.05 * power * fade})`)
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.moveTo(TL[0], TL[1])
        ctx.lineTo(TR[0], TR[1])
        ctx.lineTo(BR[0], BR[1])
        ctx.lineTo(BL[0], BL[1])
        ctx.closePath()
        ctx.fill()
      }

      // The computer: parts fly in from their scattered spots, then hold.
      for (const part of parts.current) {
        const q = ramp(jp, part.win[0], part.win[1])
        const loose = 1 - q
        let mx = 0
        let my = 0
        for (const [a, b] of part.segs) {
          mx += a[0] + b[0]
          my += a[1] + b[1]
        }
        mx /= part.segs.length * 2
        my /= part.segs.length * 2
        const drift = reduce ? 0 : Math.sin(t * 0.6 + part.seed) * 0.06 * loose
        const ang = part.spin * loose + (reduce ? 0 : Math.sin(t * 0.25 + part.seed) * 0.2 * loose)
        const ca = Math.cos(ang)
        const sa = Math.sin(ang)
        const place = (v: V3): V3 => {
          const lx = v[0] - mx
          const ly = v[1] - my
          return [
            mx + (lx * ca - ly * sa) + part.off[0] * loose,
            my + (lx * sa + ly * ca) + part.off[1] * loose + drift,
            v[2] + part.off[2] * loose,
          ]
        }
        const base = part.strong ? 0.62 : 0.46
        ctx.strokeStyle = `rgba(214,208,222,${(0.16 + (base - 0.16) * q) * fade})`
        ctx.lineWidth = part.strong ? 1.4 : 1
        ctx.beginPath()
        for (const [a, b] of part.segs) {
          const p0 = project(place(a))
          const p1 = project(place(b))
          ctx.moveTo(p0[0], p0[1])
          ctx.lineTo(p1[0], p1[1])
        }
        ctx.stroke()
        // A brief ember flash as each part locks into place.
        const lock = q > 0.9 && q < 1 ? (q - 0.9) / 0.1 : 0
        if (lock > 0) {
          ctx.strokeStyle = `rgba(224,121,79,${0.5 * Math.sin(lock * Math.PI) * fade})`
          ctx.lineWidth = 2
          ctx.stroke()
        }
      }

      // Power light.
      if (power > 0.01) {
        const [lx, ly] = project([MON.x - 0.1, MON.bottom + 0.045, 0.002])
        ctx.globalCompositeOperation = 'lighter'
        const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, 9)
        g.addColorStop(0, `rgba(255,190,150,${power * fade})`)
        g.addColorStop(1, 'rgba(224,121,79,0)')
        ctx.fillStyle = g
        ctx.fillRect(lx - 9, ly - 9, 18, 18)
        ctx.globalCompositeOperation = 'source-over'
      }

      // The code, written on the screen (in the screen's own perspective).
      const step = reduce ? 2 : 1 + (Math.floor(t * 1.6) % 4)
      if (power > 0.2) {
        ctx.save()
        ctx.transform(ax, ay, bx, by, TL[0], TL[1])
        ctx.font = `500 ${FONT}px "IBM Plex Mono", ui-monospace, monospace`
        ctx.textBaseline = 'middle'
        let before = 0
        CODE.forEach((line, i) => {
          const y = LINE_Y0 + i * LINE_DY
          const a = (1 - clamp01(lift[i] * 3)) * fade
          // Execution marker while the program runs, before the lines leave.
          if (running > 0 && i === step && a > 0.01) {
            ctx.fillStyle = `rgba(224,121,79,${0.12 * running * a})`
            ctx.fillRect(PAD_X - 20, y - LINE_DY / 2 + 6, LOCAL_W - 2 * PAD_X + 40, LINE_DY - 12)
            ctx.fillStyle = `rgba(224,121,79,${0.9 * running * a})`
            ctx.fillRect(PAD_X - 34, y - LINE_DY / 2 + 14, 8, LINE_DY - 28)
          }
          let left = Math.max(0, typed - before)
          let x = PAD_X
          for (const [text, kind] of line) {
            if (left <= 0 || a <= 0.01) break
            ctx.fillStyle = `rgba(${COLOR[kind]},${0.92 * a})`
            ctx.fillText(text.slice(0, left), x, y)
            left -= text.length
            x += ctx.measureText(text).width
          }
          // Caret while typing.
          const len = TEXT[i].length
          if (power > 0.9 && typed < TOTAL && typed >= before && typed < before + len + (i === CODE.length - 1 ? 1 : 0)) {
            if (reduce || Math.floor(t * 2.4) % 2 === 0) {
              const cxp = PAD_X + ctx.measureText(TEXT[i].slice(0, typed - before)).width
              ctx.fillStyle = `rgba(224,121,79,${0.9 * fade})`
              ctx.fillRect(cxp + 4, y - FONT * 0.55, 6, FONT * 1.1)
            }
          }
          before += len
        })
        // Once the system is live, the screen reports it.
        if (live > 0.01) {
          const y = LINE_Y0 + 2.5 * LINE_DY
          const blink = reduce ? 1 : 0.6 + 0.4 * Math.sin(t * 4)
          ctx.fillStyle = `rgba(224,121,79,${live * blink * fade})`
          ctx.beginPath()
          ctx.arc(PAD_X + 14, y, 12, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = `rgba(214,208,222,${0.85 * live * fade})`
          ctx.fillText('running', PAD_X + 46, y)

          // Live activity graph: throughput scrolling across the screen.
          const gx0 = PAD_X
          const gx1 = LOCAL_W - PAD_X
          const gy = LINE_Y0 + 4.1 * LINE_DY
          const amp = LINE_DY * 0.75
          ctx.strokeStyle = `rgba(139,132,145,${0.35 * live * fade})`
          ctx.lineWidth = 3
          ctx.beginPath()
          ctx.moveTo(gx0, gy)
          ctx.lineTo(gx1, gy)
          ctx.stroke()
          ctx.strokeStyle = `rgba(224,121,79,${0.85 * live * fade})`
          ctx.lineWidth = 6
          ctx.beginPath()
          const tt = reduce ? 0 : t
          for (let i = 0; i <= 60; i++) {
            const u = i / 60
            const v = 0.5 + 0.3 * Math.sin(u * 9 - tt * 2.2) + 0.18 * Math.sin(u * 23 - tt * 3.7 + 1.3)
            const px = lerp(gx0, gx1, u)
            const py = gy - clamp01(v) * amp
            if (i === 0) ctx.moveTo(px, py)
            else ctx.lineTo(px, py)
          }
          ctx.stroke()
        }
        ctx.restore()
      }

      // System nodes: two columns either side of the machine.
      const left = Math.min(TL[0], BL[0])
      const right = Math.max(TR[0], BR[0])
      const top = Math.min(TL[1], TR[1])
      const bottom = Math.max(BL[1], BR[1])
      const fontPx = narrow ? 10 : 13
      ctx.font = `500 ${fontPx}px "IBM Plex Mono", ui-monospace, monospace`
      ctx.textBaseline = 'middle'
      const gap = narrow ? 14 : Math.min(90, w * 0.05)
      const nodeH = fontPx * 2.3
      const span = bottom - top
      // track (left top) → classify (left bottom) → rotate (right bottom) → render (right top)
      const slots: Pt[] = [
        [0, 0],
        [left - gap, top + span * 0.22],
        [left - gap, top + span * 0.8],
        [right + gap, top + span * 0.8],
        [right + gap, top + span * 0.22],
      ]
      const nodes = LABEL.map((label, i) => {
        if (i === 0) return null
        const lw = ctx.measureText(label).width + (narrow ? 18 : 26)
        const side = i <= 2 ? -1 : 1
        const nx = slots[i][0] + (side < 0 ? -lw : 0)
        const ny = slots[i][1] - nodeH / 2
        // Launch point: the line's place on the screen.
        const [sx, sy] = toScreen(PAD_X + 220, LINE_Y0 + i * LINE_DY)
        const m = lift[i]
        const bw = lerp(lw * 0.6, lw, m)
        const bh = lerp(nodeH * 0.6, nodeH, m)
        return { label, m, x: lerp(sx - bw / 2, nx, m), y: lerp(sy - bh / 2, ny, m), w: bw, h: bh, side }
      })

      // Wires: screen → track → classify → rotate → render → screen.
      const port = (i: number, dir: 'l' | 'r' | 't' | 'b'): Pt => {
        const n = nodes[i]!
        if (dir === 'l') return [n.x, n.y + n.h / 2]
        if (dir === 'r') return [n.x + n.w, n.y + n.h / 2]
        if (dir === 't') return [n.x + n.w / 2, n.y]
        return [n.x + n.w / 2, n.y + n.h]
      }
      const screenL = toScreen(0, LOCAL_H * 0.22 + 30)
      const screenR = toScreen(LOCAL_W, LOCAL_H * 0.22 + 30)
      const curve = (a: Pt, b: Pt, ha: Pt, hb: Pt): [Pt, Pt, Pt, Pt] => [a, [a[0] + ha[0], a[1] + ha[1]], [b[0] + hb[0], b[1] + hb[1]], b]
      const k = gap * 0.8
      const wires: [Pt, Pt, Pt, Pt][] = nodes[1]
        ? [
            curve(screenL, port(1, 'r'), [-k, 0], [k, 0]),
            curve(port(1, 'b'), port(2, 't'), [0, span * 0.2], [0, -span * 0.2]),
            curve(port(2, 'b'), port(3, 'b'), [0, span * 0.3], [0, span * 0.3]),
            curve(port(3, 't'), port(4, 'b'), [0, -span * 0.2], [0, span * 0.2]),
            curve(port(4, 'l'), screenR, [-k, 0], [k, 0]),
          ]
        : []

      wires.forEach((wire, i) => {
        const p = clamp01(wired * 1.6 - i * 0.15)
        if (p <= 0.001) return
        ctx.strokeStyle = `rgba(191,184,193,${0.42 * fade})`
        ctx.lineWidth = 1.2
        ctx.beginPath()
        for (let s = 0; s <= 36; s++) {
          const [x, y] = bez(wire[0], wire[1], wire[2], wire[3], (s / 36) * p)
          if (s === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.stroke()
      })

      // Data packets: one loop out of the machine, through the system, back in.
      const pulse = [0, 0, 0, 0, 0]
      if (live > 0.01) {
        ctx.globalCompositeOperation = 'lighter'
        const loop = reduce ? 0.35 : (t * 0.22) % 1
        for (let n = 0; n < 3; n++) {
          const pos = ((loop + n / 3) % 1) * wires.length
          const wi = Math.floor(pos)
          const f = pos - wi
          const [x, y] = bez(wires[wi][0], wires[wi][1], wires[wi][2], wires[wi][3], f)
          if (wi >= 1 && f < 0.15) pulse[wi] = Math.max(pulse[wi], (1 - f / 0.15) * live)
          const rad = narrow ? 6 : 8
          const g = ctx.createRadialGradient(x, y, 0, x, y, rad)
          g.addColorStop(0, `rgba(255,214,190,${0.95 * live * fade})`)
          g.addColorStop(1, 'rgba(224,121,79,0)')
          ctx.fillStyle = g
          ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2)
        }
        ctx.globalCompositeOperation = 'source-over'
      }

      // Nodes on top of their wires.
      nodes.forEach((n, i) => {
        if (!n || n.m <= 0.001) return
        const a = clamp01(n.m * 2) * fade
        const glow = pulse[i]
        roundRect(ctx, n.x, n.y, n.w, n.h, 7)
        ctx.fillStyle = `rgba(22,20,26,${0.9 * a})`
        ctx.fill()
        ctx.lineWidth = 1 + glow
        ctx.strokeStyle = `rgba(${Math.round(lerp(191, 240, glow))},${Math.round(lerp(184, 150, glow))},${Math.round(lerp(193, 110, glow))},${(0.6 + glow * 0.4) * a})`
        ctx.stroke()
        ctx.textAlign = 'center'
        ctx.fillStyle = `rgba(183,166,255,${0.95 * clamp01(n.m * 1.6 - 0.4) * fade})`
        ctx.fillText(n.label, n.x + n.w / 2, n.y + n.h / 2)
        ctx.textAlign = 'left'
      })
    },
    { still: reduce, maxDpr: 2 },
  )

  return <canvas ref={ref} aria-hidden="true" className={`block size-full ${className}`} />
}
