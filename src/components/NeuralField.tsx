import { useRef } from 'react'
import { useCanvasLoop } from '../hooks/useCanvasLoop'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { useWindowPointer } from '../hooks/useWindowPointer'
import { journeyProgress } from '../lib/journey'

type V3 = [number, number, number]

type Field = {
  n: number
  /** Formation A: neural / graph network. */
  net: V3[]
  /** Formation B: spiral galaxy, stored as polar params so it can spin. */
  gal: { r: number; ang: number; y: number }[]
  /** Formation C: structured lattice. */
  lat: V3[]
  netEdges: [number, number][]
  latEdges: [number, number][]
  adj: number[][]
  stagger: number[]
  size: number[]
  tone: number[]
}

/* ── Build ──────────────────────────────────────────────────── */

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

function buildField(g: number): Field {
  const n = g * g * g
  const r = rng(11)

  // A — network: mostly on a jittered Fibonacci shell, some nodes inside.
  const net: V3[] = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const rad = Math.sqrt(1 - y * y)
    const th = golden * i
    const k = r() < 0.18 ? 0.25 + r() * 0.5 : 0.78 + r() * 0.3
    net.push([Math.cos(th) * rad * k * 1.15, y * k, Math.sin(th) * rad * k * 1.15])
  }

  // Edges: each node to its 2 nearest neighbours (computed once).
  const key = new Set<string>()
  const netEdges: [number, number][] = []
  const adj: number[][] = Array.from({ length: n }, () => [])
  for (let i = 0; i < n; i++) {
    let b1 = -1
    let b2 = -1
    let d1 = Infinity
    let d2 = Infinity
    for (let j = 0; j < n; j++) {
      if (i === j) continue
      const dx = net[i][0] - net[j][0]
      const dy = net[i][1] - net[j][1]
      const dz = net[i][2] - net[j][2]
      const d = dx * dx + dy * dy + dz * dz
      if (d < d1) {
        d2 = d1
        b2 = b1
        d1 = d
        b1 = j
      } else if (d < d2) {
        d2 = d
        b2 = j
      }
    }
    for (const j of [b1, b2]) {
      const k = i < j ? `${i}_${j}` : `${j}_${i}`
      if (j < 0 || key.has(k)) continue
      key.add(k)
      netEdges.push([i, j])
      adj[i].push(j)
      adj[j].push(i)
    }
  }
  // Join stray components to the main graph (nearest node) so a BFS reaches every node.
  const seen = new Array(n).fill(false)
  const flood = (root: number) => {
    const out = [root]
    seen[root] = true
    for (let h = 0; h < out.length; h++)
      for (const v of adj[out[h]])
        if (!seen[v]) {
          seen[v] = true
          out.push(v)
        }
    return out
  }
  const main = flood(0)
  for (let st = 0; st < n; st++) {
    if (seen[st]) continue
    const comp = flood(st)
    const u = comp[0]
    let best = main[0]
    let bd = Infinity
    for (const m of main) {
      const d = (net[u][0] - net[m][0]) ** 2 + (net[u][1] - net[m][1]) ** 2 + (net[u][2] - net[m][2]) ** 2
      if (d < bd) {
        bd = d
        best = m
      }
    }
    netEdges.push([u, best])
    adj[u].push(best)
    adj[best].push(u)
    main.push(...comp)
  }

  // B — two-arm spiral galaxy.
  const gal = Array.from({ length: n }, (_, i) => {
    const rad = 0.04 + Math.pow(r(), 1.7) * 1.3
    const arm = i % 2
    // Wider, softer arms with a scatter of field stars between them.
    const spread = (r() - 0.5) * (1.15 - rad * 0.45) * (r() < 0.72 ? 0.95 : 2.6)
    return { r: rad, ang: arm * Math.PI + rad * 3.8 + spread, y: (r() - 0.5) * 0.1 * (1.4 - rad) }
  })

  // C — lattice, shuffled so nodes travel across the shape when morphing.
  const lat: V3[] = []
  const latIndex = new Map<string, number>()
  const order = Array.from({ length: n }, (_, i) => i).sort(() => r() - 0.5)
  const step = 1.2 / (g - 1)
  order.forEach((cell, i) => {
    const x = cell % g
    const y = Math.floor(cell / g) % g
    const z = Math.floor(cell / (g * g))
    lat[i] = [-0.6 + x * step, -0.6 + y * step, -0.6 + z * step]
    latIndex.set(`${x},${y},${z}`, i)
  })
  const latEdges: [number, number][] = []
  for (let x = 0; x < g; x++)
    for (let y = 0; y < g; y++)
      for (let z = 0; z < g; z++) {
        // Only the outer shell's edges, so the block reads as a clean structure.
        const onShell = (v: number) => v === 0 || v === g - 1
        const a = latIndex.get(`${x},${y},${z}`)!
        const shellCount = [x, y, z].filter(onShell).length
        if (shellCount < 2) continue
        if (x + 1 < g && [x + 1, y, z].filter(onShell).length >= 2) latEdges.push([a, latIndex.get(`${x + 1},${y},${z}`)!])
        if (y + 1 < g && [x, y + 1, z].filter(onShell).length >= 2) latEdges.push([a, latIndex.get(`${x},${y + 1},${z}`)!])
        if (z + 1 < g && [x, y, z + 1].filter(onShell).length >= 2) latEdges.push([a, latIndex.get(`${x},${y},${z + 1}`)!])
      }

  return {
    n,
    net,
    gal,
    lat,
    netEdges,
    latEdges,
    adj,
    stagger: Array.from({ length: n }, () => r()),
    size: Array.from({ length: n }, () => 0.8 + r() * 1.2),
    tone: Array.from({ length: n }, () => r()),
  }
}

