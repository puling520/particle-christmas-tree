import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { PALETTE, TREE } from '@/config/experience'
import { mulberry32 } from '@/lib/random'
import { runtime } from '@/scene/runtime'
import { goldFragmentShader, goldVertexShader } from '@/scene/shaders/gold'

interface GoldDustProps {
  count: number
  portrait: boolean
}

/** Warm firefly dust: a few stray sparks around the tree plus two golden blooms. */
export function GoldDust({ count, portrait }: GoldDustProps) {
  const dpr = useThree((state) => state.viewport.dpr)

  const geometry = useMemo(() => {
    const random = mulberry32(90817)
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const phases = new Float32Array(count)
    const speeds = new Float32Array(count)

    const gold = new THREE.Color(PALETTE.gold).multiplyScalar(1.6)
    const deep = new THREE.Color(PALETTE.goldDeep).multiplyScalar(1.45)
    const cream = new THREE.Color('#fff1cc').multiplyScalar(1.4)
    const temp = new THREE.Color()

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3
      const clusterRoll = random()

      if (clusterRoll < 0.46) {
        const angle = random() * Math.PI * 2
        const radius = 0.5 + Math.pow(random(), 0.62) * 4.2
        positions[i3] = Math.cos(angle) * radius
        positions[i3 + 1] = TREE.baseY + random() * (TREE.height + 0.55)
        positions[i3 + 2] = Math.sin(angle) * radius + 0.55
      } else {
        const left = clusterRoll < 0.73
        const centerX = left ? (portrait ? -2.72 : -5.15) : portrait ? 2.62 : 5.05
        const centerY = left ? 1.25 : 1.05
        const spread = 0.42 + Math.pow(random(), 0.72) * 1.15
        const angle = random() * Math.PI * 2
        const radius = spread * Math.sqrt(random())
        positions[i3] = centerX + Math.cos(angle) * radius
        positions[i3 + 1] = centerY + Math.sin(angle) * radius * 1.2
        positions[i3 + 2] = 1.2 + (random() - 0.5) * 1.3
      }

      const colorRoll = random()
      if (colorRoll > 0.78) temp.copy(cream)
      else if (colorRoll > 0.34) temp.copy(gold)
      else temp.copy(deep)

      colors[i3] = temp.r
      colors[i3 + 1] = temp.g
      colors[i3 + 2] = temp.b

      sizes[i] = clusterRoll < 0.46
        ? 0.012 + Math.pow(random(), 2.0) * 0.06
        : 0.02 + Math.pow(random(), 1.8) * 0.12
      phases[i] = random()
      speeds[i] = 0.65 + random() * 2.3
    }

    const geom = new THREE.BufferGeometry()
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geom.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    geom.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    geom.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1))
    geom.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 15)
    return geom
  }, [count, portrait])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: goldVertexShader,
        fragmentShader: goldFragmentShader,
        uniforms: {
          uTime: runtime.time,
          uGold: runtime.gold,
          uWish: runtime.wish,
          uPixelRatio: { value: 1 },
          uMotion: runtime.motionScale,
          uFormDecor: runtime.formDecor,
          uAudioHigh: runtime.audioHigh,
          uAudioEnergy: runtime.audioEnergy,
          uAudioPeak: runtime.audioPeak,
          uTint: { value: runtime.theme.gold },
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
      renderOrder={4}
    />
  )
}
