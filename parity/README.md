# Parity suite: Angular 12 (baseline) vs Angular 22 (upgraded)

The same Playwright specs run against the legacy Angular 12 build and the upgraded Angular 22 build.
They assert what a user sees (item order, sort toggles, the like log, the users list from the API, the
unknown-route shell) and capture full-page screenshots of each key page.

## Run it

The Playwright runner needs Node 20 or newer (separate from the Node version each app is served with).

```bash
# baseline: Angular 12 at commit de7e623 (master plus the behavior-neutral import fix; master itself does not build),
#   e.g. `git worktree add ../baseline de7e623`, served on :4000 (Node >=17 needs NODE_OPTIONS=--openssl-legacy-provider)
# upgraded: this branch, `npx ng serve --port 4200`
cd parity && npm ci && npx playwright install chromium
npm test                   # clears report/shots, then 9 specs x 2 projects (baseline, upgraded)
node compose-report.mjs    # writes report/<page>.png side by side + report/diff.json
```

`BASELINE_URL` / `UPGRADED_URL` override the default ports.
To check the optimized production chunks of the lazy routes, serve the upgraded app with
`npx ng serve --configuration production --port 4300` and run
`UPGRADED_URL=http://localhost:4300 npm run test:upgraded` (9/9 pass).

## Latest result

18/18 specs pass (9 baseline + 9 upgraded). Pixel difference per page (baseline left, upgraded right):

| Page | Pixel diff | Side by side |
| --- | --- | --- |
| `/shop` | 0.35% | [shop.png](report/shop.png) |
| `/shop` sorted by name ↓ | 0.35% | [shop-name-desc.png](report/shop-name-desc.png) |
| `/shop` sorted by price ↑ | 0.34% | [shop-price-asc.png](report/shop-price-asc.png) |
| `/users` before loading | 0.14% | [users-empty.png](report/users-empty.png) |
| `/users` after loading (mocked API) | 0.24% | [users-loaded.png](report/users-loaded.png) |

Layout, card sizes, positions and text are the same. The remaining differences are cosmetic: plain text
renders slightly wider on Angular 22 (the top banner line ends about 8 px farther right), and Angular
Material's MDC-based cards and buttons differ slightly in anti-aliasing, elevation shadow and fill.
