import gsap from 'gsap'
import * as THREE from 'three'
import { THEMES, type ThemeId, type ThemeTokens } from '@/config/themes'
import { runtime } from '@/scene/runtime'

type Listener = () => void

const STORAGE_KEY = 'particle-christmas:theme'

const findTheme = (id: string | null): ThemeTokens =>
  THEMES.find((theme) => theme.id === id) ?? THEMES[0]

class ThemeStore {
  private listeners = new Set<Listener>()
  private active: ThemeId

  constructor() {
    const stored =
      typeof window === 'undefined' ? null : window.localStorage.getItem(STORAGE_KEY)
    this.active = findTheme(stored).id
    this.apply(findTheme(this.active), true)
  }

  getSnapshot = () => this.active

  subscribe = (listener: Listener) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  select(id: ThemeId) {
    if (id === this.active) return
    this.active = id
    const theme = findTheme(id)
    this.apply(theme, false)

    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, id)
      } catch {
        // Theme still applies for this session.
      }
    }

    this.listeners.forEach((listener) => listener())
  }

  private apply(theme: ThemeTokens, immediate: boolean) {
    const duration = immediate ? 0 : 1.15
    const ease = 'power2.inOut'
    const colors = runtime.theme
    const tintMix =
      theme.id === 'ice' ? 0.3 : theme.id === 'platinum' ? 0.42 : 0.84
    const targets: Array<[THREE.Color, THREE.Color]> = [
      [colors.tint, new THREE.Color(theme.tint)],
      [colors.gold, new THREE.Color(theme.gold)],
      [colors.spiral, new THREE.Color(theme.spiral).multiplyScalar(1.75)],
      [colors.spiralGold, new THREE.Color(theme.spiralGold).multiplyScalar(1.35)],
      [colors.deep, new THREE.Color(theme.deep)],
      [colors.upper, new THREE.Color(theme.upper)],
      [colors.nebula, new THREE.Color(theme.nebula)],
      [colors.glow, new THREE.Color(theme.glow)],
      [colors.violet, new THREE.Color(theme.violet)],
      [colors.top, new THREE.Color(theme.top)],
    ]

    for (const [current, target] of targets) {
      if (immediate) {
        current.copy(target)
        continue
      }
      gsap.killTweensOf(current)
      gsap.to(current, {
        r: target.r,
        g: target.g,
        b: target.b,
        duration,
        ease,
        overwrite: true,
      })
    }

    if (immediate) {
      colors.tintMix.value = tintMix
    } else {
      gsap.killTweensOf(colors.tintMix)
      gsap.to(colors.tintMix, { value: tintMix, duration, ease, overwrite: true })
    }

    if (typeof document === 'undefined') return
    const root = document.documentElement
    root.dataset.theme = theme.id
    root.style.setProperty('--theme-accent', theme.accent)
    root.style.setProperty('--theme-accent-soft', theme.accentSoft)
  }
}

export const themeStore = new ThemeStore()
