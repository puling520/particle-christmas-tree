import { useSyncExternalStore } from 'react'
import { wishStore } from '@/store/wishStore'

export function useWishStore() {
  return useSyncExternalStore(
    wishStore.subscribe,
    wishStore.getSnapshot,
    wishStore.getSnapshot,
  )
}
