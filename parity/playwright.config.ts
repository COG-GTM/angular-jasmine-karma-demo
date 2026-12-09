import { defineConfig } from '@playwright/test';

const baselineURL = process.env.BASELINE_URL ?? 'http://localhost:4000';
const upgradedURL = process.env.UPGRADED_URL ?? 'http://localhost:4200';

export default defineConfig({
  testDir: './specs',
  fullyParallel: true,
  // The users page has one spec against the public jsonplaceholder API.
  retries: 1,
  reporter: [['list']],
  use: {
    viewport: { width: 1280, height: 800 },
    launchOptions: process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : {},
  },
  projects: [
    { name: 'baseline', use: { baseURL: baselineURL } },
    { name: 'upgraded', use: { baseURL: upgradedURL } },
  ],
});
