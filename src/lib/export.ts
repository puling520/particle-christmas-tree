import { THEMES } from '@/config/themes'
import { announce } from '@/lib/share'
import { personalizationStore } from '@/store/personalizationStore'
import { themeStore } from '@/store/themeStore'
import { wishStore } from '@/store/wishStore'

const dateStamp = () => {
  const now = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`
}

const accentFor = (id: string) =>
  THEMES.find((theme) => theme.id === id)?.accent ?? '#d8ecff'

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 4_000)
}

function getSceneCanvas(): HTMLCanvasElement {
  const canvas = document.querySelector<HTMLCanvasElement>(
    '.webgl-layer canvas',
  )
  if (!canvas) throw new Error('场景还没有准备好')
  return canvas
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('无法生成图片'))
    }, 'image/png')
  })
}

export async function exportPng() {
  try {
    const canvas = getSceneCanvas()
    const blob = await canvasToBlob(canvas)
    downloadBlob(
      blob,
      `particle-christmas-${themeStore.getSnapshot()}-${dateStamp()}.png`,
    )
    announce('PNG 已保存')
  } catch (error) {
    announce(error instanceof Error ? error.message : 'PNG 导出失败')
  }
}

export function supportsWebM() {
  return (
    typeof window !== 'undefined' &&
    typeof MediaRecorder !== 'undefined' &&
    typeof HTMLCanvasElement.prototype.captureStream === 'function'
  )
}

/**
 * Records whatever is currently on the WebGL canvas, including post-processing.
 * The canvas already owns its animation loop, so no scene changes are made.
 */
export async function exportWebM(seconds = 6): Promise<boolean> {
  if (!supportsWebM()) {
    announce('当前浏览器不支持 WebM 录制')
    return false
  }

  try {
    const canvas = getSceneCanvas()
    const stream = canvas.captureStream(30)
    const candidates = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ]
    const mimeType = candidates.find((type) => MediaRecorder.isTypeSupported(type))
    if (!mimeType) {
      announce('当前浏览器没有可用的 WebM 编码器')
      return false
    }

    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 6_000_000,
    })
    const chunks: BlobPart[] = []

    await new Promise<void>((resolve, reject) => {
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data)
      }
      recorder.onerror = () => reject(new Error('录制中断'))
      recorder.onstop = () => resolve()
      recorder.start(250)
      announce(`正在录制 ${seconds} 秒…`)
      window.setTimeout(() => {
        if (recorder.state !== 'inactive') recorder.stop()
      }, seconds * 1000)
    })

    stream.getTracks().forEach((track) => track.stop())
    if (chunks.length === 0) {
      announce('没有录到画面，请重试')
      return false
    }

    downloadBlob(
      new Blob(chunks, { type: mimeType }),
      `particle-christmas-${themeStore.getSnapshot()}-${dateStamp()}.webm`,
    )
    announce('WebM 已保存')
    return true
  } catch (error) {
    announce(error instanceof Error ? error.message : 'WebM 录制失败')
    return false
  }
}

function wrapText(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = []
  let line = ''
  for (const char of text) {
    const next = line + char
    if (context.measureText(next).width > maxWidth && line) {
      lines.push(line)
      line = char
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines
}

/**
 * Composes the live canvas, the chosen theme, the visitor's blessing and their
 * wish into a downloadable 1200×630 share card.
 */
export async function exportShareCard() {
  try {
    const scene = getSceneCanvas()
    const width = 1200
    const height = 630
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) throw new Error('无法创建贺卡画布')

    await document.fonts?.ready

    const themeId = themeStore.getSnapshot()
    const accent = accentFor(themeId)
    const { blessing, signature } = personalizationStore.getSnapshot()
    const { name, wish } = wishStore.getSnapshot()

    // Cover-fit the live scene.
    const scale = Math.max(width / scene.width, height / scene.height)
    const sourceWidth = width / scale
    const sourceHeight = height / scale
    const sourceX = (scene.width - sourceWidth) / 2
    const sourceY = (scene.height - sourceHeight) / 2
    context.drawImage(
      scene,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      0,
      0,
      width,
      height,
    )

    const topShade = context.createLinearGradient(0, 0, 0, height)
    topShade.addColorStop(0, 'rgba(0, 4, 12, 0.42)')
    topShade.addColorStop(0.42, 'rgba(0, 4, 12, 0.05)')
    topShade.addColorStop(0.66, 'rgba(0, 4, 12, 0.62)')
    topShade.addColorStop(1, 'rgba(0, 3, 10, 0.94)')
    context.fillStyle = topShade
    context.fillRect(0, 0, width, height)

    context.strokeStyle = accent
    context.globalAlpha = 0.5
    context.lineWidth = 1
    context.beginPath()
    context.moveTo(58, 66)
    context.lineTo(152, 66)
    context.stroke()
    context.globalAlpha = 1

    context.fillStyle = 'rgba(224, 240, 255, 0.62)'
    context.font = '300 15px "Helvetica Neue", Arial, sans-serif'
    context.fillText('A WISH IN THE STARS', 58, 54)

    context.fillStyle = accent
    context.font = '400 15px "Helvetica Neue", Arial, sans-serif'
    context.fillText(`PARTICLE CHRISTMAS · ${themeId.toUpperCase()}`, 58, 94)

    context.fillStyle = '#f6fbff'
    context.font = '400 68px "Great Vibes", "Segoe Script", cursive'
    context.fillText('Merry Christmas', 54, 484)

    context.fillStyle = 'rgba(226, 242, 255, 0.86)'
    context.font =
      '300 25px "Noto Serif SC", "Songti SC", "STSong", "SimSun", serif'
    const blessingLines = wrapText(context, blessing, 760)
    blessingLines.slice(0, 2).forEach((line, index) => {
      context.fillText(line, 58, 528 + index * 36)
    })

    if (signature.trim()) {
      context.textAlign = 'right'
      context.fillStyle = 'rgba(255, 236, 206, 0.65)'
      context.font =
        '300 18px "Noto Serif SC", "Songti SC", "STSong", "SimSun", serif'
      context.fillText(`— ${signature.trim()}`, width - 58, 552)
      context.textAlign = 'left'
    }

    if (wish.trim()) {
      context.fillStyle = 'rgba(255, 226, 172, 0.82)'
      context.font =
        '300 17px "Noto Serif SC", "Songti SC", "STSong", "SimSun", serif'
      const label = `「${wish.trim()}」${name.trim() ? ` · ${name.trim()}` : ''}`
      context.fillText(wrapText(context, label, 900)[0] ?? label, 58, 596)
    }

    context.textAlign = 'right'
    context.fillStyle = 'rgba(200, 222, 250, 0.4)'
    context.font = '300 14px "Helvetica Neue", Arial, sans-serif'
    context.fillText(dateStamp(), width - 58, 596)
    context.textAlign = 'left'

    const blob = await canvasToBlob(canvas)
    downloadBlob(blob, `particle-christmas-card-${dateStamp()}.png`)
    announce('分享贺卡已保存')
  } catch (error) {
    announce(error instanceof Error ? error.message : '贺卡生成失败')
  }
}
