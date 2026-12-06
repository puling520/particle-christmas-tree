import gsap from 'gsap'
import { CUES, type Stage } from '@/config/experience'
import { runtime } from '@/scene/runtime'

interface TimelineOptions {
  onStage: (stage: Stage) => void
  onComplete: () => void
}

/**
 * The single source of truth for the choreography.
 * Shader uniforms, camera framing and the state machine all follow this
 * GSAP timeline, which makes the seven acts easy to direct and re-time.
 */
export function buildExperienceTimeline({ onStage, onComplete }: TimelineOptions) {
  const timeline = gsap.timeline({
    defaults: { ease: 'power2.inOut', overwrite: 'auto' },
    onComplete,
  })

  timeline
    .addLabel('INTRO', 0)
    .to(runtime.intro, { value: 1, duration: 1.25, ease: 'power2.out' }, 0)
    .to(runtime.particleOpacity, { value: 0.24, duration: 2.1, ease: 'power1.out' }, 0.1)
    .to(runtime.meteors, { value: 0.9, duration: 0.8, ease: 'power1.out' }, 0.35)
    .to(runtime.meteors, { value: 0.34, duration: 1.8 }, 3.0)
    .to(runtime.rain, { value: 0.6, duration: 2.2, ease: 'power1.out' }, 1.2)
    .to(runtime.camera, { dolly: 0.94, duration: 2.4 }, 0.2)

  timeline
    .addLabel('HEART_FORMATION', CUES.heartFormation)
    .call(() => onStage('HEART_FORMATION'), undefined, CUES.heartFormation)
    .to(runtime.heart, { value: 1, duration: 3.35, ease: 'power2.inOut' }, CUES.heartFormation)
    .to(runtime.particleOpacity, { value: 1, duration: 1.65 }, CUES.heartFormation + 0.25)
    .to(runtime.camera, { dolly: 0.7, duration: 3.35 }, CUES.heartFormation)
    .to(runtime.meteors, { value: 0.12, duration: 2.2 }, CUES.heartFormation + 0.8)
    .to(runtime.heartGlow, { value: 0.72, duration: 1.4 }, CUES.heartFormation + 1.3)

  timeline
    .addLabel('HEART_HOLD', CUES.heartHold)
    .call(() => onStage('HEART_HOLD'), undefined, CUES.heartHold)
    .to(
      runtime.heartGlow,
      { value: 1.22, duration: 0.68, yoyo: true, repeat: 3, ease: 'sine.inOut' },
      CUES.heartHold,
    )
    .to(runtime.camera, { dolly: 0.67, duration: 2.8, ease: 'sine.inOut' }, CUES.heartHold)

  timeline
    .addLabel('TREE_TRANSFORMATION', CUES.treeTransformation)
    .call(() => onStage('TREE_TRANSFORMATION'), undefined, CUES.treeTransformation)
    .to(runtime.tree, { value: 1, duration: 3.5, ease: 'power2.inOut' }, CUES.treeTransformation)
    .to(runtime.camera, { dolly: 1.02, duration: 3.5 }, CUES.treeTransformation)
    .to(runtime.rain, { value: 0, duration: 2.1 }, CUES.treeTransformation + 0.25)
    .to(runtime.meteors, { value: 0, duration: 2.2 }, CUES.treeTransformation)
    .to(runtime.heartGlow, { value: 0.54, duration: 1.8 }, CUES.treeTransformation + 0.6)

  timeline
    .addLabel('TREE_REVEAL', CUES.treeReveal)
    .call(() => onStage('TREE_REVEAL'), undefined, CUES.treeReveal)
    .to(runtime.treeGlow, { value: 0.88, duration: 1.7 }, CUES.treeReveal)
    .to(runtime.rings, { value: 1, duration: 1.85, ease: 'power2.out' }, CUES.treeReveal)
    .to(runtime.topStar, { value: 1, duration: 1.15, ease: 'back.out(1.4)' }, CUES.treeReveal + 0.08)
    .to(runtime.camera, { dolly: 1.045, duration: 2.6 }, CUES.treeReveal)

  timeline
    .addLabel('DECORATION', CUES.decoration)
    .call(() => onStage('DECORATION'), undefined, CUES.decoration)
    .to(runtime.gifts, { value: 1, duration: 1.75, ease: 'none' }, CUES.decoration)
    .to(runtime.gold, { value: 1, duration: 2.1 }, CUES.decoration + 0.15)
    .to(runtime.treeGlow, { value: 1.2, duration: 1.15, yoyo: true, repeat: 2 }, CUES.decoration + 0.2)
    .to(runtime.sideText, { value: 1, duration: 1.4, ease: 'power1.out' }, CUES.decoration + 1.6)
    .to(runtime.camera, { dolly: 1.075, duration: 4.7, ease: 'sine.inOut' }, CUES.decoration)

  timeline
    .addLabel('OUTRO', CUES.outro)
    .call(() => onStage('OUTRO'), undefined, CUES.outro)
    .to(runtime.outro, { value: 1, duration: 3.6, ease: 'power2.in' }, CUES.outro)
    .to(runtime.rings, { value: 0, duration: 2.1 }, CUES.outro + 0.2)
    .to(runtime.gifts, { value: 0, duration: 2.0 }, CUES.outro + 0.4)
    .to(runtime.gold, { value: 0, duration: 2.8 }, CUES.outro + 1.0)
    .to(runtime.sideText, { value: 0, duration: 1.8 }, CUES.outro)
    .to(runtime.topStar, { value: 0, duration: 2.8 }, CUES.outro + 0.8)
    .to(runtime.treeGlow, { value: 0, duration: 2.6 }, CUES.outro + 0.5)
    .to(runtime.particleOpacity, { value: 0.08, duration: 2.9 }, CUES.outro + 1.3)
    .to(runtime.camera, { dolly: 1.14, duration: 4.0, ease: 'sine.inOut' }, CUES.outro + 0.2)

  return timeline
}
