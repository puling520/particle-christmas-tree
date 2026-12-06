import { useSyncExternalStore } from 'react'
import { themeStore } from '@/store/themeStore'

export function useThemeStore() {
  return useSyncExternalStore(
    themeStore.subscribe,
    themeStore.getSnapshot,
    themeStore.getSnapshot,
  )
}
