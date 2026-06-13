import { test, expect } from '@playwright/test'

test.describe('Designer App - Core Functionality', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
  })

  test('should load the application with correct title and layout', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /SVG 海报设计器/i })).toBeVisible()
    await expect(page.locator('.shadow-2xl')).toBeVisible()
    await expect(page.getByText('图案类型')).toBeVisible()
    await expect(page.getByText('颜色主题')).toBeVisible()
  })

  test('should display all 5 pattern buttons', async ({ page }) => {
    const patterns = ['螺旋', '分形树', '波浪', '圆环', '噪声场']
    for (const pattern of patterns) {
      await expect(page.getByRole('button', { name: new RegExp(pattern, 'i') })).toBeVisible()
    }
  })

  test('should display all 8 theme buttons', async ({ page }) => {
    const themes = ['日落', '海洋', '霓虹', '森林', '单色', '糖果', '火焰', '极光']
    for (const theme of themes) {
      await expect(page.getByRole('button', { name: new RegExp(theme, 'i') })).toBeVisible()
    }
  })

  test('should display export buttons', async ({ page }) => {
    await expect(page.getByRole('button', { name: /SVG/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /PNG/i })).toBeVisible()
  })
})

test.describe('Designer App - Pattern Switching', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
  })

  const patterns = [
    { name: '螺旋', label: '🌀 螺旋', element: '<path' },
    { name: '分形树', label: '🌳 分形树', element: '<line' },
    { name: '波浪', label: '🌊 波浪', element: '<path' },
    { name: '圆环', label: '⭕ 圆环', element: '<circle' },
    { name: '噪声场', label: '🎲 噪声场', element: '<line' },
  ]

  for (const pattern of patterns) {
    test(`should switch to ${pattern.name} pattern and render SVG`, async ({ page }) => {
      const svgContainer = page.locator('.shadow-2xl')
      const basePattern = pattern.name === '分形树' ? '🌊 波浪' : '🌳 分形树'
      await page.getByRole('button', { name: basePattern }).click()
      await page.waitForTimeout(200)
      const initialContent = await svgContainer.innerHTML()

      await page.getByRole('button', { name: pattern.label }).click()
      await page.waitForTimeout(200)

      const newContent = await svgContainer.innerHTML()
      expect(newContent).not.toBe(initialContent)
      expect(newContent).toContain('<svg')
      expect(newContent).toContain('xmlns="http://www.w3.org/2000/svg"')
      expect(newContent).toContain(pattern.element)
    })
  }
})

test.describe('Designer App - Theme Switching', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
  })

  const themes = [
    { name: '日落', color: '#ff6b35' },
    { name: '海洋', color: '#05445e' },
    { name: '霓虹', color: '#ff00ff' },
    { name: '森林', color: '#1b4332' },
    { name: '单色', color: '#ffffff' },
    { name: '糖果', color: '#ffadad' },
    { name: '火焰', color: '#ff0000' },
    { name: '极光', color: '#00ff87' },
  ]

  for (const theme of themes) {
    test(`should switch to ${theme.name} theme`, async ({ page }) => {
      const svgContainer = page.locator('.shadow-2xl')
      const baseTheme = theme.name === '海洋' ? /森林/i : /海洋/i
      await page.getByRole('button', { name: baseTheme }).click()
      await page.waitForTimeout(200)
      const initialContent = await svgContainer.innerHTML()

      await page.getByRole('button', { name: new RegExp(theme.name, 'i') }).click()
      await page.waitForTimeout(200)

      const newContent = await svgContainer.innerHTML()
      expect(newContent).not.toBe(initialContent)
      expect(newContent).toContain(theme.color)
    })
  }
})

