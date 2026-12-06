import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useExperienceSnapshot } from '@/hooks/useExperienceSnapshot'
import { useWishStore } from '@/hooks/useWishStore'
import { wishStore } from '@/store/wishStore'

export function WishBanner() {
  const { submitted, name, wish, submittedAt } = useWishStore()
  const { stage } = useExperienceSnapshot()
  const ref = useRef<HTMLDivElement>(null)

  const visible =
    submitted &&
    (stage === 'TREE_REVEAL' || stage === 'DECORATION' || stage === 'OUTRO')

  useEffect(() => {
    if (!visible || !ref.current) return
    const element = ref.current
    gsap.killTweensOf(element)
    gsap.fromTo(
      element,
      { autoAlpha: 0, y: 14 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 1.2,
        delay: 1.15,
        ease: 'power2.out',
      },
    )
  }, [visible, submittedAt])

  if (!visible) return null

  return (
    <div ref={ref} className="wish-banner" role="status" aria-live="polite">
      <span className="wish-banner-star" aria-hidden="true">✦</span>
      <p className="wish-banner-label">{name} 的愿望</p>
      <p className="wish-banner-text">「{wish}」</p>
      <p className="wish-banner-note">已寄往星河</p>
      <button
        type="button"
        className="wish-banner-edit"
        onClick={() => wishStore.openPanel()}
      >
        再写一个愿望 <span aria-hidden="true">✎</span>
      </button>
    </div>
  )
}
