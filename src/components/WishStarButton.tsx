import { useEffect, useRef } from 'react'
import { experienceController } from '@/animation/ExperienceController'
import { runtime } from '@/scene/runtime'
import { wishStore } from '@/store/wishStore'

/**
 * A DOM-sized click target follows the 3D wish star. This is more reliable than
 * R3F raycasting while the scene also owns drag / pointer capture gestures.
 */
export function WishStarButton() {
  const ref = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let frame = 0
    const update = () => {
      const button = ref.current
      if (button) {
        const { x, y, visible } = runtime.wishStarScreen
        button.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
        button.style.opacity = visible ? '1' : '0'
        button.style.pointerEvents = visible ? 'auto' : 'none'
        button.tabIndex = visible ? 0 : -1
        button.setAttribute('aria-hidden', visible ? 'false' : 'true')
      }
      frame = window.requestAnimationFrame(update)
    }
    frame = window.requestAnimationFrame(update)
    return () => window.cancelAnimationFrame(frame)
  }, [])

  return (
    <button
      ref={ref}
      type="button"
      className="wish-star-hotspot"
      aria-label="阅读愿望"
      title="点击阅读愿望"
      onClick={() => {
        wishStore.openRead()
        experienceController.triggerWishGlow()
      }}
    />
  )
}
