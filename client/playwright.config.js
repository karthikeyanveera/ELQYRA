import { defineConfig, devices } from '@playwright/test';

const browserChannel = process.env.PW_CHANNEL || 'chrome';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 1,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure'
  },
  projects: [
    {
      name: 'Desktop Chrome',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        channel: browserChannel
      }
    },
    {
      name: 'Mobile Pixel 7',
      use: {
        ...devices['Pixel 7'],
        viewport: { width: 412, height: 915 },
        channel: browserChannel
      }
    }
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 60000
  }
});
