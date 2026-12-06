/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly DEV: boolean
  readonly VITE_PARTICLE_SCALE?: string
  readonly VITE_MAX_DPR?: string
  readonly VITE_SITE_URL?: string
  readonly VITE_BASE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
