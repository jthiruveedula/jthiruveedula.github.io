import { test, expect } from '@playwright/test'

test.describe('home page', () => {
  test('the HTML holds the whole story before any script runs', async ({ request }) => {
    const html = await (await request.get('/')).text()
    for (const id of ['top', 'legacy', 'cloud', 'ai', 'toolkit', 'contact']) {
      expect(html).toContain(`id="${id}"`)
    }
    expect(html).toContain('Forward Deployed AI Architect')
  })

  for (const [old, current] of [['systems', 'cloud'], ['skills', 'toolkit'], ['live-ai', 'now']]) {
    test(`an old #${old} link lands on #${current}`, async ({ page }) => {
      await page.goto(`/#${old}`)
      await expect(page).toHaveURL(new RegExp(`#${current}$`))
      await expect(page.locator(`#${current}`)).toBeInViewport()
    })
  }

  test('the theme choice survives a reload', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/')
    await page.locator('[data-theme-toggle]:visible').first().click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  })

  test('nothing scrolls sideways', async ({ page }) => {
    await page.goto('/')
    const extra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(extra).toBeLessThanOrEqual(0)
  })

  test('reduced motion shows every heading at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const headings = page.locator('main section h2')
    expect(await headings.count()).toBeGreaterThan(4)
    for (const heading of await headings.all()) await expect(heading).toHaveCSS('opacity', '1')
  })

  test('every sample dashboard is labelled illustrative', async ({ page }) => {
    await page.goto('/')
    const dashboards = page.locator('.ai-dash')
    expect(await dashboards.count()).toBeGreaterThan(0)
    for (const dashboard of await dashboards.all()) {
      await expect(dashboard).toContainText(/illustrative/i)
    }
  })

  test('the footer reaches the journey and the résumé', async ({ page, request }) => {
    await page.goto('/')
    for (const href of ['/journey/', '/resume.html']) {
      await expect(page.locator(`footer a[href="${href}"]`).first()).toBeVisible()
      expect((await request.get(href)).ok()).toBe(true)
    }
  })
})
