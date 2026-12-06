export const THEME_IDS = [
  'ice',
  'aurora',
  'rose',
  'midnight',
  'platinum',
] as const

export type ThemeId = (typeof THEME_IDS)[number]

export interface ThemeTokens {
  id: ThemeId
  label: string
  caption: string
  /** Multiplied into the baked particle colours. */
  tint: string
  /** Tint for gold dust. */
  gold: string
  spiral: string
  spiralGold: string
  deep: string
  upper: string
  nebula: string
  glow: string
  violet: string
  top: string
  accent: string
  accentSoft: string
  swatch: string
}

export const THEMES: ThemeTokens[] = [
  {
    id: 'ice',
    label: '冰蓝',
    caption: 'ICE',
    tint: '#dceaff',
    gold: '#fff3df',
    spiral: '#b7ddff',
    spiralGold: '#ffd27a',
    deep: '#010206',
    upper: '#02040b',
    nebula: '#050e24',
    glow: '#050b1c',
    violet: '#090311',
    top: '#eaf4ff',
    accent: '#d8ecff',
    accentSoft: 'rgba(216, 236, 255, 0.2)',
    swatch: 'linear-gradient(135deg, #eff8ff, #5f9fe8)',
  },
  {
    id: 'aurora',
    label: '极光',
    caption: 'AURORA',
    tint: '#b8ffe4',
    gold: '#d8ffc1',
    spiral: '#9dffe2',
    spiralGold: '#c7ff9a',
    deep: '#010604',
    upper: '#02120e',
    nebula: '#021f18',
    glow: '#021a16',
    violet: '#031712',
    top: '#d8fff0',
    accent: '#a6ffdc',
    accentSoft: 'rgba(166, 255, 220, 0.2)',
    swatch: 'linear-gradient(135deg, #d9fff0, #2fd9a4 55%, #8d6bff)',
  },
  {
    id: 'rose',
    label: '玫瑰',
    caption: 'ROSE',
    tint: '#ffc9dc',
    gold: '#ffe0c2',
    spiral: '#ffc9dd',
    spiralGold: '#ffd9a5',
    deep: '#0d0308',
    upper: '#210814',
    nebula: '#3a0a1c',
    glow: '#2a0714',
    violet: '#2a0820',
    top: '#fff0f6',
    accent: '#ffc2da',
    accentSoft: 'rgba(255, 194, 218, 0.2)',
    swatch: 'linear-gradient(135deg, #ffe9f1, #f283ab 60%, #c25b86)',
  },
  {
    id: 'midnight',
    label: '午夜',
    caption: 'MIDNIGHT',
    tint: '#bdb6ff',
    gold: '#d9c8ff',
    spiral: '#c8c2ff',
    spiralGold: '#e0c9ff',
    deep: '#01020d',
    upper: '#070a22',
    nebula: '#120e4d',
    glow: '#0d0a3a',
    violet: '#140636',
    top: '#f0edff',
    accent: '#c2b8ff',
    accentSoft: 'rgba(194, 184, 255, 0.2)',
    swatch: 'linear-gradient(135deg, #e3ddff, #6f5bff 55%, #241b66)',
  },
  {
    id: 'platinum',
    label: '白金',
    caption: 'PLATINUM',
    tint: '#f6f7f9',
    gold: '#f4ead6',
    spiral: '#eef2f6',
    spiralGold: '#efe6d2',
    deep: '#050607',
    upper: '#0d0f12',
    nebula: '#1a2028',
    glow: '#121820',
    violet: '#121016',
    top: '#ffffff',
    accent: '#f1f3f5',
    accentSoft: 'rgba(241, 243, 245, 0.18)',
    swatch: 'linear-gradient(135deg, #ffffff, #c9ced6 55%, #7d848e)',
  },
]
