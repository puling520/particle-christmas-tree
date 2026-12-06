import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CAMERA } from '@/config/experience'
import { runtime } from '@/scene/runtime'

/** Smooth cinematic framing, drag-orbit, limited zoom and pointer parallax. */
export function CameraRig() {
  const { camera, size } = useThree()
  const smooth = useRef({ x: 0, y: 0 })

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const aspect = size.width / Math.max(1, size.height)
    const portrait = aspect < 1
    const damp = 1 - Math.exp(-dt * 2.2)
    const orbitDamp = 1 - Math.exp(-dt * 4.2)
    const interaction = runtime.interaction

    const parallaxEnabled =
      runtime.interactionEnabled &&
      !runtime.reducedMotion &&
      !interaction.dragging

    const pointerTargetX = parallaxEnabled ? runtime.pointer.x : 0
    const pointerTargetY = parallaxEnabled ? runtime.pointer.y : 0
    smooth.current.x += (pointerTargetX - smooth.current.x) * damp
    smooth.current.y += (pointerTargetY - smooth.current.y) * damp

    interaction.yaw += (interaction.targetYaw - interaction.yaw) * orbitDamp
    interaction.pitch += (interaction.targetPitch - interaction.pitch) * orbitDamp
    interaction.zoom += (interaction.targetZoom - interaction.zoom) * orbitDamp

    const dollyStrength = runtime.camera.dolly < 1 && portrait ? 0.18 : 1
    const dolly = 1 - (1 - runtime.camera.dolly) * dollyStrength
    const baseDistance = portrait ? CAMERA.portraitDistance : CAMERA.desktopDistance
    const distance = baseDistance * dolly * interaction.zoom
    const time = runtime.time.value
    const motion = runtime.reducedMotion ? 0 : 1

    const offsetX = smooth.current.x * (portrait ? 0.14 : 0.34)
    const offsetY = smooth.current.y * (portrait ? 0.08 : 0.18)
    const driftX = Math.sin(time * 0.11) * 0.045 * motion
    const driftY = Math.sin(time * 0.14 + 1.3) * 0.035 * motion
    const cosPitch = Math.cos(interaction.pitch)

    camera.position.x =
      Math.sin(interaction.yaw) * distance +
      offsetX +
      driftX +
      runtime.camera.offsetX
    camera.position.y =
      0.22 +
      Math.sin(interaction.pitch) * distance +
      offsetY +
      driftY +
      runtime.camera.offsetY
    camera.position.z = Math.cos(interaction.yaw) * cosPitch * distance
    camera.lookAt(0, runtime.camera.lookY + offsetY * 0.11, 0)
    camera.rotation.z =
      (Math.sin(time * 0.08) * 0.0025 - smooth.current.x * 0.006) * motion
  })

  return null
}
