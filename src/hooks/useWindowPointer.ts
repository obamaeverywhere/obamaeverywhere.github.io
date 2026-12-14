import { useEffect, useRef } from 'react'

/** Calls `cb` with the mouse position normalised to [-1, 1] on both axes. Ignores touch/pen. */
export function useWindowPointer(cb: (nx: number, ny: number) => void) {
  const cbRef = useRef(cb)
  useEffect(() => {
    cbRef.current = cb
  })
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      cbRef.current((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])
}
