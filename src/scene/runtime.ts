import * as THREE from 'three'

/**
 * A tiny mutable runtime shared by the GSAP timeline, the shaders and the
 * React UI. Keeping these objects stable avoids per-frame allocations and
 * lets GSAP animate `.value` on the exact uniform objects used by WebGL.
 */
export const runtime = {
  time: { value: 0 },
  intro: { value: 0.42 },
  heart: { value: 0 },
  tree: { value: 0 },
  outro: { value: 0 },
  particleOpacity: { value: 0.06 },
  heartGlow: { value: 0 },
  treeGlow: { value: 0 },
  rings: { value: 0 },
  topStar: { value: 0 },
  rain: { value: 0 },
  meteors: { value: 0 },
  gifts: { value: 0 },
  gold: { value: 0 },
  sideText: { value: 0 },
  wish: { value: 0 },
  formMorph: { value: 0 },
  formBlend: { value: 1 },
  formA: { value: 0 },
  formB: { value: 0 },
  formDecor: { value: 1 },
  motionScale: { value: 1 },
  pointerStrength: { value: 0 },
  pointerWorld: { value: new THREE.Vector3() },
  clickStrength: { value: 0 },
  clickOrigin: { value: new THREE.Vector3() },
  clickNdc: new THREE.Vector2(),
  camera: {
    dolly: 1,
    lookY: 0.24,
    offsetX: 0,
    offsetY: 0,
  },
  pointer: new THREE.Vector2(),
  wishStarScreen: {
    x: 0,
    y: 0,
    visible: false,
  },
  pointerActive: false,
  reducedMotion: false,
  interactionEnabled: true,
  interaction: {
    yaw: 0,
    targetYaw: 0,
    pitch: 0,
    targetPitch: 0,
    zoom: 1,
    targetZoom: 1,
    dragging: false,
  },
  viewport: {
    width: 0,
    height: 0,
    aspect: 1,
    dpr: 1,
  },
}

export function resetRuntime() {
  runtime.time.value = 0
  runtime.intro.value = 0.42
  runtime.heart.value = 0
  runtime.tree.value = 0
  runtime.outro.value = 0
  runtime.particleOpacity.value = 0.06
  runtime.heartGlow.value = 0
  runtime.treeGlow.value = 0
  runtime.rings.value = 0
  runtime.topStar.value = 0
  runtime.rain.value = 0
  runtime.meteors.value = 0
  runtime.gifts.value = 0
  runtime.gold.value = 0
  runtime.sideText.value = 0
  runtime.wish.value = 0
  runtime.formMorph.value = 0
  runtime.formBlend.value = 1
  runtime.formA.value = 0
  runtime.formB.value = 0
  runtime.formDecor.value = 1
  runtime.motionScale.value = runtime.reducedMotion ? 0.18 : 1
  runtime.pointerStrength.value = 0
  runtime.pointerWorld.value.set(0, 0, 0)
  runtime.clickStrength.value = 0
  runtime.clickOrigin.value.set(0, 0, 0)
  runtime.clickNdc.set(0, 0)
  runtime.camera.dolly = 1
  runtime.camera.lookY = 0.24
  runtime.camera.offsetX = 0
  runtime.camera.offsetY = 0
  runtime.pointer.set(0, 0)
  runtime.wishStarScreen.x = 0
  runtime.wishStarScreen.y = 0
  runtime.wishStarScreen.visible = false
  runtime.pointerActive = false
  runtime.interaction.yaw = 0
  runtime.interaction.targetYaw = 0
  runtime.interaction.pitch = 0
  runtime.interaction.targetPitch = 0
  runtime.interaction.zoom = 1
  runtime.interaction.targetZoom = 1
  runtime.interaction.dragging = false
}
