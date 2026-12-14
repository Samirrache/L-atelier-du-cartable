import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4174'
export default defineConfig({
  testDir: 'tests/browser',
  snapshotPathTemplate: "{testDir}/../../../docs/lot-2/{arg}{ext}",
  workers: 1,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: {
    baseURL,
    launchOptions: { args: ['--font-render-hinting=none'], executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: 'node tests/preview.js',
    url: baseURL,
    reuseExistingServer: false,
  },
})
