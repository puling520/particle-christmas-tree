/** Three.js r187 is WebGL2-first; make the limitation explicit instead of
 * silently rendering a black canvas. */
export function supportsWebGL2() {
  if (typeof window === 'undefined') return true
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2')
    if (!context) return false
    const loseContext = context.getExtension('WEBGL_lose_context')
    loseContext?.loseContext()
    return true
  } catch {
    return false
  }
}
