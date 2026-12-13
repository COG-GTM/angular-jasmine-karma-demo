import { test, expect } from '@playwright/test';
import { routes } from './routes';
import leadersFixture from '../fixtures/leaders.json';

// Full-page captures per project; scripts/compose-report.mjs pairs them side by side.
const shot = (project: string, page: string) => `report/shots/${project}/${page}.png`;

test.describe('Full-page screenshots', () => {
  test('featured products', async ({ page }, info) => {
    await page.goto(routes.featuredProducts);
    await expect(page.locator('mat-card')).toHaveCount(5);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: shot(info.project.name, 'featured-products'), fullPage: true });
  });

  test('featured products sorted by price', async ({ page }, info) => {
    await page.goto(routes.featuredProducts);
    await page.locator('.sort-controls').getByRole('button', { name: /^Price/ }).click();
    await page.mouse.move(0, 0);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: shot(info.project.name, 'featured-products-sorted'), fullPage: true });
  });

  test('leaders (empty)', async ({ page }, info) => {
    await page.goto(routes.leaders);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: shot(info.project.name, 'leaders-empty'), fullPage: true });
  });

  test('leaders (loaded)', async ({ page }, info) => {
    await page.route('https://jsonplaceholder.typicode.com/users', route => route.fulfill({ json: leadersFixture }));
    await page.goto(routes.leaders);
    await page.getByRole('button', { name: 'Get Leaders' }).click();
    await expect(page.locator('.leaders-list li')).toHaveCount(3);
    await page.mouse.move(0, 0);
    await page.getByRole('button', { name: 'Get Leaders' }).evaluate(b => (b as HTMLElement).blur());
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: shot(info.project.name, 'leaders-loaded'), fullPage: true });
  });
});
