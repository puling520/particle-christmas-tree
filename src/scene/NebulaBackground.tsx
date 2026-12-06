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
      uAudioLow: runtime.audioLow,
      uDeep: { value: runtime.theme.deep },
      uUpper: { value: runtime.theme.upper },
      uNebula: { value: runtime.theme.nebula },
      uGlow: { value: runtime.theme.glow },
      uViolet: { value: runtime.theme.violet },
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
