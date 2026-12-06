import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { mulberry32 } from '@/lib/random'
import { runtime } from '@/scene/runtime'
import { rainFragmentShader, rainVertexShader } from '@/scene/shaders/rain'

interface ParticleRainProps {
  drops: number
}

/** GPU-animated vertical streaks that frame the heart's arrival. */
export function ParticleRain({ drops }: ParticleRainProps) {
  const geometry = useMemo(() => {
    const random = mulberry32(4412)
    const vertexCount = drops * 2
    const positions = new Float32Array(vertexCount * 3)
    const seeds = new Float32Array(vertexCount)
    const tails = new Float32Array(vertexCount)
    const speeds = new Float32Array(vertexCount)
    const lengths = new Float32Array(vertexCount)

    for (let i = 0; i < drops; i += 1) {
      const x = (random() * 2 - 1) * 7.4
      const z = (random() * 2 - 1) * 4.2 + 0.4
      const seed = random()
      const speed = 1.4 + random() * 2.4
      const length = 0.22 + random() * 0.72

      for (let tail = 0; tail < 2; tail += 1) {
        const index = i * 2 + tail
        const i3 = index * 3
        positions[i3] = x
        positions[i3 + 1] = 0
        positions[i3 + 2] = z
        seeds[index] = seed
        tails[index] = tail
        speeds[index] = speed
        lengths[index] = length
      }
    }

    const geom = new THREE.BufferGeometry()
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geom.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    geom.setAttribute('aTail', new THREE.BufferAttribute(tails, 1))
    geom.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1))
    geom.setAttribute('aLength', new THREE.BufferAttribute(lengths, 1))
    geom.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 14)
    return geom
  }, [drops])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: rainVertexShader,
        fragmentShader: rainFragmentShader,
        uniforms: {
          uTime: runtime.time,
          uOpacity: runtime.rain,
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  )

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  return (
    <lineSegments
      geometry={geometry}
      material={material}
      frustumCulled={false}
      renderOrder={1}
    />
  )
}
