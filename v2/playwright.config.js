import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4174'
export default defineConfig({
  testDir: 'tests/browser',
  snapshotPathTemplate: "{testDir}/../../../docs/lot-2/{arg}{ext}",
  workers: 1,
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: 'node tests/preview.js',
    url: baseURL,
    reuseExistingServer: false,
  },
})
