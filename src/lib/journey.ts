import { motionValue } from 'motion/react'

/**
 * Scroll progress (0–1) through the pinned hero journey. Written by <Hero>,
 * read by the crystal, the background and the HUD.
 */
export const journeyProgress = motionValue(0)

/** Progress ranges [in-start, in-end, out-start, out-end] for each stage statement. */
export const stageRanges: [number, number, number, number][] = [
  [0.13, 0.19, 0.29, 0.35],
  [0.33, 0.39, 0.47, 0.53],
  [0.51, 0.57, 0.7, 0.78],
]

/** Which stage (0 = intro, 1..n = statements) is in focus at progress p. */
export function stageAt(p: number) {
  let s = 0
  stageRanges.forEach(([a, b], i) => {
    if (p >= (a + b) / 2) s = i + 1
  })
  return s
}
