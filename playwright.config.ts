import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  // These cover the page that version 8 replaced. They are kept on disk and not run.
  testIgnore: [
    'command-palette', 'deep-link', 'depth-charge-*', 'immersion', 'live-ai',
    'motion', 'skills-expand', 'view-switch', 'wave2',
  ].map((name) => `**/${name}.spec.ts`),
  fullyParallel: true,
  // The Sequence hero adds several viewports of scroll ahead of the rest of the page,
  // so scroll-driven specs need more than the 30s default.
  timeout: 60_000,
  workers: 2,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['line'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'npm run preview',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
})
