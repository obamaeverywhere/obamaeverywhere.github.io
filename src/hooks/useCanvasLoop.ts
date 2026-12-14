import { useEffect, useRef } from 'react'
import { isCoarsePointer, TOUCH_MAX_DPR } from '../lib/device'

type Draw = (ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => void

type Options = {
  /** Upper bound for devicePixelRatio, to keep fill-rate in check. */
  maxDpr?: number
  /** Render a single frame and stop (used for prefers-reduced-motion). */
  still?: boolean
  /** Called whenever the canvas is (re)sized, in CSS pixels. */
  onResize?: (w: number, h: number) => void
}

/**
 * Runs a requestAnimationFrame loop on a canvas that:
 * - caps DPR,
 * - pauses when the canvas is off-screen, buried in the project stack, or the tab is hidden,
 * - renders one still frame when `still` is true.
 */
export function useCanvasLoop(draw: Draw, { maxDpr = 1.75, still = false, onResize }: Options = {}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const drawRef = useRef(draw)
  const resizeRef = useRef(onResize)

  useEffect(() => {
    drawRef.current = draw
    resizeRef.current = onResize
  })

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    let visible = false
    let w = 0
    let h = 0
    const start = performance.now()
    // Cards in the project stack get data-covered="true" while buried under
    // later cards; still "on screen" to IntersectionObserver, but not visible.
    const stackItem = canvas.closest<HTMLElement>('[data-stack-item]')

    const frame = (now: number) => {
      if (stackItem?.dataset.covered !== 'true') drawRef.current(ctx, (now - start) / 1000, w, h)
      if (!still && visible && !document.hidden) raf = requestAnimationFrame(frame)
    }

    const kick = () => {
      cancelAnimationFrame(raf)
      if (still) {
        frame(start + 8000)
      } else if (visible && !document.hidden) {
        raf = requestAnimationFrame(frame)
      }
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      // Phones often report DPR 3; drawing at 1.5 looks the same on a moving canvas at a quarter of the cost.
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr, isCoarsePointer() ? TOUCH_MAX_DPR : maxDpr)
      w = rect.width
      h = rect.height
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      resizeRef.current?.(w, h)
      kick()
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        kick()
      },
      { rootMargin: '100px' },
    )
    io.observe(canvas)

    const onVisibility = () => kick()
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [maxDpr, still])

  return ref
}
