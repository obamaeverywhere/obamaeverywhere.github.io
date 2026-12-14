const support = new Map<string, boolean>()

/**
 * True when the browser can create the given WebGL context. Probes once per
 * kind (cached), on a 1x1 canvas that is dropped straight away, so checks
 * don't pile up against the browser's WebGL context limit. (Not released with
 * WEBGL_lose_context: browsers log that as a "context lost" warning.)
 */
export function supportsWebGL(kind: 'webgl' | 'webgl2' = 'webgl'): boolean {
  const known = support.get(kind)
  if (known !== undefined) return known
  let ok = false
  try {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    ok = !!canvas.getContext(kind)
  } catch {
    ok = false
  }
  support.set(kind, ok)
  return ok
}
