import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

declare global {
  interface Window {
    __CHRISTMAS_TREE__: {
      start: () => void
      restart: () => void
      setSpeed: (speed: number) => void
      seek: (seconds: number) => void
      getSnapshot: () => {
        stage: string
        started: boolean
        finished: boolean
        paused: boolean
        interactionEnabled: boolean
      }
      getView: () => { yaw: number; pitch: number; zoom: number }
      getAudioLevels: () => {
        low: number
        mid: number
        high: number
        energy: number
        peak: number
      }
    }
  }
}

const collectPageErrors = (page: Page) => {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  return errors
}

async function openExperience(page: Page) {
  await page.goto('/')
  await expect(page.locator('main')).toHaveAttribute('data-ready', 'true', {
    timeout: 20_000,
  })
  await expect(page.locator('.start-screen')).toBeVisible()
}

test('opening screen begins the seven-act animation', async ({ page }) => {
  const errors = collectPageErrors(page)
  await openExperience(page)
  await expect(page.getByText('为你点亮一棵圣诞树')).toBeVisible()

  await page.locator('.start-screen').click()
  await page.evaluate(() => window.__CHRISTMAS_TREE__.setSpeed(3))

  await expect(page.locator('main')).toHaveAttribute('data-started', 'true')
  await expect(page.locator('main')).toHaveAttribute(
    'data-stage',
    'HEART_FORMATION',
    { timeout: 5_000 },
  )
  await expect(page.locator('.start-screen')).toHaveClass(/is-hidden/)

  expect(errors).toEqual([])
})

test('all acts play through to the blessing and replay', async ({ page }, testInfo) => {
  const errors = collectPageErrors(page)
  await openExperience(page)
  await page.locator('.start-screen').click()
  await page.evaluate(() => window.__CHRISTMAS_TREE__.setSpeed(3))

  const main = page.locator('main')
  await expect(main).toHaveAttribute('data-stage', 'HEART_FORMATION', {
    timeout: 5_000,
  })
  await expect(main).toHaveAttribute('data-stage', 'HEART_HOLD', {
    timeout: 5_000,
  })
  await expect(main).toHaveAttribute('data-stage', 'TREE_TRANSFORMATION', {
    timeout: 6_000,
  })
  await expect(main).toHaveAttribute('data-stage', 'TREE_REVEAL', {
    timeout: 6_000,
  })
  await expect(main).toHaveAttribute('data-stage', 'DECORATION', {
    timeout: 6_000,
  })
  await expect(page.locator('.merry-christmas')).toBeVisible()

  await expect(main).toHaveAttribute('data-stage', 'OUTRO', {
    timeout: 8_000,
  })
  await expect(page.locator('.outro-copy')).toBeVisible({ timeout: 8_000 })
  await page.waitForTimeout(1_700)
  await expect(page.getByRole('button', { name: /再看一次/ })).toBeVisible()
  const endingShot = testInfo.outputPath('ending.png')
  await page.screenshot({ path: endingShot })
  await testInfo.attach('ending', { path: endingShot, contentType: 'image/png' })

  await page.getByRole('button', { name: /再看一次/ }).click()
  await expect(main).toHaveAttribute('data-stage', 'INTRO', { timeout: 3_000 })

  expect(errors).toEqual([])
})

