import { test, expect } from '@playwright/test';
import { routes, fullPageShot } from './routes';

test.describe('Full-page screenshots', () => {
  test('featured-products', async ({ page }, testInfo) => {
    await page.goto(routes.featuredProducts);
    await expect(page.locator('app-item')).toHaveCount(5);
    await fullPageShot(page, testInfo, 'featured-products');
  });

  test('featured-products-sorted-price-desc', async ({ page }, testInfo) => {
    await page.goto(routes.featuredProducts);
    const price = page.locator('.sort-controls').getByRole('button', { name: /^Price/ });
    await price.click();
    await price.click();
    await expect(price).toHaveText('Price ↓');
    await page.mouse.move(0, 0);
    await fullPageShot(page, testInfo, 'featured-products-sorted-price-desc');
  });

  test('leaders-empty', async ({ page }, testInfo) => {
    await page.goto(routes.leaders);
    await expect(page.getByRole('heading', { name: 'Leaders' })).toBeVisible();
    await fullPageShot(page, testInfo, 'leaders-empty');
  });

  test('leaders-loaded', async ({ page }, testInfo) => {
    await page.goto(routes.leaders);
    await page.getByRole('button', { name: 'Get Leaders' }).click();
    await expect(page.locator('main li')).toHaveCount(10);
    await page.getByRole('button', { name: 'Get Leaders' }).blur();
    await page.mouse.move(0, 0);
    await fullPageShot(page, testInfo, 'leaders-loaded');
  });
});
