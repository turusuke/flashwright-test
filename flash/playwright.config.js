import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  workers: 1,
  fullyParallel: false,
  retries: 0,
  reporter: 'line',
  use: {
    headless: true,
    launchOptions: process.env.BENCH_CHROMIUM
      ? { executablePath: process.env.BENCH_CHROMIUM }
      : undefined,
  },
});
