import { mulberry32 } from '@/lib/random'

interface TextPointData {
  positions: Float32Array
  count: number
  width: number
}

/**
 * Rasterises a short label once into a canvas, then samples its filled pixels.
 * The result is a tiny point cloud that can be animated on the GPU.
 */
export function sampleTextPoints(
  text: string,
  targetHeight: number,
  maxPoints = 1300,
): TextPointData {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 256
  const context = canvas.getContext('2d', { willReadFrequently: true })

  if (!context) {
    return { positions: new Float32Array(0), count: 0, width: 0 }
  }

  context.clearRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = '#ffffff'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.font =
    '600 130px "Microsoft YaHei", "Noto Sans SC", "PingFang SC", sans-serif'
  context.fillText(text, canvas.width / 2, canvas.height / 2)

  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
  const candidates: Array<[number, number]> = []
  const stride = 3

  let minX = Number.POSITIVE_INFINITY
  let maxX = Number.NEGATIVE_INFINITY
  let minY = Number.POSITIVE_INFINITY
  let maxY = Number.NEGATIVE_INFINITY

  for (let y = 0; y < canvas.height; y += stride) {
    for (let x = 0; x < canvas.width; x += stride) {
      const alpha = pixels[(y * canvas.width + x) * 4 + 3]
      if (alpha > 110) {
        candidates.push([x, y])
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }

  if (candidates.length === 0) {
    return { positions: new Float32Array(0), count: 0, width: 0 }
  }

  const random = mulberry32(text.length * 431 + candidates.length)
  const selected =
    candidates.length <= maxPoints
      ? candidates
      : Array.from({ length: maxPoints }, () => {
          const index = Math.floor(random() * candidates.length)
          return candidates[index]
        })

  const pixelsHeight = Math.max(1, maxY - minY)
  const pixelsWidth = maxX - minX
  const scale = targetHeight / pixelsHeight
  const centerX = (minX + maxX) * 0.5
  const centerY = (minY + maxY) * 0.5
  const positions = new Float32Array(selected.length * 3)

  for (let i = 0; i < selected.length; i += 1) {
    const [x, y] = selected[i]
    const i3 = i * 3
    positions[i3] = (x - centerX) * scale + (random() - 0.5) * 0.006
    positions[i3 + 1] = -(y - centerY) * scale + (random() - 0.5) * 0.006
    positions[i3 + 2] = (random() - 0.5) * 0.035
  }

  return {
    positions,
    count: selected.length,
    width: pixelsWidth * scale,
  }
}
