import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { CAMERA, type DeviceProfile } from '@/config/experience'
import { experienceController } from '@/animation/ExperienceController'
import { usePageVisibility } from '@/hooks/usePageVisibility'
import { usePointerParallax } from '@/hooks/usePointerParallax'
import { runtime } from '@/scene/runtime'
import { Scene } from '@/scene/Scene'
import { wishStore } from '@/store/wishStore'

interface ExperienceProps {
  profile: DeviceProfile
  reducedMotion: boolean
  onReady: () => void
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

export function Experience({ profile, reducedMotion, onReady }: ExperienceProps) {
  const visible = usePageVisibility()
  usePointerParallax()
  const drag = useRef({
    active: false,
    pointerId: -1,
    lastX: 0,
    lastY: 0,
    moved: 0,
  })

  const cameraSettings = useMemo(
    () => ({
      fov: CAMERA.fov,
      position: [0, 0.22, CAMERA.desktopDistance] as [number, number, number],
      near: 0.1,
      far: 120,
    }),
    [],
  )

  return (
    <div
      className="webgl-layer"
      onPointerDown={(event) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return
        if (!runtime.interactionEnabled) return
        drag.current.active = true
        drag.current.pointerId = event.pointerId
        drag.current.lastX = event.clientX
        drag.current.lastY = event.clientY
        drag.current.moved = 0
        runtime.interaction.dragging = true
        event.currentTarget.setPointerCapture?.(event.pointerId)
      }}
      onPointerMove={(event) => {
        if (!drag.current.active || event.pointerId !== drag.current.pointerId) return
        const dx = event.clientX - drag.current.lastX
        const dy = event.clientY - drag.current.lastY
        drag.current.lastX = event.clientX
        drag.current.lastY = event.clientY
        drag.current.moved += Math.abs(dx) + Math.abs(dy)

        runtime.interaction.targetYaw = clamp(
          runtime.interaction.targetYaw + dx * 0.0022,
          -0.32,
          0.32,
        )
        runtime.interaction.targetPitch = clamp(
          runtime.interaction.targetPitch - dy * 0.0016,
          -0.13,
          0.13,
        )
      }}
      onPointerUp={(event) => {
        if (!drag.current.active || event.pointerId !== drag.current.pointerId) return
        const wasTap = drag.current.moved < 8
        drag.current.active = false
        drag.current.pointerId = -1
        runtime.interaction.dragging = false
        if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId)
        }
        if (event.pointerType !== 'mouse') runtime.pointerActive = false

        if (wasTap && runtime.interactionEnabled) {
          if (runtime.wishStarScreen.visible) {
            const dx = event.clientX - runtime.wishStarScreen.x
            const dy = event.clientY - runtime.wishStarScreen.y
            if (dx * dx + dy * dy < 58 * 58) {
              wishStore.openRead()
              experienceController.triggerWishGlow()
              return
            }
          }
          const bounds = event.currentTarget.getBoundingClientRect()
          const ndcX = ((event.clientX - bounds.left) / bounds.width) * 2 - 1
          const ndcY = -(((event.clientY - bounds.top) / bounds.height) * 2 - 1)
          experienceController.triggerPulse(ndcX, ndcY)
        }
      }}
      onPointerCancel={() => {
        drag.current.active = false
        drag.current.pointerId = -1
        runtime.interaction.dragging = false
        runtime.pointerActive = false
      }}
      onWheel={(event) => {
        if (!runtime.interactionEnabled) return
        runtime.interaction.targetZoom = clamp(
          runtime.interaction.targetZoom + event.deltaY * 0.00045,
          0.9,
          1.12,
        )
      }}
    >
      <Canvas
        dpr={[1, profile.maxDpr]}
        frameloop={visible ? 'always' : 'never'}
        camera={cameraSettings}
        gl={{
          antialias: false,
          alpha: false,
          powerPreference: 'high-performance',
          stencil: false,
          depth: true,
          preserveDrawingBuffer: true,
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 0.92
          gl.outputColorSpace = THREE.SRGBColorSpace
        }}
      >
        <Scene
          profile={profile}
          onReady={onReady}
          reducedMotion={reducedMotion}
        />
      </Canvas>
    </div>
  )
}