test.describe('Designer App - Parameter Controls', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
  })

  test('should update when seed slider changes', async ({ page }) => {
    const svgContainer = page.locator('.shadow-2xl')
    const initialContent = await svgContainer.innerHTML()

    const seedSlider = page.getByRole('slider').first()
    await seedSlider.fill('99999')
    await page.waitForTimeout(200)

    const newContent = await svgContainer.innerHTML()
    expect(newContent).not.toBe(initialContent)
  })

  test('should update when iterations slider changes', async ({ page }) => {
    const svgContainer = page.locator('.shadow-2xl')
    const initialContent = await svgContainer.innerHTML()

    const sliders = page.getByRole('slider')
    await sliders.nth(1).fill('500')
    await page.waitForTimeout(200)

    const newContent = await svgContainer.innerHTML()
    expect(newContent).not.toBe(initialContent)
  })

  test('should update when random seed button is clicked', async ({ page }) => {
    const svgContainer = page.locator('.shadow-2xl')
    const initialContent = await svgContainer.innerHTML()

    await page.locator('button.bg-indigo-600').filter({ hasText: '🎲' }).click()
    await page.waitForTimeout(200)

    const newContent = await svgContainer.innerHTML()
    expect(newContent).not.toBe(initialContent)
  })

  test('should update when scale slider changes', async ({ page }) => {
    const svgContainer = page.locator('.shadow-2xl')
    const initialContent = await svgContainer.innerHTML()

    const sliders = page.getByRole('slider')
    await sliders.nth(2).fill('3')
    await page.waitForTimeout(200)

    const newContent = await svgContainer.innerHTML()
    expect(newContent).not.toBe(initialContent)
  })

  test('should update when rotation slider changes', async ({ page }) => {
    const svgContainer = page.locator('.shadow-2xl')
    const initialContent = await svgContainer.innerHTML()

    const sliders = page.getByRole('slider')
    await sliders.nth(3).fill('180')
    await page.waitForTimeout(200)

    const newContent = await svgContainer.innerHTML()
    expect(newContent).not.toBe(initialContent)
    expect(newContent).toContain('rotate(180')
  })
})

test.describe('Designer App - Export Functionality', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
  })

  test('should export SVG file when SVG button is clicked', async ({ page }) => {
    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: /SVG/i }).click()
    const download = await downloadPromise

    expect(download.suggestedFilename()).toMatch(/art-\d+\.svg/)

    const content = await download.path()
    expect(content).toBeTruthy()
  })

  test('should export PNG file when PNG button is clicked', async ({ page }) => {
    const downloadPromise = page.waitForEvent('download', { timeout: 10000 })
    await page.getByRole('button', { name: /PNG/i }).click()
    const download = await downloadPromise

    expect(download.suggestedFilename()).toMatch(/art-\d+\.png/)

    const content = await download.path()
    expect(content).toBeTruthy()
  })

  test('should have consistent seed in filename between SVG and PNG exports', async ({ page }) => {
    await page.locator('button.bg-indigo-600').filter({ hasText: '🎲' }).click()
    await page.waitForTimeout(200)

    const svgDownloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: /SVG/i }).click()
    const svgDownload = await svgDownloadPromise
    const svgFilename = svgDownload.suggestedFilename()
    const seedMatch = svgFilename.match(/art-(\d+)\.svg/)
    expect(seedMatch).toBeTruthy()
    const seed = seedMatch![1]

    const pngDownloadPromise = page.waitForEvent('download', { timeout: 10000 })
    await page.getByRole('button', { name: /PNG/i }).click()
    const pngDownload = await pngDownloadPromise
    const pngFilename = pngDownload.suggestedFilename()

    expect(pngFilename).toBe(`art-${seed}.png`)
  })
})

test.describe('Designer App - Build Verification', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
  })

  test('should serve built files correctly', async ({ page }) => {
    const response = await page.goto('/')
    expect(response?.status()).toBe(200)

    await expect(page.locator('svg')).toBeVisible()

    const svgElement = page.locator('svg').first()
    await expect(svgElement).toHaveAttribute('xmlns', 'http://www.w3.org/2000/svg')
    await expect(svgElement).toHaveAttribute('width', '800')
    await expect(svgElement).toHaveAttribute('height', '1000')
  })

  test('should have all interactive elements accessible after build', async ({ page }) => {
    await expect(page.getByRole('button', { name: /螺旋/i })).toBeEnabled()
    await expect(page.getByRole('button', { name: /SVG/i })).toBeEnabled()
    await expect(page.getByRole('button', { name: /PNG/i })).toBeEnabled()
    await expect(page.getByRole('slider').first()).toBeEnabled()
  })
})
