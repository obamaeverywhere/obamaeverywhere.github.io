import { useEffect, useRef, useState, type RefObject } from 'react'

/**
 * Recovers a WebGL effect whose context the browser takes away (GPU reset,
 * driver hiccup, sleep, too many contexts). Listens on `ref` for a context
 * loss on any canvas inside it and returns a `generation` to use as the
 * effect's `key`, so it remounts with a fresh context. After `maxRetries`
 * losses `failed` turns true, so the caller can show its static fallback.
 *
 * A canvas that is already detached when the loss is handled was torn down on
 * purpose (unmount), and is ignored.
 */
export function useWebGLRecovery(ref: RefObject<HTMLElement | null>, maxRetries = 3) {
  const [generation, setGeneration] = useState(0)
  const [failed, setFailed] = useState(false)
  const losses = useRef(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let timer: number | undefined
    const onLost = (event: Event) => {
      const canvas = event.target as HTMLCanvasElement
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        if (!canvas.isConnected || !el.isConnected) return
        losses.current += 1
        if (losses.current > maxRetries) setFailed(true)
        else setGeneration((g) => g + 1)
      }, 300)
    }
    // Capture phase: the event is dispatched on the canvas and doesn't bubble.
    el.addEventListener('webglcontextlost', onLost, true)
    return () => {
      el.removeEventListener('webglcontextlost', onLost, true)
      window.clearTimeout(timer)
    }
  }, [ref, maxRetries])

  return { generation, failed }
}
