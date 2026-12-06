import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import gsap from 'gsap'
import { experienceController } from '@/animation/ExperienceController'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { ExperienceControls } from '@/components/ExperienceControls'
import { LoadingOverlay } from '@/components/LoadingOverlay'
import { ShareToast } from '@/components/ShareToast'
import { WebGLFallback } from '@/components/WebGLFallback'
import { WishAutoPrompt } from '@/components/WishAutoPrompt'
import { WishBanner } from '@/components/WishBanner'
import { WishPanel } from '@/components/WishPanel'
import { getDeviceProfile } from '@/config/experience'
import { useExperienceSnapshot } from '@/hooks/useExperienceSnapshot'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useWishStore } from '@/hooks/useWishStore'
import { shareExperience } from '@/lib/share'
import { supportsWebGL2 } from '@/lib/webgl'
import { wishStore } from '@/store/wishStore'
import { Experience } from '@/scene/Experience'
import { runtime } from '@/scene/runtime'

function StartScreen() {
  const { started } = useExperienceSnapshot()

  return (
    <button
      type="button"
      className={`start-screen ${started ? 'is-hidden' : ''}`}
      onClick={() => experienceController.start()}
      aria-hidden={started}
      tabIndex={started ? -1 : 0}
    >
      <span className="start-orb" aria-hidden="true" />
      <span className="start-eyebrow">A CHRISTMAS WISH</span>
      <span className="start-title">为你点亮一棵圣诞树</span>
      <span className="start-subtitle">
        轻触任意处开始 · 右上角可开启声音
      </span>
    </button>
  )
}

function UiOverlay() {
  const { stage, finished, started, paused } = useExperienceSnapshot()
  const { panelOpen, submitted } = useWishStore()
  const decorationRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLButtonElement>(null)
  const outroRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const isDecoration = stage === 'DECORATION'
    const isOutro = stage === 'OUTRO'
    const showHint = isDecoration && !submitted

    gsap.killTweensOf([decorationRef.current, hintRef.current, outroRef.current])

    gsap.to(decorationRef.current, {
      autoAlpha: isDecoration ? 1 : 0,
      y: isDecoration ? 0 : 12,
      duration: isDecoration ? 1.25 : 0.9,
      delay: isDecoration ? 0.45 : isOutro ? 1.2 : 0,
      ease: 'power2.out',
      overwrite: 'auto',
    })

    gsap.to(hintRef.current, {
      autoAlpha: showHint ? 1 : 0,
      duration: 0.8,
      delay: showHint ? 1.3 : 0,
      ease: 'power1.out',
      overwrite: 'auto',
    })

    gsap.to(outroRef.current, {
      autoAlpha: isOutro ? 1 : 0,
      y: isOutro ? 0 : 16,
      duration: isOutro ? 1.5 : 0.7,
      delay: isOutro ? 2.25 : 0,
      ease: 'power2.out',
      overwrite: 'auto',
    })
  }, [stage, submitted])

  return (
    <div className="ui-layer">
      <div className="sr-only" aria-live="polite">
        WQ 圣诞快乐，天天开心。愿你的每一个愿望，都被星光温柔听见。
      </div>

      <button
        ref={hintRef}
        type="button"
        className="wish-hint"
        onClick={() => wishStore.openPanel()}
      >
        <span className="wish-hint-star">✦</span>
        轻触圣诞树 · 许一个愿望
      </button>

      {started && paused && !finished && !panelOpen ? (
        <div className="pause-badge" role="status">
          已暂停 <span>按空格继续</span>
        </div>
      ) : null}

      <div ref={decorationRef} className="decoration-copy">
        <p className="merry-christmas">Merry Christmas</p>
        <p className="merry-sub">愿你的每一个愿望，都被星光温柔听见</p>
      </div>

      <div ref={outroRef} className="outro-copy">
        <p className="outro-title">愿望会被星星听见</p>
        <p className="outro-script">Merry Christmas &amp; Happy New Year</p>
        <p className="outro-note">愿这棵由光组成的树，陪你度过温柔的冬夜。</p>
        <div className="outro-actions">
          <button
            type="button"
            className="replay-button"
            style={{ pointerEvents: finished ? 'auto' : 'none' }}
            onClick={() => experienceController.restart()}
          >
            再看一次
            <span aria-hidden="true">↻</span>
          </button>
          <button
            type="button"
            className="replay-button share-action"
            onClick={() => void shareExperience()}
          >
            分享这一刻
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const profile = useMemo(() => getDeviceProfile(), [])
  const webglSupported = useMemo(() => supportsWebGL2(), [])
  const reducedMotion = useReducedMotion()
  const { stage, started, paused, interactionEnabled } = useExperienceSnapshot()
  const [sceneReady, setSceneReady] = useState(false)
  const onReady = useCallback(() => setSceneReady(true), [])

  useLayoutEffect(() => {
    runtime.reducedMotion = reducedMotion
    runtime.motionScale.value = reducedMotion ? 0.18 : 1
  }, [reducedMotion])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const speed = Number(params.get('speed') ?? '1')
    if (Number.isFinite(speed)) {
      experienceController.setSpeed(speed)
    }

    if (import.meta.env.DEV) {
      ;(window as Window & { __CHRISTMAS_TREE__?: typeof experienceController })
        .__CHRISTMAS_TREE__ = experienceController
    }

    if (params.get('autostart') === '1') {
      experienceController.start()
    }
  }, [])

  useEffect(() => {
    if (!started) return

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (
        target &&
        ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(target.tagName)
      ) {
        return
      }
      if (event.code === 'Space') {
        event.preventDefault()
        experienceController.togglePlayback()
      } else if (event.key.toLowerCase() === 'r') {
        experienceController.restart()
      } else if (event.key.toLowerCase() === 'c') {
        experienceController.resetView()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [started])

  if (!webglSupported) {
    return <WebGLFallback reason="unsupported" />
  }

  return (
    <main
      className="experience"
      aria-label="Particle Christmas Tree，实时粒子圣诞树体验"
      data-stage={stage}
      data-started={started}
      data-paused={paused}
      data-interaction={interactionEnabled}
      data-reduced-motion={reducedMotion}
      data-ready={sceneReady}
      data-device={profile.isMobile ? 'mobile' : 'desktop'}
    >
      <ErrorBoundary fallback={<WebGLFallback reason="error" />}>
        <Experience
          profile={profile}
          reducedMotion={reducedMotion}
          onReady={onReady}
        />
        <UiOverlay />
        <WishAutoPrompt />
        <WishBanner />
        <StartScreen />
        <ExperienceControls />
        <ShareToast />
        <WishPanel />
        <LoadingOverlay ready={sceneReady} />
      </ErrorBoundary>
    </main>
  )
}
