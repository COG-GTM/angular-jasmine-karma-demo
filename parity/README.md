# Parity suite (baseline vs upgraded)

Same Playwright specs run against two projects:

| Project | URL (override) | What it serves |
|---|---|---|
| `baseline` | `http://localhost:4000` (`BASELINE_URL`) | worktree at the `feat(brand)` commit, Angular 12 |
| `upgraded` | `http://localhost:4200` (`UPGRADED_URL`) | the current checkout |

```bash
# baseline (Node 14, Angular 12)
git worktree add ../baseline <feat(brand) sha>
cd ../baseline && nvm use 14 && npm install && npx ng serve --port 4000
# wait with: curl -H "Accept: text/html" http://localhost:4000/shop  (deep links 404 without it)

# upgraded (Angular 21 needs Node ^20.19, ^22.12 or >=24) in another terminal
nvm use 20.19 && npm ci && npx ng serve --port 4200

# suite (Node 18+; Playwright does not run on Node 14)
nvm use 20.19
cd parity && npm install && npx playwright install chromium
npm test            # both projects
npm run report      # side-by-side shots + report/README.md
```

`retries: 2` is set because the Leaders flow calls the public jsonplaceholder.typicode.com API.
Screenshot specs mock that API with `fixtures/leaders.json` so the captures are deterministic.

Visual drift fails the run: the `visual-diff` project runs after `baseline` and `upgraded` and fails if any
full-page screenshot pair differs by more than `MAX_PIXEL_DIFF_PCT` (default `0.1`%). `npm run report` applies
the same threshold and exits non-zero, so the CI report step fails too.
