/**
 * Central art direction + timing constants.
 * Everything that influences the look of the experience lives here so the
 * scene components stay declarative and easy to tune.
 */

export const STAGES = [
  'INTRO',
  'HEART_FORMATION',
  'HEART_HOLD',
  'TREE_TRANSFORMATION',
  'TREE_REVEAL',
  'DECORATION',
  'OUTRO',
] as const

export type Stage = (typeof STAGES)[number]

/**
 * Timeline offsets in seconds. The animation state machine and every visual
 * transition are driven from these cues.
 */
export const CUES = {
  heartFormation: 2.6,
  heartHold: 6.0,
  treeTransformation: 8.8,
  treeReveal: 12.6,
  decoration: 15.4,
  outro: 20.4,
  end: 25.6,
} as const

export const TIMELINE_DURATION = CUES.end

export const PALETTE = {
  night: '#02050d',
  nightBlue: '#071426',
  ice: '#d4ebff',
  snow: '#ffffff',
  blue: '#5d9cff',
  cyan: '#62d9ff',
  violet: '#777dff',
  gold: '#ffd38a',
  goldDeep: '#ffab45',
} as const

export const TREE = {
  baseY: -2.75,
  height: 6.2,
  baseRadius: 2.55,
  topY: 3.45,
  spiralTurns: 3.35,
  branches: 5,
} as const

export const HEART = {
  scale: 2.34,
  centerY: 0.2,
  outlineRatio: 0.18,
} as const

export const CAMERA = {
  fov: 44,
  desktopDistance: 13.4,
  portraitDistance: 16.6,
  lookY: 0.24,
} as const

export const RING_LAYOUT = [
  { y: -1.7, radius: 2.45, tiltX: 0.36, tiltZ: -0.06, gold: false },
  { y: -0.3, radius: 1.92, tiltX: 0.27, tiltZ: 0.05, gold: false },
  { y: 1.05, radius: 1.32, tiltX: 0.34, tiltZ: -0.03, gold: false },
  { y: 2.05, radius: 0.72, tiltX: 0.25, tiltZ: 0.08, gold: false },
  { y: -2.63, radius: 3.05, tiltX: 0.02, tiltZ: 0.0, gold: true },
] as const

export const GIFT_LAYOUT = [
  { x: -3.15, y: -2.34, z: 1.0, scale: 0.78, rotation: 0.18, color: '#8fbfff', ribbon: '#ffe7a8' },
  { x: -1.95, y: -2.55, z: 1.45, scale: 0.65, rotation: -0.16, color: '#ffd28a', ribbon: '#fff4d2' },
  { x: -0.66, y: -2.7, z: 1.65, scale: 0.72, rotation: 0.08, color: '#ffb3b3', ribbon: '#ffe6b0' },
  { x: 0.82, y: -2.68, z: 1.6, scale: 0.68, rotation: -0.11, color: '#b7a2ff', ribbon: '#ffdf9d' },
  { x: 2.0, y: -2.48, z: 1.2, scale: 0.76, rotation: 0.2, color: '#9bffe1', ribbon: '#ffe9b8' },
  { x: 3.1, y: -2.28, z: 0.55, scale: 0.66, rotation: -0.22, color: '#d9e9ff', ribbon: '#ffdda0' },
] as const

export const SIDE_TEXT = {
  left: 'WQ 圣诞快乐',
  right: '天天开心',
  leftPosition: [-5.55, 1.0, 1.45] as const,
  rightPosition: [5.35, 1.0, 1.45] as const,
  width: 4.3,
  height: 0.82,
} as const

export const DEVICE = {
  desktopParticles: 88_000,
  tabletParticles: 52_000,
  mobileParticles: 30_000,
  desktopStars: 2700,
  mobileStars: 1500,
  desktopRain: 700,
  mobileRain: 330,
  desktopGold: 1150,
  mobileGold: 520,
  maxDpr: 1.9,
} as const

export interface DeviceProfile {
  isMobile: boolean
  isLowPower: boolean
  particleCount: number
  starCount: number
  rainCount: number
  goldCount: number
  maxDpr: number
}

function readNumberEnv(raw: string | undefined, fallback: number) {
  if (!raw) return fallback
  const value = Number(raw)
  return Number.isFinite(value) ? value : fallback
}

export function getDeviceProfile(): DeviceProfile {
  const particleScale = Math.min(
    1.5,
    Math.max(0.4, readNumberEnv(import.meta.env.VITE_PARTICLE_SCALE, 1)),
  )
  const dprRaw = readNumberEnv(import.meta.env.VITE_MAX_DPR, 0)
  const dprOverride = dprRaw > 0 ? Math.min(2, Math.max(1, dprRaw)) : 0

  if (typeof window === 'undefined') {
    return {
      isMobile: false,
      isLowPower: false,
      particleCount: Math.round(DEVICE.desktopParticles * particleScale),
      starCount: DEVICE.desktopStars,
      rainCount: DEVICE.desktopRain,
      goldCount: DEVICE.desktopGold,
      maxDpr: dprOverride || DEVICE.maxDpr,
    }
  }

  const isMobile =
    window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(max-width: 760px)').matches
  const cores = navigator.hardwareConcurrency ?? 8
  const memory =
    (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
  const isLowPower = isMobile || cores <= 4 || memory <= 4

  return {
    isMobile,
    isLowPower,
    particleCount: Math.round(
      (isMobile
        ? DEVICE.mobileParticles
        : isLowPower
          ? DEVICE.tabletParticles
          : DEVICE.desktopParticles) * particleScale,
    ),
    starCount: isMobile ? DEVICE.mobileStars : DEVICE.desktopStars,
    rainCount: isMobile ? DEVICE.mobileRain : DEVICE.desktopRain,
    goldCount: isMobile ? DEVICE.mobileGold : DEVICE.desktopGold,
    maxDpr: isMobile ? dprOverride || 1.65 : dprOverride || DEVICE.maxDpr,
  }
}
