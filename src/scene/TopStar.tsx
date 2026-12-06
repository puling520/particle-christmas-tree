import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { TREE } from '@/config/experience'
import { runtime } from '@/scene/runtime'
import {
  topStarFragmentShader,
  topStarVertexShader,
} from '@/scene/shaders/topStar'

export function TopStar() {
  const meshRef = useRef<THREE.Mesh>(null)
  const portrait = useThree(
    (state) => state.size.width / Math.max(1, state.size.height) < 1,
  )

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: topStarVertexShader,
        fragmentShader: topStarFragmentShader,
        uniforms: {
          uTime: runtime.time,
          uOpacity: runtime.topStar,
          uWish: runtime.wish,
          uAudioHigh: runtime.audioHigh,
          uAudioEnergy: runtime.audioEnergy,
          uTint: { value: runtime.theme.top },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
      }),
    [],
  )

  useEffect(
    () => () => {
      material.dispose()
    },
    [material],
  )

  useFrame(({ camera }) => {
    const mesh = meshRef.current
    if (!mesh) return
    mesh.quaternion.copy(camera.quaternion)
    const pulse =
      1 +
      Math.sin(runtime.time.value * 1.7) * 0.035 +
      runtime.wish.value * 0.08 +
      runtime.audioHigh.value * 0.12 +
      runtime.audioEnergy.value * 0.08 +
      runtime.audioPeak.value * 0.14
    mesh.scale.setScalar((portrait ? 3.8 : 5.15) * pulse)
  })

  return (
    <mesh
      ref={meshRef}
      position={[0, TREE.topY + 0.18, 0.42]}
      material={material}
      renderOrder={5}
      frustumCulled={false}
    >
      <planeGeometry args={[1, 1]} />
    </mesh>
  )
}
