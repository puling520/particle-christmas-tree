import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { THEMES } from '@/config/themes'
import { useExperienceSnapshot } from '@/hooks/useExperienceSnapshot'
import { usePersonalization } from '@/hooks/usePersonalization'
import { useThemeStore } from '@/hooks/useThemeStore'
import { runtime } from '@/scene/runtime'

const photoVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vView = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`

const photoFragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform vec3 uTint;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vec3 color = texture2D(uMap, vUv).rgb;

    // Lift shadows so a dark photo still reads against the night sky.
    color = (color * 1.7) / (color + 0.5);

    float rim = pow(1.0 - max(dot(vNormal, vView), 0.0), 2.4);
    color += uTint * rim * 0.32;
    color += uTint * 0.03;

    gl_FragColor = vec4(color, uOpacity * (0.94 + rim * 0.06));
  }
`

const haloVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const haloFragmentShader = /* glsl */ `
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float d = length(p);
    float glow = exp(-d * 3.6) * 0.7;
    float rim = smoothstep(0.86, 0.68, d) * smoothstep(0.55, 0.7, d);
    float mask = smoothstep(1.0, 0.72, d);
    float alpha = clamp((glow * 0.55 + rim * 0.5) * mask * uOpacity, 0.0, 1.0);
    gl_FragColor = vec4(uColor * (0.9 + rim * 0.8), alpha);
  }
`

export function PhotoSphere() {
  const { photo } = usePersonalization()
  const { stage } = useExperienceSnapshot()
  const themeId = useThemeStore()
  const tokens = THEMES.find((theme) => theme.id === themeId) ?? THEMES[0]
  const accent = tokens.accent
  const ringColor = tokens.spiral
  const portrait = useThree(
    (state) => state.size.width / Math.max(1, state.size.height) < 1,
  )
  const groupRef = useRef<THREE.Group>(null)
  const sphereRef = useRef<THREE.Mesh>(null)
  const photoMaterialRef = useRef<THREE.ShaderMaterial>(null)
  const ringRef = useRef<THREE.Mesh>(null)
  const haloRef = useRef<THREE.Mesh>(null)
  const fade = useRef(0)

  const texture = useMemo(() => {
    if (!photo) return null
    const loaded = new THREE.TextureLoader().load(photo)
    loaded.colorSpace = THREE.SRGBColorSpace
    loaded.anisotropy = 4
    return loaded
  }, [photo])

  const photoMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: photoVertexShader,
        fragmentShader: photoFragmentShader,
        uniforms: {
          uMap: { value: texture },
          uOpacity: { value: 0 },
          uTint: { value: new THREE.Color(accent) },
        },
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    [accent, texture],
  )

  const haloMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: haloVertexShader,
        fragmentShader: haloFragmentShader,
        uniforms: {
          uOpacity: { value: 0 },
          uColor: { value: new THREE.Color(accent) },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
      }),
    [accent],
  )

  useEffect(
    () => () => {
      texture?.dispose()
      photoMaterial.dispose()
      haloMaterial.dispose()
    },
    [haloMaterial, photoMaterial, texture],
  )

  useFrame(({ camera }) => {
    const group = groupRef.current
    const sphere = sphereRef.current
    if (!group || !sphere) return

    const stageAllows =
      stage === 'TREE_REVEAL' || stage === 'DECORATION' || stage === 'OUTRO'
    const target = photo && stageAllows && runtime.formDecor.value > 0.5 ? 1 : 0
    fade.current += (target - fade.current) * 0.06
    const visible = fade.current > 0.01
    group.visible = visible
    if (!visible) return

    const time = runtime.time.value
    const baseScale = portrait ? 0.76 : 0.86
    const pulse =
      1 +
      Math.sin(time * 0.9) * 0.018 +
      runtime.audioEnergy.value * 0.05 +
      runtime.audioPeak.value * 0.06
    group.scale.setScalar(baseScale * fade.current * pulse)
    group.position.set(
      portrait ? 2.02 : 3.12,
      (portrait ? 1.96 : 1.38) + Math.sin(time * 0.62) * 0.09,
      portrait ? 0.15 : 0.55,
    )

    // Keep the centre of the uploaded photo facing the camera while breathing.
    sphere.rotation.y = -Math.PI / 2 + Math.sin(time * 0.18) * 0.3
    sphere.rotation.x = Math.sin(time * 0.24) * 0.06

    if (photoMaterialRef.current) {
      photoMaterialRef.current.uniforms.uOpacity.value = fade.current
    }
    if (ringRef.current) {
      const material = ringRef.current.material as THREE.MeshBasicMaterial
      material.opacity = 0.22 * fade.current
      ringRef.current.rotation.z = time * 0.1
    }
    if (haloRef.current) {
      haloRef.current.quaternion.copy(camera.quaternion)
    }
    haloMaterial.uniforms.uOpacity.value = fade.current
  })

  if (!photo) return null

  return (
    <group ref={groupRef} visible={false}>
      <mesh ref={haloRef} renderOrder={3} frustumCulled={false}>
        <planeGeometry args={[2.6, 2.6]} />
        <primitive object={haloMaterial} attach="material" />
      </mesh>

      <mesh ref={sphereRef} renderOrder={4} frustumCulled={false}>
        <sphereGeometry args={[0.82, 48, 32]} />
        <primitive object={photoMaterial} attach="material" ref={photoMaterialRef} />
      </mesh>

      <mesh ref={ringRef} rotation={[1.14, 0.12, 0.1]} renderOrder={5}>
        <torusGeometry args={[0.94, 0.004, 8, 96]} />
        <meshBasicMaterial
          color={ringColor}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