test('writes a wish, pauses while typing, and sends it to the stars', async ({ page }) => {
  const errors = collectPageErrors(page)
  await openExperience(page)
  await page.locator('.start-screen').click()
  await page.evaluate(() => window.__CHRISTMAS_TREE__.setSpeed(2))

  const main = page.locator('main')
  await expect(main).toHaveAttribute('data-stage', 'DECORATION', {
    timeout: 15_000,
  })

  // The top star is the primary wish trigger.
  await page.getByRole('button', { name: '点击树顶星星许愿' }).click()
  const panel = page.locator('.wish-panel')
  await expect(panel).toBeVisible({ timeout: 5_000 })
  await expect(main).toHaveAttribute('data-paused', 'true')

  await panel.locator('input[type=text]').fill('小满')
  await panel.locator('textarea').fill('愿我爱的人平安喜乐，岁岁常相见。')
  await page.getByRole('button', { name: /寄给星星/ }).click()

  await expect(panel).toHaveCount(0)
  await expect(main).toHaveAttribute('data-paused', 'false')
  await page.waitForTimeout(2_400)
  const banner = page.locator('.wish-banner')
  await expect(banner).toBeVisible()
  await expect(banner).toContainText('小满 的愿望')
  await expect(banner).toContainText('愿我爱的人平安喜乐，岁岁常相见。')

  const wishStar = page.locator('.wish-star-hotspot')
  await expect(wishStar).toHaveCSS('pointer-events', 'auto', {
    timeout: 5_000,
  })
  const starBox = await wishStar.boundingBox()
  expect(starBox).not.toBeNull()
  if (starBox) {
    await page.mouse.click(starBox.x + starBox.width / 2, starBox.y + starBox.height / 2)
  }
  const readCard = page.locator('.wish-read-card')
  await expect(readCard).toBeVisible()
  await expect(readCard).toContainText('小满 的愿望')
  await readCard.getByRole('button', { name: '关闭' }).click()
  await expect(readCard).toHaveCount(0)

  expect(errors).toEqual([])
})

test('switches particle forms without rebuilding the scene', async ({ page }) => {
  const errors = collectPageErrors(page)
  await openExperience(page)
  await page.locator('.start-screen').click()
  await page.evaluate(() => {
    window.__CHRISTMAS_TREE__.setSpeed(1)
    window.__CHRISTMAS_TREE__.seek(17.2)
  })

  const dock = page.locator('.form-dock')
  await expect(dock).toBeVisible()

  for (const form of ['heart', 'star', 'snowflake', 'galaxy', 'text', 'tree']) {
    const button = page.locator(`.form-button[data-form="${form}"]`)
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await page.waitForTimeout(500)
  }

  await expect(page.locator('canvas')).toHaveCount(1)
  expect(errors).toEqual([])
})

test('switches themes and reacts to ambient audio', async ({ page }) => {
  const errors = collectPageErrors(page)
  await openExperience(page)
  await page.locator('.start-screen').click()

  await page.getByRole('button', { name: '主题与音量' }).click()
  const aurora = page.locator('.theme-option[data-theme-id="aurora"]')
  await aurora.click()
  await expect(aurora).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'aurora')
  await expect
    .poll(() =>
      page.evaluate(() => localStorage.getItem('particle-christmas:theme')),
    )
    .toBe('aurora')

  await page.getByRole('button', { name: '开启声音' }).click()
  await expect(
    page.getByRole('button', { name: '关闭声音' }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect
    .poll(
      () =>
        page.evaluate(() => window.__CHRISTMAS_TREE__.getAudioLevels().energy),
      { timeout: 8_000 },
    )
    .toBeGreaterThan(0.02)

  const slider = page.getByRole('slider', { name: '音量' })
  await slider.fill('35')
  await expect
    .poll(() =>
      page.evaluate(() => {
        const raw = localStorage.getItem('particle-christmas:audio')
        return raw ? (JSON.parse(raw) as { volume?: number }).volume : null
      }),
    )
    .toBe(0.35)

  await page.reload()
  await expect(page.locator('main')).toHaveAttribute('data-ready', 'true', {
    timeout: 20_000,
  })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'aurora')
  expect(errors).toEqual([])
})

