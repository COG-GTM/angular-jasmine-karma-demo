import { defineConfig, devices } from '@playwright/test';

// Same specs run against both apps:
//   baseline = rebranded Angular 12 app served from a worktree at the rebrand commit (port 4000)
//   upgraded = the app being upgraded (port 4200)
// retries: the Leaders page calls the public jsonplaceholder.typicode.com API.
export default defineConfig({
  testDir: './specs',
  fullyParallel: false,
  workers: 1,
  retries: 2,
  timeout: 30_000,
  expect: { timeout: 10_000 },
  reporter: [
    ['list'],
    ['json', { outputFile: 'report/results.json' }],
  ],
  use: {
    ...devices['Desktop Chrome'],
    viewport: { width: 1280, height: 800 },
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'baseline', use: { baseURL: process.env.BASELINE_URL || 'http://localhost:4000' } },
    { name: 'upgraded', use: { baseURL: process.env.UPGRADED_URL || 'http://localhost:4200' } },
  ],
});
