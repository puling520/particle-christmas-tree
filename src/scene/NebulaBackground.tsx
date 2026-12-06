import { useMemo } from 'react'
import * as THREE from 'three'
import { runtime } from '@/scene/runtime'
import {
  backgroundFragmentShader,
  backgroundVertexShader,
} from '@/scene/shaders/background'

/** A huge inverted sphere keeps the nebula physically behind every object. */
export function NebulaBackground() {
  const uniforms = useMemo(
    () => ({
      uTime: runtime.time,
      uIntro: runtime.intro,
    }),
    [],
  )

  return (
    <mesh renderOrder={-100} frustumCulled={false}>
      <sphereGeometry args={[52, 32, 20]} />
      <shaderMaterial
        vertexShader={backgroundVertexShader}
        fragmentShader={backgroundFragmentShader}
        uniforms={uniforms}
        side={THREE.BackSide}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  )
}
