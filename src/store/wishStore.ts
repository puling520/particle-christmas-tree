export interface WishSnapshot {
  name: string
  wish: string
  submitted: boolean
  panelOpen: boolean
  readOpen: boolean
  originX: number
  originY: number
  flightId: number
  submittedAt: number
}

type Listener = () => void

const STORAGE_KEY = 'particle-christmas:wish'

function loadStoredWish() {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { name?: unknown; wish?: unknown }
    if (typeof parsed.name !== 'string' || typeof parsed.wish !== 'string') return null
    return { name: parsed.name, wish: parsed.wish }
  } catch {
    return null
  }
}

const stored = loadStoredWish()

class WishStore {
  private listeners = new Set<Listener>()
  private snapshot: WishSnapshot = {
    name: stored?.name ?? '',
    wish: stored?.wish ?? '',
    submitted: Boolean(stored?.wish),
    panelOpen: false,
    readOpen: false,
    originX: 0,
    originY: 0,
    flightId: 0,
    submittedAt: 0,
  }

  getSnapshot = () => this.snapshot

  subscribe = (listener: Listener) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  openPanel() {
    if (this.snapshot.panelOpen) return
    this.patch({ panelOpen: true, readOpen: false })
  }

  closePanel() {
    if (!this.snapshot.panelOpen) return
    this.patch({ panelOpen: false })
  }

  openRead() {
    if (!this.snapshot.submitted) return
    this.patch({ readOpen: true, panelOpen: false })
  }

  closeRead() {
    if (!this.snapshot.readOpen) return
    this.patch({ readOpen: false })
  }

  submit(name: string, wish: string, originX = 0, originY = 0) {
    const cleanName = name.trim().slice(0, 18)
    const cleanWish = wish.trim().slice(0, 72)
    if (!cleanName || !cleanWish) return

    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ name: cleanName, wish: cleanWish }),
      )
    } catch {
      // Private browsing can deny storage; the in-memory experience still works.
    }

    this.patch({
      name: cleanName,
      wish: cleanWish,
      submitted: true,
      panelOpen: false,
      readOpen: false,
      originX,
      originY,
      flightId: this.snapshot.flightId + 1,
      submittedAt: Date.now(),
    })
  }

  private patch(patch: Partial<WishSnapshot>) {
    this.snapshot = { ...this.snapshot, ...patch }
    this.listeners.forEach((listener) => listener())
  }
}

export const wishStore = new WishStore()
