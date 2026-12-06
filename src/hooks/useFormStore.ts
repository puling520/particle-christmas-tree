import { useSyncExternalStore } from 'react'
import { formStore } from '@/store/formStore'

export function useFormStore() {
  return useSyncExternalStore(
    formStore.subscribe,
    formStore.getSnapshot,
    formStore.getSnapshot,
  )
}
