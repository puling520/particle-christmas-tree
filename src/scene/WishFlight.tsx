import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { useWishStore } from '@/hooks/useWishStore'
import { mulberry32 } from '@/lib/random'
import { runtime } from '@/scene/runtime'

const wishVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uOpacity;
  uniform float uPixelRatio;
  uniform vec3 uOrigin;

  attribute float aTrail;
  attribute float aPhase;
  attribute float aSize;

  varying vec3 vColor;
  varying float vAlpha;

  const float TAU = 6.28318530718;

  vec3 bezier(vec3 p0, vec3 p1, vec3 p2, vec3 p3, float t) {
    float u = 1.0 - t;
    return u * u * u * p0
      + 3.0 * u * u * t * p1
      + 3.0 * u * t * t * p2
      + t * t * t * p3;
  }

  void main() {
    float travel = clamp(uProgress * 1.16 - aTrail * 0.15, 0.0, 1.0);
    vec3 pos = bezier(
      uOrigin,
      uOrigin + vec3(2.6, 0.9, 1.0),
      vec3(3.2, 2.9, 0.8),
      vec3(1.75, 1.55, 1.15),
      travel
    );

    pos.x += sin(aPhase * TAU + uTime * 4.2) * (0.02 + aTrail * 0.1);
    pos.y += cos(aPhase * TAU + uTime * 3.4) * (0.015 + aTrail * 0.06);
    pos.z += sin(aPhase * TAU * 1.7 + uTime * 2.0) * aTrail * 0.08;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float head = 1.0 - smoothstep(0.0, 0.16, aTrail);
    float tail = smoothstep(0.0, 0.7, aTrail);
    float fadeIn = smoothstep(0.0, 0.06, uProgress);
    float fadeOut = 1.0 - smoothstep(0.8, 1.0, uProgress);

    vColor = mix(vec3(1.0, 0.85, 0.48), vec3(0.95, 0.63, 0.22), tail);
    vAlpha = uOpacity * fadeIn * fadeOut * (0.2 + head * 1.15 + (1.0 - tail) * 0.25);
    vAlpha = clamp(vAlpha, 0.0, 1.0);

    gl_PointSize = aSize * (0.7 + head * 1.6) * uPixelRatio * (300.0 / max(0.1, -mvPosition.z));
    gl_PointSize = clamp(gl_PointSize, 0.65 * uPixelRatio, 28.0 * uPixelRatio);
  }
`

const wishFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float d = length(p);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.02, d);
    float glow = pow(core, 2.4);
    gl_FragColor = vec4(vColor * (0.8 + core * 1.4), (glow * 0.72 + core * 0.4) * vAlpha);
  }
`

const headVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const headFragmentShader = /* glsl */ `
  uniform float uOpacity;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float d = length(p);
    float glow = exp(-d * 4.5) * 1.9;
    float core = exp(-d * 27.0) * 3.5;
    float horizontal = exp(-abs(p.y) * 32.0) * exp(-abs(p.x) * 2.0);
    float vertical = exp(-abs(p.x) * 32.0) * exp(-abs(p.y) * 2.0);
    float diagonal = (
      exp(-abs(p.x - p.y) * 28.0) +
      exp(-abs(p.x + p.y) * 28.0)
    ) * 0.32;
    float pulse = 0.9 + 0.1 * sin(uTime * 8.0);

    vec3 color = vec3(1.0, 0.86, 0.5) * (glow + core * 1.25);
    color += vec3(1.0, 0.74, 0.3) * (horizontal + vertical + diagonal) * 0.7;
    color += vec3(1.0, 0.96, 0.82) * core * 0.35;
    color *= pulse;

    float alpha = clamp(
      (glow * 0.5 + core * 0.85 + horizontal * 0.65 + vertical * 0.65 + diagonal * 0.55) * uOpacity,
      0.0,
      1.0
    );
    gl_FragColor = vec4(color, alpha);
  }
`

