import { test, expect } from '@playwright/test'

test.describe('résumé page', () => {
  test('renders its heading with no console errors', async ({ page }) => {
    const errors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })

    await page.goto('/resume.html')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Jagadeesh Thiruveedula')
    expect(errors, `console errors: ${errors.join('\n')}`).toHaveLength(0)
  })
})
