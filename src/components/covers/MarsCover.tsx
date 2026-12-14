import { useMemo } from 'react'

/** Deterministic pseudo-noise so the terrain is stable between renders. */
function ring(cx: number, cy: number, base: number, k: number) {
  const pts: string[] = []
  const n = 72
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2
    const r =
      base *
      (1 +
        0.16 * Math.sin(3 * a + k * 0.7) +
        0.08 * Math.sin(5 * a + k * 1.3) +
        0.05 * Math.cos(7 * a - k * 0.4))
    pts.push(`${(cx + Math.cos(a) * r * 1.35).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`)
  }
  return `M${pts.join('L')}Z`
}

/**
 * Topographic contour map of an imagined Martian region with a route that
 * draws itself on hover. Purely illustrative — not real mission data.
 */
export function MarsCover() {
  const contours = useMemo(() => {
    const out: { d: string; o: number }[] = []
    for (let i = 1; i <= 9; i++) out.push({ d: ring(150, 120, i * 15, i), o: 0.12 + i * 0.03 })
    for (let i = 1; i <= 6; i++) out.push({ d: ring(470, 200, i * 13, i + 4), o: 0.1 + i * 0.03 })
    return out
  }, [])

  const route = 'M70 230 C 140 200, 170 150, 230 150 S 330 110, 380 160 S 450 230, 540 90'
  const waypoints = [
    [70, 230],
    [230, 150],
    [380, 160],
    [540, 90],
  ]

  return (
    <svg viewBox="0 0 600 300" className="block size-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="mars-glow" cx="0.3" cy="0.4" r="0.8">
          <stop offset="0" stopColor="rgba(255,140,90,0.22)" />
          <stop offset="1" stopColor="rgba(255,140,90,0)" />
        </radialGradient>
      </defs>
      <rect width="600" height="300" fill="url(#mars-glow)" />
      {contours.map((c, i) => (
        <path key={i} d={c.d} fill="none" stroke={`rgba(255,170,130,${c.o})`} strokeWidth="1" />
      ))}

      {/* Lat/long graticule */}
      <g stroke="rgba(255,255,255,0.05)">
        {[60, 120, 180, 240].map((y) => (
          <line key={y} x1="0" x2="600" y1={y} y2={y} />
        ))}
        {[100, 200, 300, 400, 500].map((x) => (
          <line key={x} y1="0" y2="300" x1={x} x2={x} />
        ))}
      </g>

      {/* Route: faint track always visible, bright stroke draws in on hover */}
      <path d={route} fill="none" stroke="rgba(237,234,230,0.2)" strokeWidth="2" strokeDasharray="2 6" />
      <path
        d={route}
        fill="none"
        stroke="#edeae6"
        strokeWidth="2"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1"
        className="[stroke-dashoffset:1] transition-[stroke-dashoffset] duration-[1600ms] ease-aura group-hover:[stroke-dashoffset:0] group-focus-within:[stroke-dashoffset:0]"
      />
      {waypoints.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="9" fill="none" stroke="rgba(237,234,230,0.35)" />
          <circle cx={x} cy={y} r="3.5" fill={i === waypoints.length - 1 ? '#e0794f' : '#edeae6'} />
        </g>
      ))}
      <g fontFamily="ui-monospace, monospace" fontSize="10" fill="rgba(255,200,170,0.65)">
        <text x="84" y="252">SITE A</text>
        <text x="492" y="84">SITE D</text>
      </g>
    </svg>
  )
}
