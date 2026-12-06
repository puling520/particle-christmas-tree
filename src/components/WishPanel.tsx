import { useEffect, useRef, useState } from 'react'
import { experienceController } from '@/animation/ExperienceController'
import { useWishStore } from '@/hooks/useWishStore'
import { wishStore } from '@/store/wishStore'

function WishForm({
  initialName,
  initialWish,
}: {
  initialName: string
  initialWish: string
}) {
  const [draftName, setDraftName] = useState(initialName)
  const [draftWish, setDraftWish] = useState(initialWish)
  const inputRef = useRef<HTMLInputElement>(null)
  const lastPointer = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus())
    return () => window.cancelAnimationFrame(frame)
  }, [])

  return (
    <form
      className="wish-panel"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wish-panel-title"
      onPointerDown={(event) => {
        lastPointer.current = { x: event.clientX, y: event.clientY }
      }}
      onSubmit={(event) => {
        event.preventDefault()
        const cleanName = draftName.trim()
        const cleanWish = draftWish.trim()
        if (!cleanName || !cleanWish) return
        const pointer = lastPointer.current ?? {
          x: window.innerWidth / 2,
          y: window.innerHeight * 0.62,
        }
        const ndcX = (pointer.x / window.innerWidth) * 2 - 1
        const ndcY = -((pointer.y / window.innerHeight) * 2 - 1)
        wishStore.submit(cleanName, cleanWish, ndcX, ndcY)
        experienceController.triggerWishGlow()
      }}
    >
      <button
        type="button"
        className="wish-close"
        aria-label="关闭愿望输入框"
        onClick={() => wishStore.closePanel()}
      >
        ×
      </button>

      <p className="wish-eyebrow">A WISH TO THE STARS</p>
      <h2 id="wish-panel-title" className="wish-title">
        把你的愿望寄给星星
      </h2>
      <p className="wish-subtitle">
        写下名字和愿望，填完后点击「寄给星星」，动画会继续。
      </p>

      <label className="wish-field">
        <span>你的名字</span>
        <input
          ref={inputRef}
          type="text"
          value={draftName}
          maxLength={18}
          placeholder="例如：小满"
          autoComplete="nickname"
          onChange={(event) => setDraftName(event.target.value)}
          required
        />
      </label>

      <label className="wish-field">
        <span>你的愿望</span>
        <textarea
          value={draftWish}
          maxLength={72}
          rows={3}
          placeholder="例如：愿我爱的人平安喜乐，岁岁常相见。"
          onChange={(event) => setDraftWish(event.target.value)}
          required
        />
        <small>{draftWish.length} / 72</small>
      </label>

      <p className="wish-privacy">只保存在这台设备，不会上传到服务器。</p>

      <div className="wish-actions">
        <button
          type="button"
          className="wish-skip"
          onClick={() => wishStore.closePanel()}
        >
          先不写
        </button>
        <button type="submit" className="wish-submit">
          寄给星星 <span aria-hidden="true">✦</span>
        </button>
      </div>
    </form>
  )
}

export function WishPanel() {
  const { panelOpen, name, wish } = useWishStore()
  const resumeOnClose = useRef(false)
  const wasOpen = useRef(false)

  useEffect(() => {
    if (panelOpen) {
      const snapshot = experienceController.getSnapshot()
      resumeOnClose.current = !snapshot.paused && !snapshot.finished
      if (!snapshot.paused && !snapshot.finished) {
        experienceController.pause()
      }
    } else if (wasOpen.current && resumeOnClose.current) {
      experienceController.resume()
      resumeOnClose.current = false
    }
    wasOpen.current = panelOpen
  }, [panelOpen])

  useEffect(() => {
    if (!panelOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') wishStore.closePanel()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [panelOpen])

  if (!panelOpen) return null

  return (
    <div
      className="wish-backdrop"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) wishStore.closePanel()
      }}
    >
      <WishForm initialName={name} initialWish={wish} />
    </div>
  )
}
