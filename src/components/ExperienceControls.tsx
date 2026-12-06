import { useState } from 'react'
import { experienceController } from '@/animation/ExperienceController'
import { ambientAudio } from '@/audio/AmbientAudio'
import { THEMES, type ThemeId } from '@/config/themes'
import { useAmbientAudio } from '@/hooks/useAmbientAudio'
import { useExperienceSnapshot } from '@/hooks/useExperienceSnapshot'
import { useThemeStore } from '@/hooks/useThemeStore'
import { shareExperience } from '@/lib/share'
import { themeStore } from '@/store/themeStore'

function PlayIcon({ paused }: { paused: boolean }) {
  return paused ? (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 5.2v13.6L19 12 8 5.2Z" fill="currentColor" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="7" y="5" width="3.4" height="14" rx="1" fill="currentColor" />
      <rect x="13.6" y="5" width="3.4" height="14" rx="1" fill="currentColor" />
    </svg>
  )
}

function ReplayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M5.5 9.2A7.4 7.4 0 1 1 5 13.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M4.4 4.8v4.9h4.9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ViewIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 4.5v3M12 16.5v3M4.5 12h3M16.5 12h3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle
        cx="12"
        cy="12"
        r="3.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  )
}

function SparkIcon({ enabled }: { enabled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 3.4 13.6 9l5.6 1.6-5.6 1.6L12 17.8l-1.6-5.6L4.8 10.6 10.4 9 12 3.4Z"
        fill="currentColor"
        opacity={enabled ? 1 : 0.45}
      />
      <circle cx="18.4" cy="5.4" r="1.1" fill="currentColor" opacity="0.7" />
    </svg>
  )
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 15V3.8m0 0L8.5 7.3M12 3.8l3.5 3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6 11.4v7.1c0 .8.7 1.5 1.5 1.5h9c.8 0 1.5-.7 1.5-1.5v-7.1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function PaletteIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 3.6a8.4 8.4 0 1 0 0 16.8h1.1a1.9 1.9 0 0 0 1.5-3.1 1.9 1.9 0 0 1 1.5-3.1h1.5a3.4 3.4 0 0 0 3.4-3.4A7.2 7.2 0 0 0 12 3.6Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="8.1" cy="9.2" r="1.15" fill="currentColor" />
      <circle cx="12.2" cy="7.1" r="1.15" fill="currentColor" />
      <circle cx="16.2" cy="8.9" r="1.15" fill="currentColor" />
      <circle cx="7.7" cy="13.9" r="1.15" fill="currentColor" />
    </svg>
  )
}

