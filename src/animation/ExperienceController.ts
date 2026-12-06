import gsap from 'gsap'
import type { Stage } from '@/config/experience'
import { resetRuntime, runtime } from '@/scene/runtime'
import { buildExperienceTimeline } from './buildExperienceTimeline'

export interface ExperienceSnapshot {
  stage: Stage
  started: boolean
  finished: boolean
  paused: boolean
  interactionEnabled: boolean
  wishCount: number
  speed: number
}

type Listener = () => void

class ExperienceController {
  private timeline: ReturnType<typeof buildExperienceTimeline> | null = null
  private listeners = new Set<Listener>()
  private pausedForVisibility = false
  private snapshot: ExperienceSnapshot = {
    stage: 'INTRO',
    started: false,
    finished: false,
    paused: false,
    interactionEnabled: true,
    wishCount: 0,
    speed: 1,
  }

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibility)
    }
  }

  getSnapshot = () => this.snapshot

  subscribe = (listener: Listener) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  setSpeed(speed: number) {
    const safeSpeed = Math.min(4, Math.max(0.25, speed))
    this.patch({ speed: safeSpeed })
    this.timeline?.timeScale(safeSpeed)
  }

  start() {
    if (this.snapshot.started) return
    this.playFromBeginning(true)
  }

  restart() {
    this.timeline?.kill()
    this.timeline = null
    this.pausedForVisibility = false
    this.playFromBeginning(false)
  }

  pause() {
    if (!this.timeline || !this.snapshot.started || this.snapshot.finished) return
    this.timeline.pause()
    this.pausedForVisibility = false
    this.patch({ paused: true })
  }

  resume() {
    if (!this.timeline || !this.snapshot.started || this.snapshot.finished) return
    this.timeline.play()
    this.pausedForVisibility = false
    this.patch({ paused: false })
  }

  togglePlayback() {
    if (this.snapshot.finished) {
      this.restart()
      return
    }
    if (this.snapshot.paused) this.resume()
    else this.pause()
  }

  toggleInteraction() {
    const enabled = !this.snapshot.interactionEnabled
    runtime.interactionEnabled = enabled
    if (!enabled) {
      runtime.pointerStrength.value = 0
      runtime.interaction.dragging = false
      runtime.interaction.targetYaw = 0
      runtime.interaction.targetPitch = 0
      runtime.interaction.targetZoom = 1
    }
    this.patch({ interactionEnabled: enabled })
  }

  resetView() {
    gsap.killTweensOf(runtime.interaction)
    gsap.to(runtime.interaction, {
      targetYaw: 0,
      targetPitch: 0,
      targetZoom: 1,
      duration: 1.1,
      ease: 'power2.out',
    })
  }

  /** A local particle ripple, independent from the master timeline. */
  triggerPulse(ndcX: number, ndcY: number) {
    if (!this.snapshot.interactionEnabled) return
    runtime.clickNdc.set(ndcX, ndcY)
    gsap.killTweensOf(runtime.clickStrength)
    gsap.fromTo(
      runtime.clickStrength,
      { value: 0 },
      {
        value: 1,
        duration: 0.28,
        ease: 'power2.out',
        yoyo: true,
        repeat: 1,
        repeatDelay: 0.04,
      },
    )
  }

  /** Dev-only helper used by the Playwright viewport/interaction tests. */
  getView() {
    return {
      yaw: runtime.interaction.targetYaw,
      pitch: runtime.interaction.targetPitch,
      zoom: runtime.interaction.targetZoom,
    }
  }

  /** Dev-only helper used by the Playwright walkthrough. */
  seek(seconds: number) {
    if (!this.timeline) return
    this.timeline.pause()
    this.timeline.seek(seconds, false)
    const stage: Stage =
      seconds >= 20.4
        ? 'OUTRO'
        : seconds >= 15.4
          ? 'DECORATION'
          : seconds >= 12.6
            ? 'TREE_REVEAL'
            : seconds >= 8.8
              ? 'TREE_TRANSFORMATION'
              : seconds >= 6.0
                ? 'HEART_HOLD'
                : seconds >= 2.6
                  ? 'HEART_FORMATION'
                  : 'INTRO'
    this.patch({ stage, started: true, finished: seconds >= 25.6, paused: true })
  }

  makeWish() {
    if (
      this.snapshot.stage !== 'DECORATION' &&
      this.snapshot.stage !== 'TREE_REVEAL' &&
      this.snapshot.stage !== 'OUTRO'
    ) {
      return
    }

    gsap.killTweensOf(runtime.wish)
    gsap.fromTo(
      runtime.wish,
      { value: 0 },
      {
        value: 1,
        duration: 0.45,
        ease: 'power2.out',
        yoyo: true,
        repeat: 1,
        repeatDelay: 0.12,
      },
    )
    this.patch({ wishCount: this.snapshot.wishCount + 1 })
  }

  private playFromBeginning(showIntroTransition: boolean) {
    resetRuntime()
    runtime.interactionEnabled = this.snapshot.interactionEnabled
    if (!showIntroTransition) {
      runtime.intro.value = 0.62
      runtime.particleOpacity.value = 0.2
    }

    this.patch({ started: true, finished: false, paused: false, stage: 'INTRO' })
    this.timeline = buildExperienceTimeline({
      onStage: (stage) => this.patch({ stage }),
      onComplete: () => {
        this.patch({ finished: true, paused: false })
      },
    })
    this.timeline.timeScale(this.snapshot.speed)
    this.timeline.play(0)

    if (document.hidden) {
      this.timeline.pause()
      this.pausedForVisibility = true
      this.patch({ paused: true })
    }
  }

  private patch(patch: Partial<ExperienceSnapshot>) {
    this.snapshot = { ...this.snapshot, ...patch }
    this.listeners.forEach((listener) => listener())
  }

  private handleVisibility = () => {
    if (!this.timeline || this.snapshot.finished) return
    if (document.hidden) {
      if (!this.snapshot.paused) {
        this.timeline.pause()
        this.pausedForVisibility = true
        this.patch({ paused: true })
      }
      return
    }

    if (this.pausedForVisibility) {
      this.pausedForVisibility = false
      this.patch({ paused: false })
      this.timeline.play()
    }
  }
}

export const experienceController = new ExperienceController()