function bfs(adj: number[][], root: number) {
  const dist = new Array(adj.length).fill(-1)
  dist[root] = 0
  const q = [root]
  let max = 0
  for (let h = 0; h < q.length; h++) {
    const u = q[h]
    for (const v of adj[u])
      if (dist[v] < 0) {
        dist[v] = dist[u] + 1
        max = Math.max(max, dist[v])
        q.push(v)
      }
  }
  return { dist, max }
}

/* ── Render ─────────────────────────────────────────────────── */

const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
const smooth = (x: number) => x * x * (3 - 2 * x)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const rot = (v: V3, ry: number, rx: number): V3 => {
  const x = v[0] * Math.cos(ry) + v[2] * Math.sin(ry)
  const z = -v[0] * Math.sin(ry) + v[2] * Math.cos(ry)
  return [x, v[1] * Math.cos(rx) - z * Math.sin(rx), v[1] * Math.sin(rx) + z * Math.cos(rx)]
}

/** Morph weight with a per-node stagger so formations dissolve organically. */
const morph = (p: number, start: number, stagger: number) => smooth(clamp01((p - start - stagger * 0.05) / 0.07))

/**
 * Hero centrepiece. One particle system, three formations driven by the
 * scroll journey:
 *   A. a neural/graph network with live breadth-first-search pulses,
 *   B. a spiral galaxy (a nod to COSMOS),
 *   C. a structured lattice — ideas assembled into something built.
 * Plain 2D canvas projection, no WebGL.
 */
