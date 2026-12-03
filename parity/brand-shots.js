// Full-page brand screenshots: node brand-shots.js <baseUrl> <before|after>
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

(async () => {
  const [base, label] = process.argv.slice(2);
  const out = path.join(__dirname, 'report', 'brand');
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(`${base}/shop`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(out, `shop-${label}.png`), fullPage: true });
  await page.goto(`${base}/users`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Get (Users|Leaders)/ }).click();
  await page.locator('li').nth(9).waitFor();
  await page.screenshot({ path: path.join(out, `users-${label}.png`), fullPage: true });
  await browser.close();
})();
