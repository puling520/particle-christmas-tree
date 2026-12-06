import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { GIFT_LAYOUT } from '@/config/experience'
import { runtime } from '@/scene/runtime'

function easeOutBack(t: number) {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

function Gift({ color, ribbon }: { color: string; ribbon: string }) {
  const dark = '#273650'

  const giftMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        emissive: new THREE.Color(color),
        emissiveIntensity: 0.09,
        roughness: 0.5,
        metalness: 0.06,
      }),
    [color],
  )

  const ribbonMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: ribbon,
        emissive: new THREE.Color(ribbon),
        emissiveIntensity: 0.36,
        roughness: 0.32,
        metalness: 0.05,
      }),
    [ribbon],
  )

  return (
    <group>
      <RoundedBox args={[1, 1, 1]} radius={0.09} smoothness={4} material={giftMaterial} />

      <mesh material={ribbonMaterial}>
        <boxGeometry args={[0.13, 1.03, 1.03]} />
      </mesh>
      <mesh material={ribbonMaterial}>
        <boxGeometry args={[1.03, 1.03, 0.13]} />
      </mesh>

      <mesh
        position={[-0.115, 0.56, 0]}
        rotation={[0, 0, 0.52]}
        scale={[0.17, 0.06, 0.1]}
        material={ribbonMaterial}
      >
        <sphereGeometry args={[1, 14, 10]} />
      </mesh>
      <mesh
        position={[0.115, 0.56, 0]}
        rotation={[0, 0, -0.52]}
        scale={[0.17, 0.06, 0.1]}
        material={ribbonMaterial}
      >
        <sphereGeometry args={[1, 14, 10]} />
      </mesh>
      <mesh position={[0, 0.53, 0.035]} scale={[0.075, 0.075, 0.075]} material={ribbonMaterial}>
        <sphereGeometry args={[1, 12, 8]} />
      </mesh>

      {/* A small embroidered face, like the gifts in the reference. */}
      <mesh position={[-0.14, 0.04, 0.507]}>
        <sphereGeometry args={[0.026, 8, 6]} />
        <meshStandardMaterial color={dark} roughness={0.7} />
      </mesh>
      <mesh position={[0.14, 0.04, 0.507]}>
        <sphereGeometry args={[0.026, 8, 6]} />
        <meshStandardMaterial color={dark} roughness={0.7} />
      </mesh>
      <mesh position={[0, -0.035, 0.507]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.062, 0.008, 5, 12, Math.PI]} />
        <meshStandardMaterial color={dark} roughness={0.7} />
      </mesh>
    </group>
  )
}

export function GiftBoxes() {
  const innerRefs = useRef<Array<THREE.Group | null>>([])
  const aspect = useThree((state) => state.size.width / Math.max(1, state.size.height))
  const narrow = aspect < 1
  const xScale = narrow ? 0.82 : 1
  const sizeScale = narrow ? 0.9 : 1

  useFrame(() => {
    const progress = runtime.gifts.value
    const time = runtime.time.value
    const decor = runtime.formDecor.value

    for (let i = 0; i < GIFT_LAYOUT.length; i += 1) {
      const gift = innerRefs.current[i]
      if (!gift) continue

      const delay = i * 0.065
      const local = Math.min(1, Math.max(0, (progress - delay) / (1 - delay)))
      const eased = easeOutBack(local)
      const layout = GIFT_LAYOUT[i]

      gift.visible = local > 0.002 && decor > 0.01
      gift.scale.setScalar(
        Math.max(0.0001, layout.scale * sizeScale * eased * decor),
      )
      gift.position.y = (1 - local) * 0.52
      gift.rotation.y =
        Math.sin(time * 0.28 + i * 1.7) * 0.025 * local + layout.rotation * 0.1
    }
  })

  return (
    <group>
      {GIFT_LAYOUT.map((gift, index) => (
        <group
          key={index}
          position={[gift.x * xScale, gift.y, gift.z]}
          rotation={[0, gift.rotation, 0]}
        >
          <group
            ref={(node) => {
              innerRefs.current[index] = node
            }}
            scale={0.0001}
            visible={false}
          >
            <Gift color={gift.color} ribbon={gift.ribbon} />
          </group>
        </group>
      ))}
    </group>
  )
}
