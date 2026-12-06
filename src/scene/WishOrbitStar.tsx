import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { useExperienceSnapshot } from '@/hooks/useExperienceSnapshot'
import { useWishStore } from '@/hooks/useWishStore'
import { runtime } from '@/scene/runtime'

const starVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const starFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float d = length(p);
    float glow = exp(-d * 5.4) * 1.9;
    float core = exp(-d * 30.0) * 3.6;
    float horizontal = exp(-abs(p.y) * 38.0) * exp(-abs(p.x) * 2.4);
    float vertical = exp(-abs(p.x) * 38.0) * exp(-abs(p.y) * 2.4);
    float pulse = 0.82 + 0.18 * sin(uTime * 2.2);

    vec3 color = vec3(1.0, 0.83, 0.42) * (glow + core * 1.2);
    color += vec3(1.0, 0.75, 0.3) * (horizontal + vertical) * 0.72;
    color *= pulse;

    float alpha = clamp(
      (glow * 0.5 + core + (horizontal + vertical) * 0.35) * uOpacity,
      0.0,
      1.0
    );
    gl_FragColor = vec4(color, alpha);
  }
`

export function WishOrbitStar() {
  const { submitted, submittedAt } = useWishStore()
  const { stage } = useExperienceSnapshot()
  const { camera } = useThree()
  const groupRef = useRef<THREE.Group>(null)
  const starRef = useRef<THREE.Mesh>(null)
  const projected = useRef(new THREE.Vector3())

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: starVertexShader,
        fragmentShader: starFragmentShader,
        uniforms: {
          uTime: runtime.time,
          uOpacity: { value: 1 },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
      }),
    [],
  )

  useEffect(
    () => () => {
      material.dispose()
    },
    [material],
  )

  useFrame(() => {
    const group = groupRef.current
    const star = starRef.current
    if (!group || !star) return

    const stageAllows =
      stage === 'TREE_REVEAL' || stage === 'DECORATION' || stage === 'OUTRO'
    const arrived = submittedAt === 0 || Date.now() >= submittedAt + 2_000
    const visible = submitted && stageAllows && arrived
    group.visible = visible
    runtime.wishStarScreen.visible = visible
    if (!visible) return

    const t = runtime.time.value * 0.24 + 0.42
    const radius = 2.32 + Math.sin(t * 1.4) * 0.08
    const y = 1.18 + Math.sin(t * 0.9) * 0.22
    group.position.set(
      Math.cos(t) * radius,
      y,
      Math.sin(t) * radius + 0.55,
    )
    star.quaternion.copy(camera.quaternion)

    const pulse = 1 + Math.sin(runtime.time.value * 2.4) * 0.12
    star.scale.setScalar(0.92 * pulse)

    projected.current.copy(group.position).project(camera)
    runtime.wishStarScreen.x = (projected.current.x * 0.5 + 0.5) * window.innerWidth
    runtime.wishStarScreen.y = (-projected.current.y * 0.5 + 0.5) * window.innerHeight
  })

  return (
    <group ref={groupRef} visible={false}>
      <mesh
        ref={starRef}
        material={material}
        renderOrder={10}
        frustumCulled={false}
      >
        <planeGeometry args={[1, 1]} />
      </mesh>
    </group>
  )
}
