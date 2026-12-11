import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';

const systemChrome = '/usr/bin/google-chrome';
const port = Number(process.env.PORT ?? 4321);
const launchOptions = existsSync(systemChrome) ? { executablePath: systemChrome } : {};

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'on-first-retry',
    launchOptions,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], launchOptions } }],
  webServer: {
    // --ignore-lock keeps astro preview in the foreground (Astro otherwise
    // auto-backgrounds it when it detects an AI agent, and Playwright would
    // see the process exit).
    command: `npm run preview -- --port ${port} --ignore-lock`,
    url: `http://localhost:${port}/Portfolio/`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
