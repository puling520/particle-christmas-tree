export const SHARE_EVENT = 'particle-christmas:share-feedback'

const SHARE_TITLE = '为你点亮一棵圣诞树'
const SHARE_TEXT = '一棵由星光组成的圣诞树，愿你今夜被温柔照亮。'

export function getShareUrl() {
  const url = new URL(window.location.href)
  url.search = ''
  url.hash = ''
  return url.toString()
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Fallback for browsers that deny the async clipboard API.
    try {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      textarea.style.pointerEvents = 'none'
      document.body.appendChild(textarea)
      textarea.select()
      const copied = document.execCommand('copy')
      textarea.remove()
      return copied
    } catch {
      return false
    }
  }
}

export function announce(message: string) {
  window.dispatchEvent(new CustomEvent(SHARE_EVENT, { detail: message }))
}

/**
 * Mobile gets the native share sheet where it is useful; desktop copies a
 * clean canonical URL. Every action is non-destructive and does not affect the
 * animation timeline.
 */
export async function shareExperience() {
  const url = getShareUrl()
  const canNativeShare =
    typeof navigator.share === 'function' &&
    window.matchMedia('(pointer: coarse)').matches

  if (canNativeShare) {
    try {
      await navigator.share({
        title: SHARE_TITLE,
        text: SHARE_TEXT,
        url,
      })
      announce('谢谢分享')
      return
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
    }
  }

  const copied = await copyText(url)
  announce(copied ? '链接已复制' : '复制失败，请从地址栏复制链接')
}
