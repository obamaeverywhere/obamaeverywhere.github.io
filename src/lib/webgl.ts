const support = new Map<string, boolean>()

/**
 * True when the browser can create the given WebGL context. Probes once per
 * kind and releases the probe context straight away, so the check doesn't
 * use up one of the browser's limited WebGL context slots.
 */
export function supportsWebGL(kind: 'webgl' | 'webgl2' = 'webgl'): boolean {
  const known = support.get(kind)
  if (known !== undefined) return known
  let ok = false
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext(kind) as WebGLRenderingContext | WebGL2RenderingContext | null
    ok = !!gl
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    ok = false
  }
  support.set(kind, ok)
  return ok
}
