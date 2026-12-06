const MAX_SOURCE_BYTES = 14 * 1024 * 1024
const MAX_EDGE = 900

export class PhotoError extends Error {}

/**
 * Downscales a local photo before it ever touches storage. Nothing is uploaded:
 * the image is decoded, drawn to an offscreen canvas and re-encoded as JPEG.
 */
export async function preparePhoto(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new PhotoError('请选择 JPG、PNG 或 WebP 图片')
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new PhotoError('图片超过 14MB，请先压缩')
  }

  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) throw new PhotoError('无法读取这张图片，请换一张试试')

  try {
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))

    const context = canvas.getContext('2d')
    if (!context) throw new PhotoError('浏览器无法处理这张图片')

    context.fillStyle = '#050a14'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)

    const dataUrl = canvas.toDataURL('image/jpeg', 0.84)
    if (dataUrl.length > 1_600_000) {
      throw new PhotoError('处理后的图片仍然过大，请换一张')
    }
    return dataUrl
  } finally {
    bitmap.close()
  }
}
