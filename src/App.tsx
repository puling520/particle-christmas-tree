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
import { FormDock } from '@/components/FormDock'
import { LoadingOverlay } from '@/components/LoadingOverlay'
import { ShareToast } from '@/components/ShareToast'
import { StarHotspot } from '@/components/StarHotspot'
import { WebGLFallback } from '@/components/WebGLFallback'
import { WishBanner } from '@/components/WishBanner'
import { WishPanel } from '@/components/WishPanel'
import { WishReadCard } from '@/components/WishReadCard'
import { WishStarButton } from '@/components/WishStarButton'
import { getDeviceProfile } from '@/config/experience'
import { useExperienceSnapshot } from '@/hooks/useExperienceSnapshot'
import { useFormStore } from '@/hooks/useFormStore'
import { usePersonalization } from '@/hooks/usePersonalization'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useWishStore } from '@/hooks/useWishStore'
import { shareExperience } from '@/lib/share'
import { supportsWebGL2 } from '@/lib/webgl'
import { DEFAULT_BLESSING } from '@/store/personalizationStore'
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
  const { explore } = useFormStore()
  const { blessing, signature } = usePersonalization()
  const shownBlessing = blessing.trim() || DEFAULT_BLESSING
  const decorationRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLButtonElement>(null)
  const outroRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const isDecoration = stage === 'DECORATION'
    const isOutro = stage === 'OUTRO'
    const showDecoration = isDecoration && !explore
    const showOutro = isOutro && !explore
    const showHint = isDecoration && !submitted && !explore

    gsap.killTweensOf([decorationRef.current, hintRef.current, outroRef.current])

    gsap.to(decorationRef.current, {
      autoAlpha: showDecoration ? 1 : 0,
      y: showDecoration ? 0 : 12,
      duration: showDecoration ? 1.25 : 0.9,
      delay: showDecoration ? 0.45 : isOutro ? 1.2 : 0,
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
      autoAlpha: showOutro ? 1 : 0,
      y: showOutro ? 0 : 16,
      duration: showOutro ? 1.5 : 0.7,
      delay: showOutro ? 2.25 : 0,
      ease: 'power2.out',
      overwrite: 'auto',
    })
  }, [explore, stage, submitted])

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
        轻触树顶星光 · 许一个愿望
      </button>

      {started && paused && !finished && !panelOpen && !explore ? (
        <div className="pause-badge" role="status">
          已暂停 <span>按空格继续</span>
        </div>
      ) : null}

      <div ref={decorationRef} className="decoration-copy">
        <p className="merry-christmas">Merry Christmas</p>
        <p className="merry-sub">{shownBlessing}</p>
      </div>

      <div ref={outroRef} className="outro-copy">
        <p className="outro-title">愿望会被星星听见</p>
        <p className="outro-script">Merry Christmas &amp; Happy New Year</p>
        <p className="outro-note">{shownBlessing}</p>
        {signature.trim() ? (
          <p className="outro-signature">— {signature.trim()}</p>
        ) : null}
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
        <StarHotspot />
        <WishStarButton />
        <WishBanner />
        <StartScreen />
        <ExperienceControls />
        <FormDock />
        <ShareToast />
        <WishPanel />
        <WishReadCard />
        <LoadingOverlay ready={sceneReady} />
      </ErrorBoundary>
    </main>
  )
}
