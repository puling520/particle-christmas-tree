import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { ambientAudio } from '@/audio/AmbientAudio'
import type { DeviceProfile } from '@/config/experience'
import { runtime } from '@/scene/runtime'
import { CameraRig } from '@/scene/CameraRig'
import { GiftBoxes } from '@/scene/GiftBoxes'
import { GoldDust } from '@/scene/GoldDust'
import { HeartAura } from '@/scene/HeartAura'
import { MainParticles } from '@/scene/MainParticles'
import { MeteorShower } from '@/scene/MeteorShower'
import { NebulaBackground } from '@/scene/NebulaBackground'
import { ParticleRain } from '@/scene/ParticleRain'
import { ParticleSideText } from '@/scene/ParticleSideText'
import { PhotoSphere } from '@/scene/PhotoSphere'
import { PointerInteraction } from '@/scene/PointerInteraction'
import { Starfield } from '@/scene/Starfield'
import { TopStar } from '@/scene/TopStar'
import { TreeRings } from '@/scene/TreeRings'
import { WishFlight } from '@/scene/WishFlight'
import { WishOrbitStar } from '@/scene/WishOrbitStar'

function SceneClock() {
  useFrame((_, delta) => {
    runtime.time.value += Math.min(delta, 0.05)

    const levels = ambientAudio.sample()
    runtime.audioLow.value = levels.low
    runtime.audioMid.value = levels.mid
    runtime.audioHigh.value = levels.high
    runtime.audioEnergy.value = levels.energy
    runtime.audioPeak.value = levels.peak
  })
  return null
}

function SceneReady({ onReady }: { onReady: () => void }) {
  const called = useRef(false)
  useFrame(() => {
    if (called.current) return
    called.current = true
    onReady()
  })
  return null
}

interface SceneProps {
  profile: DeviceProfile
  onReady: () => void
  reducedMotion: boolean
}

export function Scene({ profile, onReady, reducedMotion }: SceneProps) {
  return (
    <>
      <SceneClock />
      <SceneReady onReady={onReady} />
      <NebulaBackground />
      <Starfield count={profile.starCount} />
      {!reducedMotion && <ParticleRain drops={profile.rainCount} />}
      {!reducedMotion && <MeteorShower />}
      <HeartAura />
      <MainParticles count={profile.particleCount} />
      <TreeRings />
      <TopStar />
      <GiftBoxes />
      <GoldDust count={profile.goldCount} portrait={profile.isMobile} />
      <ParticleSideText enabled={!profile.isMobile} />
      <PhotoSphere />
      <WishFlight />
      <WishOrbitStar />
      <PointerInteraction />
      <CameraRig />

      <ambientLight intensity={0.55} color="#9cb9ff" />
      <pointLight
        position={[0, 2.5, 5.5]}
        intensity={42}
        distance={20}
        decay={2}
        color="#b9d5ff"
      />
      <pointLight
        position={[0, 4.2, 1.5]}
        intensity={55}
        distance={16}
        decay={2}
        color="#dcecff"
      />
      <pointLight
        position={[0, -2.1, 4.5]}
        intensity={13}
        distance={10}
        decay={2}
        color="#ffdba8"
      />
      <pointLight
        position={[-4.5, -1, 4]}
        intensity={18}
        distance={13}
        decay={2}
        color="#ffd28a"
      />

      <EffectComposer multisampling={0}>
        <Bloom
          mipmapBlur
          intensity={0.78}
          luminanceThreshold={0.3}
          luminanceSmoothing={0.22}
          radius={0.65}
        />
        <Vignette eskil={false} offset={0.22} darkness={0.82} />
      </EffectComposer>
    </>
  )
}
