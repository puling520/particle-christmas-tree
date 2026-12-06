import { useSyncExternalStore } from 'react'
import { personalizationStore } from '@/store/personalizationStore'

export function usePersonalization() {
  return useSyncExternalStore(
    personalizationStore.subscribe,
    personalizationStore.getSnapshot,
    personalizationStore.getSnapshot,
  )
}
