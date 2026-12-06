import { useMemo } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { runtime } from '@/scene/runtime'

/**
 * Projects the pointer and the last click onto the z = 0 world plane.
 * The main particle shader then applies a local, distance-attenuated push
 * entirely on the GPU.
 */
export function PointerInteraction() {
  const { camera } = useThree()
  const raycaster = useMemo(() => new THREE.Raycaster(), [])
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), [])
  const hitPoint = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const reducedFactor = runtime.reducedMotion ? 0.35 : 1
    const target =
      runtime.interactionEnabled && runtime.pointerActive ? reducedFactor : 0
    const damp = 1 - Math.exp(-dt * 7)
    runtime.pointerStrength.value +=
      (target - runtime.pointerStrength.value) * damp

    if (runtime.pointerStrength.value > 0.002) {
      raycaster.setFromCamera(runtime.pointer, camera)
      const hit = raycaster.ray.intersectPlane(plane, hitPoint)
      if (hit) runtime.pointerWorld.value.copy(hitPoint)
    }

    if (runtime.clickStrength.value > 0.001) {
      raycaster.setFromCamera(runtime.clickNdc, camera)
      const hit = raycaster.ray.intersectPlane(plane, hitPoint)
      if (hit) runtime.clickOrigin.value.copy(hitPoint)
    }
  })

  return null
}