export function WishFlight() {
  const { flightId, originX, originY } = useWishStore()
  const dpr = useThree((state) => state.viewport.dpr)
  const camera = useThree((state) => state.camera)
  const headRef = useRef<THREE.Mesh>(null)
  const flightOrigin = useRef(new THREE.Vector3(0, -1.1, 1.1))
  const raycaster = useMemo(() => new THREE.Raycaster(), [])
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), [])
  const hitPoint = useMemo(() => new THREE.Vector3(), [])
  const ndc = useMemo(() => new THREE.Vector2(), [])

  const geometry = useMemo(() => {
    const count = 86
    const random = mulberry32(20261225)
    const positions = new Float32Array(count * 3)
    const trails = new Float32Array(count)
    const phases = new Float32Array(count)
    const sizes = new Float32Array(count)

    for (let i = 0; i < count; i += 1) {
      const trail = i / (count - 1)
      trails[i] = trail
      phases[i] = random() * 10
      sizes[i] = 0.06 + (1 - trail) * 0.2 + random() * 0.07
    }

    const geom = new THREE.BufferGeometry()
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geom.setAttribute('aTrail', new THREE.BufferAttribute(trails, 1))
    geom.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    geom.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 3, 0), 12)
    return geom
  }, [])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: wishVertexShader,
        fragmentShader: wishFragmentShader,
        uniforms: {
          uTime: runtime.time,
          uProgress: { value: 0 },
          uOpacity: { value: 0 },
          uPixelRatio: { value: 1 },
          uOrigin: { value: new THREE.Vector3(0, -1.1, 1.1) },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
      }),
    [],
  )

  const headMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: headVertexShader,
        fragmentShader: headFragmentShader,
        uniforms: {
          uTime: runtime.time,
          uOpacity: { value: 0 },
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
      gsap.killTweensOf(material.uniforms.uProgress)
      gsap.killTweensOf(material.uniforms.uOpacity)
      geometry.dispose()
      material.dispose()
      headMaterial.dispose()
    },
    [geometry, headMaterial, material],
  )

  useEffect(() => {
    if (flightId === 0) return
    ndc.set(originX, originY)
    raycaster.setFromCamera(ndc, camera)
    const hit = raycaster.ray.intersectPlane(plane, hitPoint)
    flightOrigin.current.copy(
      hit ?? new THREE.Vector3(originX * 4.5, originY * 2.5, 1),
    )
    material.uniforms.uOrigin.value.copy(flightOrigin.current)

    gsap.killTweensOf(material.uniforms.uProgress)
    gsap.killTweensOf(material.uniforms.uOpacity)
    material.uniforms.uProgress.value = 0
    material.uniforms.uOpacity.value = 1

    const timeline = gsap.timeline({
      onComplete: () => {
        material.uniforms.uOpacity.value = 0
      },
    })
    timeline
      .to(material.uniforms.uProgress, {
        value: 1,
        duration: 2.05,
        ease: 'power2.inOut',
      })
      .to(
        material.uniforms.uOpacity,
        { value: 0, duration: 0.4, ease: 'power1.out' },
        1.8,
      )

    return () => {
      timeline.kill()
    }
  }, [camera, flightId, hitPoint, material, ndc, originX, originY, plane, raycaster])

  useFrame(({ camera: viewCamera }) => {
    const head = headRef.current
    if (!head) return

    const progress = material.uniforms.uProgress.value
    const fadeIn = Math.min(1, progress / 0.08)
    const fadeOut = 1 - Math.min(1, Math.max(0, (progress - 0.84) / 0.16))
    const opacity = material.uniforms.uOpacity.value * Math.min(fadeIn, fadeOut)
    headMaterial.uniforms.uOpacity.value = opacity
    head.visible = opacity > 0.008

    if (!head.visible) return

    const u = 1 - progress
    const uu = u * u
    const tt = progress * progress
    const uuu = uu * u
    const ttt = tt * progress
    const b0 = uuu
    const b1 = 3 * uu * progress
    const b2 = 3 * u * tt
    const b3 = ttt
    const ox = flightOrigin.current.x
    const oy = flightOrigin.current.y
    const oz = flightOrigin.current.z

    head.position.set(
      ox * (b0 + b1) + b1 * 2.6 + b2 * 3.2 + b3 * 1.75,
      oy * (b0 + b1) + b1 * 0.9 + b2 * 2.9 + b3 * 1.55,
      oz * (b0 + b1) + b1 * 1.0 + b2 * 0.8 + b3 * 1.15,
    )
    head.quaternion.copy(viewCamera.quaternion)
    head.scale.setScalar(0.95 + Math.sin(progress * Math.PI) * 0.18)
  })

  return (
    <group>
      <points
        geometry={geometry}
        material={material}
        frustumCulled={false}
        renderOrder={7}
      />
      <mesh
        ref={headRef}
        material={headMaterial}
        visible={false}
        frustumCulled={false}
        renderOrder={8}
      >
        <planeGeometry args={[1, 1]} />
      </mesh>
    </group>
  )
}
