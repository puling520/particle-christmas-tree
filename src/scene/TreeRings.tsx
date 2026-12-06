import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { SPIRAL } from '@/config/experience'
import { mulberry32 } from '@/lib/random'
import { runtime } from '@/scene/runtime'
import {
  spiralFragmentShader,
  spiralVertexShader,
} from '@/scene/shaders/spiral'

const glintVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uPixelRatio;
  uniform float uFormDecor;
  uniform float uAudioHigh;
  uniform vec3 uTint;

  attribute float aSize;
  attribute float aPhase;
  attribute float aGold;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float twinkle = 0.55 + 0.45 * sin(uTime * 2.1 + aPhase * 6.283);
    float audioBoost = 1.0 + uAudioHigh * 0.4;
    gl_PointSize = aSize * twinkle * audioBoost * uPixelRatio * (285.0 / max(0.1, -mvPosition.z));
    gl_PointSize = clamp(gl_PointSize, 0.65 * uPixelRatio, 12.0 * uPixelRatio);

    vec3 base = mix(vec3(0.72, 0.88, 1.0), vec3(1.0, 0.78, 0.38), aGold);
    float baseLuma = dot(base, vec3(0.299, 0.587, 0.114));
    vColor = mix(base, vec3(baseLuma) * uTint * 1.3, 0.72);
    vAlpha = uOpacity * uFormDecor * (0.4 + twinkle * 0.6) * audioBoost;
  }
`

const glintFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float d = length(p);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.03, d);
    float glow = pow(core, 2.3);
    gl_FragColor = vec4(vColor * (0.8 + core), (glow * 0.72 + core * 0.35) * vAlpha);
  }
`

export function TreeRings() {
  const portrait = useThree(
    (state) => state.size.width / Math.max(1, state.size.height) < 1,
  )
  const dpr = useThree((state) => state.viewport.dpr)

  const spiral = useMemo(() => {
    const samples = SPIRAL.samples
    const positions = new Float32Array((samples + 1) * 3)
    const tValues = new Float32Array(samples + 1)

    for (let i = 0; i <= samples; i += 1) {
      const t = i / samples
      const angle = SPIRAL.startAngle + t * Math.PI * 2 * SPIRAL.turns
      const radius =
        SPIRAL.baseRadius *
        Math.pow(1 - t, 0.91) *
        (0.97 + Math.sin(t * Math.PI * 7.2) * 0.03)

      positions[i * 3] = Math.cos(angle) * radius
      positions[i * 3 + 1] = SPIRAL.startY + t * SPIRAL.height
      positions[i * 3 + 2] = Math.sin(angle) * radius
      tValues[i] = t
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('aT', new THREE.BufferAttribute(tValues, 1))
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.2, 0), 4)

    const material = new THREE.ShaderMaterial({
      vertexShader: spiralVertexShader,
      fragmentShader: spiralFragmentShader,
      uniforms: {
        uTime: runtime.time,
        uOpacity: runtime.rings,
        uDim: { value: portrait ? 0.68 : 1 },
        uFormDecor: runtime.formDecor,
        uColor: { value: runtime.theme.spiral },
        uGold: { value: runtime.theme.spiralGold },
        uAudioLow: runtime.audioLow,
        uAudioHigh: runtime.audioHigh,
        uAudioEnergy: runtime.audioEnergy,
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    const line = new THREE.Line(geometry, material)
    line.renderOrder = 3
    line.frustumCulled = false
    return line
  }, [portrait])

  const glints = useMemo(() => {
    const random = mulberry32(7117)
    const samples = 96
    const positions = new Float32Array(samples * 3)
    const sizes = new Float32Array(samples)
    const phases = new Float32Array(samples)
    const gold = new Float32Array(samples)

    for (let i = 0; i < samples; i += 1) {
      const t = (i + 0.35) / samples
      const angle = SPIRAL.startAngle + t * Math.PI * 2 * SPIRAL.turns
      const radius =
        SPIRAL.baseRadius *
        Math.pow(1 - t, 0.91) *
        (0.97 + Math.sin(t * Math.PI * 7.2) * 0.03)

      positions[i * 3] = Math.cos(angle) * radius
      positions[i * 3 + 1] = SPIRAL.startY + t * SPIRAL.height
      positions[i * 3 + 2] = Math.sin(angle) * radius
      sizes[i] = 0.02 + Math.pow(random(), 1.8) * 0.09
      phases[i] = random()
      gold[i] = t < 0.28 ? 1 : 0
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    geometry.setAttribute('aGold', new THREE.BufferAttribute(gold, 1))
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.2, 0), 4)

    const material = new THREE.ShaderMaterial({
      vertexShader: glintVertexShader,
      fragmentShader: glintFragmentShader,
      uniforms: {
        uTime: runtime.time,
        uOpacity: runtime.rings,
        uPixelRatio: { value: 1 },
        uFormDecor: runtime.formDecor,
        uAudioHigh: runtime.audioHigh,
        uTint: { value: runtime.theme.tint },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    })

    return { geometry, material }
  }, [])

  useEffect(() => {
    const material = spiral.material as THREE.ShaderMaterial
    material.uniforms.uDim.value = portrait ? 0.68 : 1
  }, [portrait, spiral])

  useEffect(() => {
    glints.material.uniforms.uPixelRatio.value = Math.min(dpr, 2)
  }, [dpr, glints])

  useEffect(
    () => () => {
      spiral.geometry.dispose()
      ;(spiral.material as THREE.Material).dispose()
      glints.geometry.dispose()
      glints.material.dispose()
    },
    [glints, spiral],
  )

  return (
    <group>
      <primitive object={spiral} />
      <points
        geometry={glints.geometry}
        material={glints.material}
        frustumCulled={false}
        renderOrder={4}
      />
    </group>
  )
}
