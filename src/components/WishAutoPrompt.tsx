import { useEffect, useRef } from 'react'
import { useExperienceSnapshot } from '@/hooks/useExperienceSnapshot'
import { useWishStore } from '@/hooks/useWishStore'
import { wishStore } from '@/store/wishStore'

/**
 * The first time the tree is fully decorated, invite the visitor to write a
 * wish. Opening the panel pauses the master timeline; submitting or skipping
 * resumes it exactly where it stopped.
 */
export function WishAutoPrompt() {
  const { stage } = useExperienceSnapshot()
  const { submitted, panelOpen } = useWishStore()
  const prompted = useRef(false)

  useEffect(() => {
    if (panelOpen) {
      prompted.current = true
      return
    }
    if (stage !== 'DECORATION' || submitted || prompted.current) return

    const timer = window.setTimeout(() => {
      prompted.current = true
      wishStore.openPanel()
    }, 700)

    return () => window.clearTimeout(timer)
  }, [panelOpen, stage, submitted])

  return null
}
