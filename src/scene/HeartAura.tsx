import { useMemo } from 'react'
import * as THREE from 'three'
import { HEART } from '@/config/experience'
import { runtime } from '@/scene/runtime'
import {
  heartAuraFragmentShader,
  heartAuraVertexShader,
} from '@/scene/shaders/heartAura'

/**
 * A soft blue soul behind the heart's particles. It gives the heart the
 * luminous, filled-in quality of the reference instead of a hollow outline.
 */
export function HeartAura() {
  const uniforms = useMemo(
    () => ({
      uTime: runtime.time,
      uOpacity: runtime.heart,
      uTree: runtime.tree,
    }),
    [],
  )

  return (
    <mesh position={[0, HEART.centerY - 0.02, -0.35]} renderOrder={1}>
      <planeGeometry args={[7.2, 6.2]} />
      <shaderMaterial
        vertexShader={heartAuraVertexShader}
        fragmentShader={heartAuraFragmentShader}
        uniforms={uniforms}
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  )
}
