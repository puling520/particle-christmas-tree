import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { PALETTE } from '@/config/experience'
import { mulberry32 } from '@/lib/random'
import { runtime } from '@/scene/runtime'
import {
  starfieldFragmentShader,
  starfieldVertexShader,
} from '@/scene/shaders/starfield'

interface StarfieldProps {
  count: number
}

export function Starfield({ count }: StarfieldProps) {
  const dpr = useThree((state) => state.viewport.dpr)

  const geometry = useMemo(() => {
    const random = mulberry32(7219)
    const positions = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const phases = new Float32Array(count)
    const speeds = new Float32Array(count)
    const colors = new Float32Array(count * 3)

    const white = new THREE.Color(PALETTE.snow)
    const blue = new THREE.Color(PALETTE.blue)
    const ice = new THREE.Color(PALETTE.ice)
    const gold = new THREE.Color(PALETTE.gold)
    const temp = new THREE.Color()

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3
      const depth = random()
      positions[i3] = (random() * 2 - 1) * (25 + depth * 18)
      positions[i3 + 1] = (random() * 2 - 1) * (13 + depth * 8)
      positions[i3 + 2] = -8 - depth * 44

      const roll = random()
      if (roll > 0.988) {
        temp.copy(gold).multiplyScalar(1.0 + random() * 0.35)
      } else if (roll > 0.84) {
        temp.copy(blue).lerp(white, random() * 0.45)
      } else if (roll > 0.52) {
        temp.copy(ice).lerp(white, random() * 0.55)
      } else {
        temp.copy(white).multiplyScalar(0.62 + random() * 0.38)
      }

      colors[i3] = temp.r
      colors[i3 + 1] = temp.g
      colors[i3 + 2] = temp.b
      sizes[i] = 0.4 + Math.pow(random(), 2.5) * 2.3
      phases[i] = random()
      speeds[i] = 0.35 + random() * 1.8
    }

    const geom = new THREE.BufferGeometry()
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    geom.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    geom.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1))
    geom.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    geom.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -20), 80)
    return geom
  }, [count])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: starfieldVertexShader,
        fragmentShader: starfieldFragmentShader,
        uniforms: {
          uTime: runtime.time,
          uOpacity: runtime.intro,
          uPixelRatio: { value: 1 },
          uMotion: runtime.motionScale,
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
      }),
    [],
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
      renderOrder={-20}
    />
  )
}
