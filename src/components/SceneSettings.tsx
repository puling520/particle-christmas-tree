import { useRef, useState } from 'react'
import { THEMES, type ThemeId } from '@/config/themes'
import { useAmbientAudio } from '@/hooks/useAmbientAudio'
import { usePersonalization } from '@/hooks/usePersonalization'
import { useThemeStore } from '@/hooks/useThemeStore'
import {
  exportPng,
  exportShareCard,
  exportWebM,
  supportsWebM,
} from '@/lib/export'
import { preparePhoto } from '@/lib/image'
import { announce } from '@/lib/share'
import { ambientAudio } from '@/audio/AmbientAudio'
import { personalizationStore } from '@/store/personalizationStore'
import { themeStore } from '@/store/themeStore'

export function SceneSettings({ onClose }: { onClose: () => void }) {
  const activeTheme = useThemeStore()
  const { enabled: audioEnabled, volume } = useAmbientAudio()
  const { blessing, signature, photo } = usePersonalization()
  const [photoBusy, setPhotoBusy] = useState(false)
  const [pngBusy, setPngBusy] = useState(false)
  const [webmBusy, setWebmBusy] = useState(false)
  const [cardBusy, setCardBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handlePhoto = async (file: File | undefined) => {
    if (!file || photoBusy) return
    setPhotoBusy(true)
    try {
      const dataUrl = await preparePhoto(file)
      personalizationStore.setPhoto(dataUrl)
      announce('照片已加入场景')
    } catch (error) {
      announce(error instanceof Error ? error.message : '图片处理失败')
    } finally {
      setPhotoBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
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
          onClick={onClose}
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

      <p className="scene-settings-label">照片球</p>
      <div className="scene-photo-row">
        {photo ? (
          <img className="scene-photo-preview" src={photo} alt="已上传的照片" />
        ) : (
          <span className="scene-photo-empty" aria-hidden="true">
            ✦
          </span>
        )}
        <div className="scene-photo-actions">
          <button
            type="button"
            className="scene-chip"
            onClick={() => fileRef.current?.click()}
            disabled={photoBusy}
          >
            {photoBusy ? '处理中…' : photo ? '替换照片' : '上传照片'}
          </button>
          {photo ? (
            <button
              type="button"
              className="scene-chip is-quiet"
              onClick={() => {
                personalizationStore.setPhoto(null)
                announce('照片球已移除')
              }}
            >
              移除
            </button>
          ) : null}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="sr-only"
          aria-label="选择照片"
          onChange={(event) => void handlePhoto(event.target.files?.[0])}
        />
      </div>
      <p className="scene-settings-note">
        图片只在本机压缩并保存，不会上传到服务器。
      </p>

      <p className="scene-settings-label">祝福与署名</p>
      <label className="scene-field">
        <span>祝福</span>
        <input
          type="text"
          value={blessing}
          maxLength={48}
          placeholder="愿你的每一个愿望，都被星光温柔听见"
          onChange={(event) =>
            personalizationStore.setBlessing(event.target.value)
          }
        />
      </label>
      <label className="scene-field">
        <span>署名</span>
        <input
          type="text"
          value={signature}
          maxLength={20}
          placeholder="例如：WQ"
          onChange={(event) =>
            personalizationStore.setSignature(event.target.value)
          }
        />
      </label>

      <button
        type="button"
        className="scene-reset"
        onClick={() => {
          personalizationStore.resetText()
          announce('祝福已恢复默认')
        }}
      >
        恢复默认祝福
      </button>

      <p className="scene-settings-label">保存这一刻</p>
      <div className="scene-export">
        <button
          type="button"
          className="scene-chip"
          disabled={pngBusy}
          onClick={async () => {
            if (pngBusy) return
            setPngBusy(true)
            await exportPng()
            setPngBusy(false)
          }}
        >
          {pngBusy ? '生成中…' : '保存 PNG'}
        </button>
        <button
          type="button"
          className="scene-chip"
          disabled={cardBusy}
          onClick={async () => {
            if (cardBusy) return
            setCardBusy(true)
            await exportShareCard()
            setCardBusy(false)
          }}
        >
          {cardBusy ? '生成中…' : '分享贺卡'}
        </button>
        <button
          type="button"
          className="scene-chip"
          disabled={webmBusy || !supportsWebM()}
          title={supportsWebM() ? undefined : '当前浏览器不支持 WebM 录制'}
          onClick={async () => {
            if (webmBusy) return
            setWebmBusy(true)
            await exportWebM(6)
            setWebmBusy(false)
          }}
        >
          {webmBusy ? '录制中…' : '录 6 秒 WebM'}
        </button>
      </div>
    </div>
  )
}
