import { expect, test } from '@playwright/test'

test.describe('Current work scene', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.locator('#live-ai').scrollIntoViewIfNeeded()
  })

  test('a normal question reaches a cited answer, an attack stops at the first gate', async ({ page }) => {
    const pipe = page.locator('.live-pipe')
    await expect(pipe).toContainText('Passed')
    await expect(pipe).toContainText('[1] [2]')

    await page.getByRole('button', { name: 'Send an attack' }).click()
    await expect(pipe).toContainText('Stopped')
    await expect(pipe).toContainText('Not reached')
    await expect(pipe).toContainText('Nothing is searched or answered.')
    await expect(page.locator('#live-ai [role="status"]')).toContainText('stopped at gate 1')

    await page.getByRole('button', { name: 'Send a normal question' }).click()
    await expect(pipe).toContainText('Checked')
  })

  test('illustrative values are labelled and the page does not scroll sideways', async ({ page }) => {
    const scene = page.locator('#live-ai')
    await expect(scene).toContainText('Sample questions are illustrative')
    await expect(scene).toContainText('Illustrative values')
    for (const width of [320, 375, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 })
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(over, `overflow at ${width}px`).toBeLessThanOrEqual(0)
    }
  })
})
