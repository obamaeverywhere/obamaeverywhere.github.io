/**
 * A 3×3 photo puzzle, eight tiles in place. A pinching hand cursor carries the
 * last tile into its slot, which flashes when it lands. SVG + CSS keyframes;
 * under reduced motion the tile simply sits in place.
 */
// Kept inside x 80–320, y 45–215: the part of the 400×260 art every card crop shows.
const BOARD = { x: 84, y: 56, size: 138 }
const TILE = BOARD.size / 3
// The missing slot: middle row, right column.
const SLOT = { x: BOARD.x + TILE * 2, y: BOARD.y + TILE }

function Photo() {
  const { x, y, size } = BOARD
  return (
    <g>
      <rect x={x} y={y} width={size} height={size} fill="url(#pz-sky)" />
      <circle cx={x + size * 0.66} cy={y + size * 0.46} r={size * 0.13} fill="#f3b27a" opacity="0.9" />
      <path
        d={`M${x} ${y + size * 0.72} L${x + size * 0.22} ${y + size * 0.5} L${x + size * 0.4} ${y + size * 0.64} L${x + size * 0.62} ${y + size * 0.42} L${x + size} ${y + size * 0.7} L${x + size} ${y + size} L${x} ${y + size} Z`}
        fill="#2b2230"
      />
      <path
        d={`M${x} ${y + size * 0.84} L${x + size * 0.3} ${y + size * 0.74} L${x + size * 0.56} ${y + size * 0.82} L${x + size * 0.82} ${y + size * 0.72} L${x + size} ${y + size * 0.8} L${x + size} ${y + size} L${x} ${y + size} Z`}
        fill="#17131b"
      />
    </g>
  )
}

export function PuzzleCover() {
  const { x, y, size } = BOARD
  const lines = [1, 2].map((i) => i * TILE)
  return (
    <svg viewBox="0 0 400 260" className="block size-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="pz-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3045" />
          <stop offset="0.55" stopColor="#b8644a" />
          <stop offset="1" stopColor="#e0794f" />
        </linearGradient>
        <clipPath id="pz-board">
          <path
            d={`M${x} ${y}h${size}v${size}h${-size}Z M${SLOT.x} ${SLOT.y}v${TILE}h${TILE}v${-TILE}Z`}
            clipRule="evenodd"
          />
        </clipPath>
        <clipPath id="pz-tile">
          <rect x={SLOT.x} y={SLOT.y} width={TILE} height={TILE} />
        </clipPath>
        <pattern id="pz-dots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.8" fill="rgba(255,255,255,0.08)" />
        </pattern>
      </defs>
      <rect width="400" height="260" fill="url(#pz-dots)" />

      {/* Board: eight placed tiles and the empty slot */}
      <g clipPath="url(#pz-board)" opacity="0.92">
        <Photo />
      </g>
      <rect x={SLOT.x + 0.5} y={SLOT.y + 0.5} width={TILE - 1} height={TILE - 1} fill="rgba(8,7,10,0.6)" stroke="rgba(255,255,255,0.28)" strokeDasharray="4 4" />
      <g stroke="rgba(8,7,10,0.85)" strokeWidth="2">
        {lines.map((d) => (
          <g key={d}>
            <line x1={x + d} y1={y} x2={x + d} y2={y + size} />
            <line x1={x} y1={y + d} x2={x + size} y2={y + d} />
          </g>
        ))}
      </g>
      <rect x={x} y={y} width={size} height={size} fill="none" stroke="rgba(255,255,255,0.18)" />
      <rect
        x={SLOT.x}
        y={SLOT.y}
        width={TILE}
        height={TILE}
        fill="none"
        stroke="#7fd99a"
        strokeWidth="2.5"
        className="puzzle-flash"
      />

      {/* The carried tile and the pinching cursor */}
      <g className="puzzle-drag">
        <g clipPath="url(#pz-tile)" style={{ filter: 'drop-shadow(0 10px 14px rgba(0,0,0,0.55))' }}>
          <Photo />
        </g>
        <rect x={SLOT.x} y={SLOT.y} width={TILE} height={TILE} fill="none" stroke="rgba(255,255,255,0.55)" />
        <g transform={`translate(${SLOT.x + TILE * 0.62} ${SLOT.y + TILE * 0.36})`}>
          <circle r="11" fill="none" stroke="rgba(110,220,235,0.85)" strokeWidth="1.5" />
          <circle cx="-4" cy="-2" r="3" fill="#6edceb" />
          <circle cx="4" cy="2" r="3" fill="#6edceb" />
        </g>
      </g>

      {/* Readout */}
      <g fontFamily="ui-monospace, monospace" fontSize="9" letterSpacing="1.5">
        <text x="236" y="66" fill="rgba(163,169,194,0.9)">PINCH · DRAG</text>
        <text x="236" y="168" fill="rgba(163,169,194,0.7)">COMPLETION</text>
        <text x="236" y="186" fill="#e0794f" className="puzzle-count-a">8 / 9</text>
        <text x="236" y="186" fill="#7fd99a" className="puzzle-count-b">9 / 9</text>
        <rect x="236" y="194" width="80" height="3" rx="1.5" fill="rgba(255,255,255,0.1)" />
        <rect x="236" y="194" width="80" height="3" rx="1.5" fill="#e0794f" className="puzzle-bar" />
      </g>
    </svg>
  )
}
