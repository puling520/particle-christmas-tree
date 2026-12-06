import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { createParticleField } from '@/scene/geometry/createParticleField'
import { runtime } from '@/scene/runtime'
import {
  mainParticleFragmentShader,
  mainParticleVertexShader,
} from '@/scene/shaders/particles'

interface MainParticlesProps {
  count: number
}

/**
 * The heart, the tree and the final cloud all live in one draw call.
 * Target positions are baked into attributes; the vertex shader interpolates
 * between them continuously with per-particle delays.
 */
export function MainParticles({ count }: MainParticlesProps) {
  const dpr = useThree((state) => state.viewport.dpr)

  const geometry = useMemo(() => {
    const field = createParticleField(count)
    const geom = new THREE.BufferGeometry()
    geom.setAttribute('position', new THREE.BufferAttribute(field.start, 3))
    geom.setAttribute('aHeart', new THREE.BufferAttribute(field.heart, 3))
    geom.setAttribute('aTree', new THREE.BufferAttribute(field.tree, 3))
    geom.setAttribute('aStar', new THREE.BufferAttribute(field.star, 3))
    geom.setAttribute('aSnowflake', new THREE.BufferAttribute(field.snowflake, 3))
    geom.setAttribute('aGalaxy', new THREE.BufferAttribute(field.galaxy, 3))
    geom.setAttribute('aText', new THREE.BufferAttribute(field.text, 3))
    geom.setAttribute('aScatter', new THREE.BufferAttribute(field.scatter, 3))
    geom.setAttribute('aColor', new THREE.BufferAttribute(field.color, 3))
    geom.setAttribute('aSize', new THREE.BufferAttribute(field.size, 1))
    geom.setAttribute('aPhase', new THREE.BufferAttribute(field.phase, 1))
    geom.setAttribute('aSpeed', new THREE.BufferAttribute(field.speed, 1))
    geom.setAttribute('aEdge', new THREE.BufferAttribute(field.edge, 1))
    geom.setAttribute('aDelay', new THREE.BufferAttribute(field.delay, 1))
    geom.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 24)
    return geom
  }, [count])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: mainParticleVertexShader,
        fragmentShader: mainParticleFragmentShader,
        uniforms: {
          uTime: runtime.time,
          uHeart: runtime.heart,
          uTree: runtime.tree,
          uOutro: runtime.outro,
          uHeartGlow: runtime.heartGlow,
          uTreeGlow: runtime.treeGlow,
          uOpacity: runtime.particleOpacity,
          uWish: runtime.wish,
          uPixelRatio: { value: 1 },
          uIntensity: { value: count <= 34_000 ? 0.8 : 1 },
          uMotion: runtime.motionScale,
          uAudioLow: runtime.audioLow,
          uAudioMid: runtime.audioMid,
          uAudioHigh: runtime.audioHigh,
          uAudioEnergy: runtime.audioEnergy,
          uAudioPeak: runtime.audioPeak,
          uTint: { value: runtime.theme.tint },
          uTintMix: runtime.theme.tintMix,
          uPointer: runtime.pointerWorld,
          uPointerStrength: runtime.pointerStrength,
          uClickOrigin: runtime.clickOrigin,
          uClickStrength: runtime.clickStrength,
          uFormMorph: runtime.formMorph,
          uFormBlend: runtime.formBlend,
          uFormA: runtime.formA,
          uFormB: runtime.formB,
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: true,
      }),
    [count],
  )

  useEffect(() => {
    material.uniforms.uPixelRatio.value = Math.min(dpr, 2)
  }, [dpr, material])

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  return (
    <points
      geometry={geometry}
      material={material}
      frustumCulled={false}
      renderOrder={2}
    />
  )
}
