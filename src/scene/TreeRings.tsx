import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { PALETTE, RING_LAYOUT } from '@/config/experience'
import { runtime } from '@/scene/runtime'
import {
  ringFragmentShader,
  ringVertexShader,
} from '@/scene/shaders/ring'

function OrbitRing({
  layout,
  index,
  portrait,
}: {
  layout: (typeof RING_LAYOUT)[number]
  index: number
  portrait: boolean
}) {
  const object = useMemo(() => {
    const segments = 220
    const positions = new Float32Array((segments + 1) * 3)
    const angles = new Float32Array(segments + 1)

    for (let i = 0; i <= segments; i += 1) {
      const angle = (i / segments) * Math.PI * 2
      positions[i * 3] = Math.cos(angle)
      positions[i * 3 + 1] = 0
      positions[i * 3 + 2] = Math.sin(angle)
      angles[i] = angle
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('aAngle', new THREE.BufferAttribute(angles, 1))

    const material = new THREE.ShaderMaterial({
      vertexShader: ringVertexShader,
      fragmentShader: ringFragmentShader,
      uniforms: {
        uTime: runtime.time,
        uOpacity: layout.gold ? runtime.gold : runtime.rings,
        uOffset: { value: index * 1.33 },
        uDim: { value: portrait ? 0.62 : 1 },
        uColor: {
          value: new THREE.Color(layout.gold ? PALETTE.gold : PALETTE.ice).multiplyScalar(
            layout.gold ? 1.7 : 1.65,
          ),
        },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    const object3d = new THREE.LineLoop(geometry, material)
    object3d.renderOrder = 2
    return object3d
  }, [index, layout, portrait])

  useEffect(
    () => () => {
      object.geometry.dispose()
      ;(object.material as THREE.Material).dispose()
    },
    [object],
  )

  const radius = layout.radius * (portrait ? 0.86 : 1)

  return (
    <group
      position={[0, layout.y, 0]}
      rotation={[layout.tiltX, 0, layout.tiltZ]}
      scale={[radius, 1, radius]}
    >
      <primitive object={object} />
    </group>
  )
}

export function TreeRings() {
  const portrait = useThree(
    (state) => state.size.width / Math.max(1, state.size.height) < 1,
  )

  return (
    <group>
      {RING_LAYOUT.map((layout, index) => (
        <OrbitRing
          key={`${layout.y}-${layout.radius}`}
          layout={layout}
          index={index}
          portrait={portrait}
        />
      ))}
    </group>
  )
}
