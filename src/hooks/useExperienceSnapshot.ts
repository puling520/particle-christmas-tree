import { useSyncExternalStore } from 'react'
import { experienceController } from '@/animation/ExperienceController'

export function useExperienceSnapshot() {
  return useSyncExternalStore(
    experienceController.subscribe,
    experienceController.getSnapshot,
    experienceController.getSnapshot,
  )
}