export function NeuralField({ className = '' }: { className?: string }) {
  const reduce = usePrefersReducedMotion()
  const field = useRef<Field | null>(null)
  const pos = useRef<Float32Array>(new Float32Array(0))
  const search = useRef({ root: 0, dist: [] as number[], max: 1, t0: 0 })
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 })

  useWindowPointer((nx, ny) => {
    pointer.current.tx = nx
    pointer.current.ty = ny
  })

  const ref = useCanvasLoop(
    (ctx, t, w, h) => {
      const f = field.current
      if (!f) return
      const pt = pointer.current
      pt.x += (pt.tx - pt.x) * 0.035
      pt.y += (pt.ty - pt.y) * 0.035

      const jp = journeyProgress.get()
      const exit = smooth(clamp01((jp - 0.68) / 0.16))

      const narrow = w < 640
      const cx = w / 2
      // Phones: higher and smaller, behind the wordmark rather than the text.
      const cy = h * (narrow ? 0.3 : 0.45)
      const R = (narrow ? Math.min(w * 0.4, h * 0.2) : Math.min(w * 0.3, h * 0.34)) * (1 + exit * 1.8)
      const cam = 4

      const ry = t * 0.09 + pt.x * 0.45
      const rx = -0.2 + pt.y * 0.25

      // Breadth-first search wave over the network (restarts from a new root).
      const s = search.current
      if (!s.dist.length || (t - s.t0) * 2.4 > s.max + 4) {
        s.root = Math.floor(Math.random() * f.n)
        const res = bfs(f.adj, s.root)
        s.dist = res.dist
        s.max = res.max
        s.t0 = t
      }
      const wave = reduce ? s.max * 0.55 : (t - s.t0) * 2.4

      // Project every node once.
      if (pos.current.length !== f.n * 4) pos.current = new Float32Array(f.n * 4)
      const P = pos.current
      let netW = 0
      let latW = 0
      for (let i = 0; i < f.n; i++) {
        const wAB = morph(jp, 0.33, f.stagger[i])
        const wBC = morph(jp, 0.51, f.stagger[i])
        netW += 1 - wAB
        latW += wBC
        const a = rot(f.net[i], ry, rx)
        const gp = f.gal[i]
        const ang = gp.ang + t * (0.16 / Math.sqrt(gp.r + 0.1))
        const b = rot([Math.cos(ang) * gp.r, gp.y, Math.sin(ang) * gp.r], pt.x * 0.25, -0.95 + pt.y * 0.2)
        const c = rot(f.lat[i], ry * 0.7 + 0.6, rx - 0.35)
        const x = lerp(lerp(a[0], b[0], wAB), c[0], wBC)
        const y = lerp(lerp(a[1], b[1], wAB), c[1], wBC)
        const z = lerp(lerp(a[2], b[2], wAB), c[2], wBC)
        const k = cam / (cam - z)
        P[i * 4] = cx + x * R * k
        P[i * 4 + 1] = cy - y * R * k
        P[i * 4 + 2] = z
        P[i * 4 + 3] = k
      }
      netW /= f.n
      latW /= f.n
      const fade = 1 - exit

      ctx.clearRect(0, 0, w, h)
      ctx.lineWidth = 0.7

      // Network edges + lit BFS frontier.
      if (netW > 0.02) {
        ctx.strokeStyle = `rgba(191,184,193,${0.13 * netW * fade})`
        ctx.beginPath()
        for (const [a, b] of f.netEdges) {
          ctx.moveTo(P[a * 4], P[a * 4 + 1])
          ctx.lineTo(P[b * 4], P[b * 4 + 1])
        }
        ctx.stroke()

        ctx.strokeStyle = `rgba(224,121,79,${0.75 * netW * fade})`
        ctx.lineWidth = 1.1
        ctx.beginPath()
        for (const [a, b] of f.netEdges) {
          const da = s.dist[a]
          const db = s.dist[b]
          const m = Math.max(da, db)
          if (m <= wave && m > wave - 1.6) {
            ctx.moveTo(P[a * 4], P[a * 4 + 1])
            ctx.lineTo(P[b * 4], P[b * 4 + 1])
          }
        }
        ctx.stroke()
        ctx.lineWidth = 0.7
      }

      // Lattice edges.
      if (latW > 0.02) {
        ctx.strokeStyle = `rgba(191,184,193,${0.22 * latW * fade})`
        ctx.beginPath()
        for (const [a, b] of f.latEdges) {
          ctx.moveTo(P[a * 4], P[a * 4 + 1])
          ctx.lineTo(P[b * 4], P[b * 4 + 1])
        }
        ctx.stroke()
      }

      // Galaxy core glow, strongest while the galaxy formation holds.
      const galW = clamp01(1 - netW - latW)
      ctx.globalCompositeOperation = 'lighter'
      if (galW > 0.02) {
        const gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.75)
        gr.addColorStop(0, `rgba(255,225,205,${0.5 * galW * fade})`)
        gr.addColorStop(0.18, `rgba(169,139,255,${0.22 * galW * fade})`)
        gr.addColorStop(1, 'rgba(91,111,214,0)')
        ctx.fillStyle = gr
        ctx.save()
        ctx.translate(cx, cy)
        ctx.scale(1, 0.55)
        ctx.translate(-cx, -cy)
        ctx.fillRect(cx - R, cy - R, R * 2, R * 2)
        ctx.restore()
      }

      // Nodes.
      for (let i = 0; i < f.n; i++) {
        const z = P[i * 4 + 2]
        const k = P[i * 4 + 3]
        const depth = clamp01((z + 1.3) / 2.6)
        const d = s.dist[i]
        const hit = d >= 0 && d <= wave ? Math.exp(-((wave - d) ** 2) * 0.9) * netW : 0
        const wB = morph(jp, 0.33, f.stagger[i]) * (1 - morph(jp, 0.51, f.stagger[i]))
        const gr = f.gal[i].r

        let r = 200
        let g = 194
        let b = 230
        if (wB > 0) {
          // Galaxy palette: warm core → violet/teal arms.
          const core = clamp01(1 - gr / 0.3)
          const tr = f.tone[i] < 0.5 ? [150, 140, 225] : [120, 200, 205]
          r = lerp(r, lerp(tr[0], 255, core), wB)
          g = lerp(g, lerp(tr[1], 236, core), wB)
          b = lerp(b, lerp(tr[2], 222, core), wB)
        }
        r = lerp(r, 240, hit)
        g = lerp(g, 140, hit)
        b = lerp(b, 95, hit)

        const size = f.size[i] * k * (1 + hit * 1.6 + wB * 0.5) * (narrow ? 0.9 : 1.1)
        ctx.globalAlpha = (0.25 + depth * 0.7) * fade
        ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`
        ctx.fillRect(P[i * 4] - size / 2, P[i * 4 + 1] - size / 2, size, size)
        if (hit > 0.35) {
          ctx.globalAlpha = hit * 0.25 * fade
          ctx.beginPath()
          ctx.arc(P[i * 4], P[i * 4 + 1], size * 3, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    },
    {
      still: reduce,
      maxDpr: 2,
      onResize: (w) => {
        const g = w < 640 ? 7 : 9
        if (!field.current || field.current.n !== g * g * g) {
          field.current = buildField(g)
          search.current.dist = []
        }
      },
    },
  )

  return <canvas ref={ref} aria-hidden="true" className={`block size-full ${className}`} />
}
