// Usage: node scripts/brand-shots.mjs <before|after> [baseUrl]
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const [label = 'after', baseUrl = 'http://localhost:4200'] = process.argv.slice(2);
const out = fileURLToPath(new URL('../report/brand/', import.meta.url));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

await page.goto(`${baseUrl}/shop`, { waitUntil: 'networkidle' });
await page.screenshot({ path: `${out}shop-${label}.png`, fullPage: true });

await page.goto(`${baseUrl}/users`, { waitUntil: 'networkidle' });
const loaded = page.waitForResponse(r => r.url().includes('/users') && r.request().method() === 'GET' && r.url().includes('jsonplaceholder'));
await page.getByRole('button', { name: /get (users|leaders)/i }).click();
await loaded;
await page.waitForTimeout(300);
await page.screenshot({ path: `${out}users-${label}.png`, fullPage: true });

await browser.close();
console.log(`brand screenshots (${label}) written to ${out}`);
