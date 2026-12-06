import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { PALETTE, SIDE_TEXT } from '@/config/experience'
import { mulberry32 } from '@/lib/random'
import { sampleTextPoints } from '@/scene/geometry/sampleTextPoints'
import { runtime } from '@/scene/runtime'
import {
  textParticleFragmentShader,
  textParticleVertexShader,
} from '@/scene/shaders/textParticles'

function buildTextGeometry(text: string, targetHeight: number, seed: number) {
  const sampled = sampleTextPoints(text, targetHeight)
  const random = mulberry32(seed)
  const count = sampled.count
  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)
  const colors = new Float32Array(count * 3)

  const ice = new THREE.Color(PALETTE.ice).multiplyScalar(1.08)
  const blue = new THREE.Color(PALETTE.blue).multiplyScalar(0.94)
  const snow = new THREE.Color(PALETTE.snow).multiplyScalar(1.34)
  const gold = new THREE.Color(PALETTE.gold).multiplyScalar(1.08)
  const temp = new THREE.Color()

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3
    const roll = random()
    if (roll > 0.985) temp.copy(gold)
    else if (roll > 0.7) temp.copy(snow)
    else if (roll > 0.35) temp.copy(ice)
    else temp.copy(blue)

    colors[i3] = temp.r
    colors[i3 + 1] = temp.g
    colors[i3 + 2] = temp.b
    sizes[i] = 0.036 + Math.pow(random(), 1.7) * 0.07
    phases[i] = random()
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(sampled.positions, 3))
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 5)
  return geometry
}

interface ParticleSideTextProps {
  enabled: boolean
}

export function ParticleSideText({ enabled }: ParticleSideTextProps) {
  const dpr = useThree((state) => state.viewport.dpr)
  const aspect = useThree(
    (state) => state.size.width / Math.max(1, state.size.height),
  )
  const wideEnough = enabled && aspect >= 1.45

  const leftGeometry = useMemo(
    () => (wideEnough ? buildTextGeometry(SIDE_TEXT.left, SIDE_TEXT.height, 5521) : null),
    [wideEnough],
  )
  const rightGeometry = useMemo(
    () => (wideEnough ? buildTextGeometry(SIDE_TEXT.right, SIDE_TEXT.height, 8123) : null),
    [wideEnough],
  )

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: textParticleVertexShader,
        fragmentShader: textParticleFragmentShader,
        uniforms: {
          uTime: runtime.time,
          uOpacity: runtime.sideText,
          uPixelRatio: { value: 1 },
          uFormDecor: runtime.formDecor,
          uAudioHigh: runtime.audioHigh,
          uTint: { value: runtime.theme.tint },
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
      leftGeometry?.dispose()
      rightGeometry?.dispose()
      material.dispose()
    },
    [leftGeometry, material, rightGeometry],
  )

  if (!wideEnough || !leftGeometry || !rightGeometry) return null

  return (
    <group renderOrder={4}>
      <points
        geometry={leftGeometry}
        material={material}
        position={[...SIDE_TEXT.leftPosition]}
        frustumCulled={false}
        renderOrder={6}
      />
      <points
        geometry={rightGeometry}
        material={material}
        position={[...SIDE_TEXT.rightPosition]}
        frustumCulled={false}
        renderOrder={6}
      />
    </group>
  )
}
