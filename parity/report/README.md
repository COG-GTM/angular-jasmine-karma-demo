# Parity report

Same Playwright specs against **baseline** (rebranded Angular 12, http://localhost:4000) and **upgraded** (Angular 21: standalone, signals, zoneless, http://localhost:4200).
`retries: 2` is set because the Leaders page calls the public jsonplaceholder.typicode.com API.

## Flows

| Page / flow | baseline | upgraded |
|---|---|---|
| Featured Products (shop) › shows heading, intro and five product cards | pass | pass |
| Featured Products (shop) › Name is the active sort on load and toggles asc/desc | pass | pass |
| Featured Products (shop) › sorting by Price uses string order and toggles | pass | pass |
| Featured Products (shop) › sorting by Description groups products | pass | pass |
| Featured Products (shop) › like button logs the product | pass | pass |
| Leaders directory (users) › shows heading and an empty list before loading | pass | pass |
| Leaders directory (users) › Get Leaders loads the directory from the API | pass | pass |
| Leaders directory (users) › loading twice keeps a single list of 10 | pass | pass |
| Full-page screenshots › featured-products | pass | pass |
| Full-page screenshots › featured-products-sorted-price-desc | pass | pass |
| Full-page screenshots › leaders-empty | pass | pass |
| Full-page screenshots › leaders-loaded | pass | pass |
| S&P Global shell (header, nav, footer) › root redirects to Featured Products | pass | pass |
| S&P Global shell (header, nav, footer) › header shows logo, utility links and main nav | pass | pass |
| S&P Global shell (header, nav, footer) › main nav routes between Featured Products and Leaders | pass | pass |
| S&P Global shell (header, nav, footer) › footer lists the divisions and the brand line | pass | pass |

## Screenshots (baseline left, upgraded right)

| Page | baseline | upgraded | pixel diff | composite |
|---|---|---|---|---|
| featured-products-sorted-price-desc | 1280x1245 | 1280x1245 | 0.00% | [side-by-side](side-by-side/featured-products-sorted-price-desc.png) |
| featured-products | 1280x1245 | 1280x1245 | 0.00% | [side-by-side](side-by-side/featured-products.png) |
| leaders-empty | 1280x800 | 1280x800 | 0.00% | [side-by-side](side-by-side/leaders-empty.png) |
| leaders-loaded | 1280x1795 | 1280x1795 | 0.00% | [side-by-side](side-by-side/leaders-loaded.png) |

## How to run

```bash
# baseline: rebranded Angular 12 at the feat(brand) commit d6080c0, Node 14
git worktree add ../baseline d6080c0 && (cd ../baseline && nvm use 14 && npm install && npx ng serve --port 4000)
# upgraded: Angular 21 on this branch, Node ^20.19 || ^22.12 || >=24
nvm install 20.20.2 && nvm use 20.20.2 && npm ci && npx ng serve --port 4200
# suite (Node 18+)
cd parity && npm ci && npx playwright install chromium && npx playwright test && node compose-report.js
```

If a fresh clone cannot find the baseline commit (for example after a squash merge), fetch it first: `git fetch origin pull/134/head`.

Brand before/after screenshots (original vs rebranded, both Angular 12) are in [brand/](brand/).
