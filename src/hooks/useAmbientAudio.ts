import { useSyncExternalStore } from 'react'
import { ambientAudio } from '@/audio/AmbientAudio'

export function useAmbientAudio() {
  return useSyncExternalStore(
    ambientAudio.subscribe,
    ambientAudio.getSnapshot,
    ambientAudio.getSnapshot,
  )
}
