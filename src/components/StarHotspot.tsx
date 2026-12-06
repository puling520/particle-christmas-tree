import { useExperienceSnapshot } from '@/hooks/useExperienceSnapshot'
import { wishStore } from '@/store/wishStore'

/**
 * A DOM hotspot aligned with the rendered top star. Keeping this outside the
 * R3F event graph avoids fighting the drag/pointer-layer gesture handlers.
 */
export function StarHotspot() {
  const { stage } = useExperienceSnapshot()
  if (stage !== 'TREE_REVEAL' && stage !== 'DECORATION' && stage !== 'OUTRO') {
    return null
  }

  return (
    <button
      type="button"
      className="star-hotspot"
      aria-label="点击树顶星星许愿"
      title="点击树顶星星许愿"
      onClick={() => wishStore.openPanel()}
    />
  )
}