function SoundIcon({ enabled }: { enabled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M5.2 9.4h3.2l4-3.2v11.6l-4-3.2H5.2V9.4Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {enabled ? (
        <>
          <path
            d="M15.4 8.8a4.2 4.2 0 0 1 0 6.4M17.8 6.5a7.4 7.4 0 0 1 0 11"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      ) : (
        <path
          d="m16 9 4 4m0-4-4 4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
    </svg>
  )
}

export function ExperienceControls() {
  const { started, paused, finished, interactionEnabled } = useExperienceSnapshot()
  const { enabled: audioEnabled, volume } = useAmbientAudio()
  const activeTheme = useThemeStore()
  const [audioBusy, setAudioBusy] = useState(false)
  const [panelOpen, setPanelOpen] = useState(false)

  if (!started) return null

  const playLabel = finished ? '重新播放' : paused ? '继续播放' : '暂停播放'

  return (
    <>
    <div className="controls" role="group" aria-label="播放与场景控制">
      <button
        type="button"
        className="control-button"
        onClick={() => experienceController.togglePlayback()}
        aria-label={`${playLabel}（空格）`}
        title={playLabel}
        data-tooltip={playLabel}
      >
        <PlayIcon paused={paused || finished} />
      </button>

      <button
        type="button"
        className="control-button"
        onClick={() => experienceController.restart()}
        aria-label="重新播放（R）"
        title="重新播放"
        data-tooltip="重新播放"
      >
        <ReplayIcon />
      </button>

      <button
        type="button"
        className={`control-button ${interactionEnabled ? 'is-active' : ''}`}
        onClick={() => experienceController.toggleInteraction()}
        aria-label={interactionEnabled ? '关闭粒子交互' : '开启粒子交互'}
        aria-pressed={interactionEnabled}
        title={interactionEnabled ? '关闭粒子交互' : '开启粒子交互'}
        data-tooltip={interactionEnabled ? '关闭交互' : '开启交互'}
      >
        <SparkIcon enabled={interactionEnabled} />
      </button>

      <button
        type="button"
        className="control-button"
        onClick={() => experienceController.resetView()}
        aria-label="重置视角"
        title="重置视角"
        data-tooltip="重置视角"
      >
        <ViewIcon />
      </button>

      <button
        type="button"
        className="control-button"
        onClick={() => void shareExperience()}
        aria-label="分享链接"
        title="分享链接"
        data-tooltip="分享链接"
      >
        <ShareIcon />
      </button>

      <button
        type="button"
        className={`control-button ${audioEnabled ? 'is-active' : ''}`}
        onClick={async () => {
          if (audioBusy) return
          setAudioBusy(true)
          try {
            await ambientAudio.toggle()
          } finally {
            setAudioBusy(false)
          }
        }}
        aria-label={audioEnabled ? '关闭声音' : '开启声音'}
        aria-pressed={audioEnabled}
        title={audioEnabled ? '关闭声音' : '开启声音'}
        data-tooltip={audioEnabled ? '关闭声音' : '开启声音'}
        disabled={audioBusy}
      >
        <SoundIcon enabled={audioEnabled} />
      </button>

      <button
        type="button"
        className={`control-button ${panelOpen ? 'is-active' : ''}`}
        onClick={() => setPanelOpen((open) => !open)}
        aria-label="主题与音量"
        aria-expanded={panelOpen}
        aria-controls="scene-settings"
        title="主题与音量"
        data-tooltip="主题"
      >
        <PaletteIcon />
      </button>
    </div>

    {panelOpen ? (
      <div
        id="scene-settings"
        className="scene-settings"
        role="dialog"
        aria-label="主题与音量"
      >
        <div className="scene-settings-head">
          <span>场景设置</span>
          <button
            type="button"
            className="scene-settings-close"
            onClick={() => setPanelOpen(false)}
            aria-label="关闭场景设置"
          >
            ×
          </button>
        </div>

        <p className="scene-settings-label">主题</p>
        <div className="theme-list">
          {THEMES.map((theme) => (
            <button
              key={theme.id}
              type="button"
              className={`theme-option ${activeTheme === theme.id ? 'is-active' : ''}`}
              onClick={() => themeStore.select(theme.id as ThemeId)}
              aria-pressed={activeTheme === theme.id}
              data-theme-id={theme.id}
            >
              <span
                className="theme-swatch"
                style={{ background: theme.swatch }}
                aria-hidden="true"
              />
              <span className="theme-copy">
                <span className="theme-name">{theme.label}</span>
                <span className="theme-caption">{theme.caption}</span>
              </span>
            </button>
          ))}
        </div>

        <p className="scene-settings-label">音量</p>
        <div className="scene-volume">
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={Math.round(volume * 100)}
            onChange={(event) =>
              ambientAudio.setVolume(Number(event.target.value) / 100)
            }
            aria-label="音量"
            disabled={!audioEnabled}
          />
          <span>{Math.round(volume * 100)}%</span>
        </div>
        <p className="scene-settings-note">
          {audioEnabled
            ? '频谱正驱动粒子呼吸、树体与星光闪烁。'
            : '开启声音后，粒子会随氛围音乐呼吸。'}
        </p>
      </div>
    ) : null}
    </>
  )
}
