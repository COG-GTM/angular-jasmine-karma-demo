import { defineConfig, devices } from '@playwright/test';

const baselineURL = process.env.BASELINE_URL ?? 'http://localhost:4000';
const upgradedURL = process.env.UPGRADED_URL ?? 'http://localhost:4200';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  // The Leaders directory loads live data from jsonplaceholder.typicode.com.
  retries: 2,
  timeout: 30_000,
  reporter: [['list'], ['json', { outputFile: 'report/results.json' }]],
  use: {
    ...devices['Desktop Chrome'],
    viewport: { width: 1280, height: 800 },
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'baseline', use: { baseURL: baselineURL } },
    { name: 'upgraded', use: { baseURL: upgradedURL } },
  ],
});
