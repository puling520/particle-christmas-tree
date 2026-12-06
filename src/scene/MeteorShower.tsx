import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { runtime } from '@/scene/runtime'
import { meteorFragmentShader, meteorVertexShader } from '@/scene/shaders/meteor'

interface MeteorSpec {
  start: [number, number, number]
  end: [number, number, number]
  thickness: number
  cycle: number
  delay: number
  color: string
}

const METEORS: MeteorSpec[] = [
  {
    start: [-12.5, 6.8, -8],
    end: [-1.8, 5.7, -8],
    thickness: 0.1,
    cycle: 8.2,
    delay: 0.4,
    color: '#dff3ff',
  },
  {
    start: [11.6, 7.4, -11],
    end: [2.2, 6.0, -11],
    thickness: 0.085,
    cycle: 10.4,
    delay: 3.6,
    color: '#bcd9ff',
  },
  {
    start: [-9.5, 2.2, -6],
    end: [-3.8, 0.8, -6],
    thickness: 0.072,
    cycle: 12.8,
    delay: 7.2,
    color: '#ffffff',
  },
  {
    start: [10.8, -0.3, -7],
    end: [4.3, -1.8, -7],
    thickness: 0.065,
    cycle: 14.2,
    delay: 10.5,
    color: '#d4e8ff',
  },
]

function Meteor({ spec }: { spec: MeteorSpec }) {
  const meshRef = useRef<THREE.Mesh>(null)

  const meteorData = useMemo(() => {
    const start = new THREE.Vector3(...spec.start)
    const end = new THREE.Vector3(...spec.end)
    const direction = end.clone().sub(start)
    const length = direction.length()
    const normalized = direction.clone().normalize()
    const color = new THREE.Color(spec.color).multiplyScalar(1.5)

    return {
      material: new THREE.ShaderMaterial({
        vertexShader: meteorVertexShader,
        fragmentShader: meteorFragmentShader,
        uniforms: {
          uTime: runtime.time,
          uLife: { value: 0 },
          uColor: { value: color },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
      }),
      start,
      normalized,
      length,
    }
  }, [spec])

  useEffect(
    () => () => {
      meteorData.material.dispose()
    },
    [meteorData],
  )

  useFrame(() => {
    const mesh = meshRef.current
    if (!mesh) return

    const elapsed = runtime.time.value + spec.delay
    const phase = (elapsed % spec.cycle) / spec.cycle
    const life = phase < 0.18 ? Math.sin((phase / 0.18) * Math.PI) : 0
    const intensity = runtime.meteors.value
    mesh.visible = life > 0.004 && intensity > 0.01
    if (!mesh.visible) return

    const travel = phase / 0.18
    const headX =
      meteorData.start.x + meteorData.normalized.x * meteorData.length * travel
    const headY =
      meteorData.start.y + meteorData.normalized.y * meteorData.length * travel
    const headZ =
      meteorData.start.z + meteorData.normalized.z * meteorData.length * travel

    const visibleLength = meteorData.length * 0.55
    mesh.position.set(
      headX - meteorData.normalized.x * visibleLength * 0.5,
      headY - meteorData.normalized.y * visibleLength * 0.5,
      headZ - meteorData.normalized.z * visibleLength * 0.5,
    )
    mesh.rotation.z = Math.atan2(meteorData.normalized.y, meteorData.normalized.x)
    mesh.scale.set(visibleLength, spec.thickness, 1)
    meteorData.material.uniforms.uLife.value = life * intensity
  })

  return (
    <mesh
      ref={meshRef}
      material={meteorData.material}
      frustumCulled={false}
      visible={false}
      renderOrder={3}
    >
      <planeGeometry args={[1, 1]} />
    </mesh>
  )
}

export function MeteorShower() {
  return (
    <group>
      {METEORS.map((meteor, index) => (
        <Meteor key={index} spec={meteor} />
      ))}
    </group>
  )
}
