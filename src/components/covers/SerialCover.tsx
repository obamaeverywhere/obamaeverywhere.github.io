/**
 * Microcontroller → serial link → ROS 2 node graph, drawn as SVG.
 * Packets flow along the wire via a dashed-stroke animation.
 */
export function SerialCover() {
  const bytes = ['0x41', '0x52', '0x44', '0x0A', '0x7E', '0x13']
  return (
    <svg viewBox="0 0 400 260" className="block size-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="wire" x1="0" x2="1">
          <stop offset="0" stopColor="#e0794f" />
          <stop offset="1" stopColor="#bfb8c1" />
        </linearGradient>
        <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.8" fill="rgba(255,255,255,0.08)" />
        </pattern>
      </defs>
      <rect width="400" height="260" fill="url(#dots)" />

      {/* Board */}
      <g transform="translate(34 78)">
        <rect width="104" height="104" rx="10" fill="rgba(224,121,79,0.05)" stroke="rgba(224,121,79,0.45)" />
        <rect x="32" y="32" width="40" height="40" rx="4" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.3)" />
        {Array.from({ length: 8 }).map((_, i) => (
          <g key={i}>
            <rect x={14 + i * 10} y="-6" width="4" height="10" rx="1" fill="rgba(255,255,255,0.35)" />
            <rect x={14 + i * 10} y="100" width="4" height="10" rx="1" fill="rgba(255,255,255,0.35)" />
          </g>
        ))}
        <circle cx="86" cy="18" r="3" fill="#e0794f" className="motion-safe:animate-pulse" />
        <text x="52" y="91" textAnchor="middle" fontSize="9" fill="rgba(163,169,194,0.9)" fontFamily="ui-monospace, monospace">
          MCU
        </text>
      </g>

      {/* Serial wire */}
      <path d="M138 130 C 180 130, 190 70, 238 70" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" />
      <path d="M138 130 C 180 130, 190 190, 238 190" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" />
      <path
        d="M138 130 C 180 130, 190 70, 238 70"
        fill="none"
        stroke="url(#wire)"
        strokeWidth="2.5"
        strokeDasharray="6 14"
        strokeLinecap="round"
        style={{ animation: 'dash-flow 1.4s linear infinite' }}
      />
      <path
        d="M238 190 C 190 190, 180 130, 138 130"
        fill="none"
        stroke="url(#wire)"
        strokeWidth="2.5"
        strokeDasharray="6 14"
        strokeLinecap="round"
        opacity="0.6"
        style={{ animation: 'dash-flow 2s linear infinite' }}
      />

      {/* Nodes */}
      {[
        { x: 238, y: 70, label: '/serial_bridge', dy: -24 },
        { x: 238, y: 190, label: '/controller', dy: 32 },
        { x: 340, y: 130, label: '/topic', dy: 32 },
      ].map((n) => (
        <g key={n.label}>
          <circle cx={n.x} cy={n.y} r="16" fill="#100e13" stroke="rgba(191,184,193,0.6)" strokeWidth="1.5" />
          <circle cx={n.x} cy={n.y} r="5" fill="#bfb8c1" />
          <text
            x={n.x}
            y={n.y + n.dy}
            textAnchor="middle"
            fontSize="10"
            fill="rgba(163,169,194,0.9)"
            fontFamily="ui-monospace, monospace"
          >
            {n.label}
          </text>
        </g>
      ))}
      <path d="M254 70 L 324 126" stroke="rgba(191,184,193,0.35)" strokeWidth="1.5" strokeDasharray="3 5" />
      <path d="M324 134 L 254 190" stroke="rgba(191,184,193,0.35)" strokeWidth="1.5" strokeDasharray="3 5" />

      {/* Byte stream */}
      <g fontFamily="ui-monospace, monospace" fontSize="9" fill="rgba(224,121,79,0.6)">
        {bytes.map((b, i) => (
          <text key={i} x={34 + i * 28} y="34">
            {b}
          </text>
        ))}
      </g>
    </svg>
  )
}