test('personalizes the photo sphere and exports PNG, card and WebM', async ({
  page,
}) => {
  const errors = collectPageErrors(page)
  await openExperience(page)
  await page.locator('.start-screen').click()
  await page.evaluate(() => {
    window.__CHRISTMAS_TREE__.setSpeed(1)
    window.__CHRISTMAS_TREE__.seek(17.4)
  })

  await page.getByRole('button', { name: '主题与音量' }).click()
  const photoInput = page.locator('input[type=file]')
  const pixel = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64',
  )
  await photoInput.setInputFiles({
    name: 'memory.png',
    mimeType: 'image/png',
    buffer: pixel,
  })
  await expect(page.locator('.scene-photo-preview')).toBeVisible()

  const fields = page.locator('.scene-field input')
  await fields.nth(0).fill('愿这棵树照亮你的冬夜')
  await fields.nth(1).fill('WQ')
  await page.getByRole('button', { name: '关闭场景设置' }).click()

  await expect(page.locator('.merry-sub')).toHaveText('愿这棵树照亮你的冬夜')
  await expect(page.locator('.outro-signature')).toHaveText('— WQ')

  await page.getByRole('button', { name: '主题与音量' }).click()

  const pngPromise = page.waitForEvent('download', { timeout: 15_000 })
  await page.getByRole('button', { name: '保存 PNG' }).click()
  const png = await pngPromise
  expect(png.suggestedFilename()).toMatch(
    /^particle-christmas-[a-z]+-\d{8}\.png$/,
  )
  const pngPath = await png.path()
  expect(pngPath).toBeTruthy()
  if (pngPath) {
    const buffer = await readFile(pngPath)
    expect(buffer.byteLength).toBeGreaterThan(10_000)
    expect(buffer.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
  }

  const cardPromise = page.waitForEvent('download', { timeout: 15_000 })
  await page.getByRole('button', { name: '分享贺卡' }).click()
  const card = await cardPromise
  expect(card.suggestedFilename()).toMatch(/^particle-christmas-card-\d{8}\.png$/)
  const cardPath = await card.path()
  expect(cardPath).toBeTruthy()
  if (cardPath) {
    const buffer = await readFile(cardPath)
    expect(buffer.byteLength).toBeGreaterThan(20_000)
    expect(buffer.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
  }

  const canRecord = await page.evaluate(
    () =>
      typeof MediaRecorder !== 'undefined' &&
      typeof HTMLCanvasElement.prototype.captureStream === 'function',
  )
  if (canRecord) {
    const webmPromise = page.waitForEvent('download', { timeout: 25_000 })
    await page.getByRole('button', { name: '录 6 秒 WebM' }).click()
    const webm = await webmPromise
    expect(webm.suggestedFilename()).toMatch(/\.webm$/)
    const webmPath = await webm.path()
    expect(webmPath).toBeTruthy()
    if (webmPath) {
      const buffer = await readFile(webmPath)
      expect(buffer.byteLength).toBeGreaterThan(20_000)
      expect(buffer.subarray(0, 4).toString('hex')).toBe('1a45dfa3')
    }
  }

  await page.reload()
  await expect(page.locator('main')).toHaveAttribute('data-ready', 'true', {
    timeout: 20_000,
  })
  await page.locator('.start-screen').click()
  await page.getByRole('button', { name: '主题与音量' }).click()
  await expect(page.locator('.scene-photo-preview')).toBeVisible()
  await expect(page.locator('.scene-field input').nth(0)).toHaveValue(
    '愿这棵树照亮你的冬夜',
  )
  expect(errors).toEqual([])
})

test('playback, interaction, view and sound controls work', async ({ page }) => {
  const errors = collectPageErrors(page)
  await openExperience(page)
  await page.locator('.start-screen').click()

  const main = page.locator('main')
  await expect(page.getByRole('button', { name: /暂停播放/ })).toBeVisible()

  await page.getByRole('button', { name: /暂停播放/ }).click()
  await expect(main).toHaveAttribute('data-paused', 'true')
  await expect(page.getByText(/已暂停/)).toBeVisible()
  await page.getByRole('button', { name: /继续播放/ }).click()
  await expect(main).toHaveAttribute('data-paused', 'false')

  await page.getByRole('button', { name: '关闭粒子交互' }).click()
  await expect(main).toHaveAttribute('data-interaction', 'false')
  await expect(
    page.getByRole('button', { name: '开启粒子交互' }),
  ).toHaveAttribute('aria-pressed', 'false')
  await page.getByRole('button', { name: '开启粒子交互' }).click()
  await expect(main).toHaveAttribute('data-interaction', 'true')

  const sound = page.getByRole('button', { name: '开启声音' })
  if (await page.evaluate(() => typeof AudioContext !== 'undefined')) {
    await sound.click()
    await expect(
      page.getByRole('button', { name: '关闭声音' }),
    ).toHaveAttribute('aria-pressed', 'true')
    await page.getByRole('button', { name: '关闭声音' }).click()
    await expect(
      page.getByRole('button', { name: '开启声音' }),
    ).toHaveAttribute('aria-pressed', 'false')
  }

  const canvas = page.locator('canvas')
  const box = await canvas.boundingBox()
  expect(box).not.toBeNull()
  if (box) {
    const centerX = box.x + box.width / 2
    const centerY = box.y + box.height / 2
    await page.mouse.move(centerX - 90, centerY)
    await page.mouse.down()
    await page.mouse.move(centerX + 90, centerY, { steps: 8 })
    await page.mouse.up()
    await expect
      .poll(() => page.evaluate(() => window.__CHRISTMAS_TREE__.getView().yaw))
      .toBeGreaterThan(0.05)

    await page.mouse.move(centerX, centerY)
    await page.mouse.wheel(0, 180)
    await expect
      .poll(() => page.evaluate(() => window.__CHRISTMAS_TREE__.getView().zoom))
      .toBeGreaterThan(1.01)

    await page.getByRole('button', { name: '重置视角' }).click()
    await expect
      .poll(() => page.evaluate(() => Math.abs(window.__CHRISTMAS_TREE__.getView().yaw)))
      .toBeLessThan(0.02)
  }

  expect(errors).toEqual([])
})

test('sharing copies a clean canonical URL', async ({ page, context }) => {
  const errors = collectPageErrors(page)
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], {
    origin: 'http://127.0.0.1:5173',
  })
  await page.bringToFront()
  await page.goto('/?autostart=1&speed=2')
  await expect(page.locator('main')).toHaveAttribute('data-ready', 'true', {
    timeout: 20_000,
  })

  await page.getByRole('button', { name: '分享链接' }).click()
  const toast = page.locator('.share-toast')
  await expect(toast).toHaveText('链接已复制')
  await expect(toast).toHaveClass(/is-visible/)

  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(copied).toContain('127.0.0.1:5173')
  expect(copied).not.toContain('?')
  expect(copied).not.toContain('#')

  const ogImage = await page
    .locator('meta[property="og:image"]')
    .getAttribute('content')
  expect(ogImage).toContain('/og-image.jpg')
  await expect(page.locator('link[rel="manifest"]')).toHaveCount(1)

  expect(errors).toEqual([])
})

