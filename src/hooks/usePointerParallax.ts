import { useEffect } from 'react'
import { runtime } from '@/scene/runtime'

/**
 * Lightweight pointer parallax shared by the camera rig.
 * The scene reads runtime.pointer each frame; React never re-renders.
 */
export function usePointerParallax(enabled = true) {
  useEffect(() => {
    if (!enabled) return
    let frame = 0

    const onMove = (event: PointerEvent) => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        runtime.pointer.set(
          (event.clientX / window.innerWidth) * 2 - 1,
          -((event.clientY / window.innerHeight) * 2 - 1),
        )
        runtime.pointerActive = true
      })
    }

    const onLeave = () => {
      runtime.pointer.set(0, 0)
      runtime.pointerActive = false
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerleave', onLeave, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerleave', onLeave)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [enabled])
}
