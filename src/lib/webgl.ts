/** True when the browser can create the given WebGL context. */
export function supportsWebGL(kind: 'webgl' | 'webgl2' = 'webgl'): boolean {
  try {
    const canvas = document.createElement('canvas')
    return !!canvas.getContext(kind)
  } catch {
    return false
  }
}