test('respects prefers-reduced-motion', async ({ page }) => {
  const errors = collectPageErrors(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openExperience(page)
  await expect(page.locator('main')).toHaveAttribute(
    'data-reduced-motion',
    'true',
  )
  await page.locator('.start-screen').click()
  await expect(page.locator('main')).toHaveAttribute('data-started', 'true')
  expect(errors).toEqual([])
})

test('shows a graceful fallback when WebGL2 is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      contextId: string,
      ...args: unknown[]
    ) {
      if (contextId === 'webgl2' || contextId === 'webgl') return null
      return original.call(this, contextId, ...args)
    } as typeof original
  })

  await page.goto('/')
  await expect(page.getByText('无法点亮这棵树')).toBeVisible()
  await expect(page.getByRole('button', { name: '重新加载' })).toBeVisible()
})

test('portrait layout keeps the scene inside the viewport', async ({ page }, testInfo) => {
  const errors = collectPageErrors(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(() => {
    localStorage.setItem(
      'particle-christmas:wish',
      JSON.stringify({ name: '小满', wish: '愿星光温柔，愿望成真。' }),
    )
  })
  await openExperience(page)
  await page.locator('.start-screen').click()
  await page.evaluate(() => {
    window.__CHRISTMAS_TREE__.setSpeed(1)
    window.__CHRISTMAS_TREE__.seek(7.6)
  })
  await page.waitForTimeout(1_200)
  const heartShot = testInfo.outputPath('mobile-heart.png')
  await page.screenshot({ path: heartShot })
  await testInfo.attach('mobile-heart', { path: heartShot, contentType: 'image/png' })

  await page.evaluate(() => window.__CHRISTMAS_TREE__.seek(18.4))
  await page.waitForTimeout(1_800)
  const decorationShot = testInfo.outputPath('mobile-decoration.png')
  await page.screenshot({ path: decorationShot })
  await testInfo.attach('mobile-decoration', {
    path: decorationShot,
    contentType: 'image/png',
  })

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  expect(overflow).toBeLessThanOrEqual(1)
  expect(errors).toEqual([])
})
