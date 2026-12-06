export interface PersonalizationSnapshot {
  blessing: string
  signature: string
  photo: string | null
}

type Listener = () => void

const STORAGE_KEY = 'particle-christmas:personalization'

export const DEFAULT_BLESSING = '愿你的每一个愿望，都被星光温柔听见'
export const DEFAULT_SIGNATURE = ''

function loadStored(): PersonalizationSnapshot {
  if (typeof window === 'undefined') {
    return { blessing: DEFAULT_BLESSING, signature: DEFAULT_SIGNATURE, photo: null }
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return { blessing: DEFAULT_BLESSING, signature: DEFAULT_SIGNATURE, photo: null }
    }
    const parsed = JSON.parse(raw) as {
      blessing?: unknown
      signature?: unknown
      photo?: unknown
    }
    return {
      blessing:
        typeof parsed.blessing === 'string' && parsed.blessing.trim()
          ? parsed.blessing.slice(0, 48)
          : DEFAULT_BLESSING,
      signature:
        typeof parsed.signature === 'string' ? parsed.signature.slice(0, 20) : '',
      photo:
        typeof parsed.photo === 'string' && parsed.photo.startsWith('data:image/')
          ? parsed.photo
          : null,
    }
  } catch {
    return { blessing: DEFAULT_BLESSING, signature: DEFAULT_SIGNATURE, photo: null }
  }
}

class PersonalizationStore {
  private listeners = new Set<Listener>()
  private snapshot: PersonalizationSnapshot = loadStored()

  getSnapshot = () => this.snapshot

  subscribe = (listener: Listener) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  setBlessing(value: string) {
    const blessing = value.slice(0, 48)
    if (blessing === this.snapshot.blessing) return
    this.patch({ blessing })
  }

  setSignature(value: string) {
    const signature = value.slice(0, 20)
    if (signature === this.snapshot.signature) return
    this.patch({ signature })
  }

  setPhoto(photo: string | null) {
    if (photo === this.snapshot.photo) return
    this.patch({ photo })
  }

  resetText() {
    this.patch({ blessing: DEFAULT_BLESSING, signature: '' })
  }

  private patch(patch: Partial<PersonalizationSnapshot>) {
    this.snapshot = { ...this.snapshot, ...patch }
    this.listeners.forEach((listener) => listener())

    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.snapshot))
    } catch {
      // The photo may exceed a small storage quota. Keep the in-memory state;
      // the user can still enjoy it for this session.
    }
  }
}

export const personalizationStore = new PersonalizationStore()
