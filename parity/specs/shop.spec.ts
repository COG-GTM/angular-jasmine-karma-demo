import { expect, Page, test } from '@playwright/test';
import { snap } from './screenshot';

const names = (page: Page) => page.locator('app-item mat-card-title').allTextContents();
const prices = (page: Page) => page.locator('app-item mat-card-content p:first-child').allTextContents();
const sortButton = (page: Page, label: string) => page.locator('.sort-btn', { hasText: label });

test.beforeEach(async ({ page }) => {
  await page.goto('/shop');
  await expect(page.getByRole('heading', { name: 'Shop Items' })).toBeVisible();
});

test('root redirects to /shop and shows the app banner', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/shop$/);
  await expect(page.getByText('angular-jasmine-karma-demo app is running!')).toBeVisible();
});

test('shop lists five items in their declared order', async ({ page }, testInfo) => {
  expect(await names(page)).toEqual(['foo', 'mario', 'luigi', 'apple', 'banana']);
  expect(await prices(page)).toEqual(['123 €', '456 €', '789 €', '99 €', '59 €']);
  await expect(page.locator('app-item').first()).toContainText('bar');
  await expect(sortButton(page, 'Name')).toHaveClass(/active/);
  await expect(sortButton(page, 'Name')).toHaveText('Name ↑');
  await snap(page, testInfo, 'shop');
});

test('sort by name toggles descending then ascending', async ({ page }, testInfo) => {
  await sortButton(page, 'Name').click();
  await expect(sortButton(page, 'Name')).toHaveText('Name ↓');
  expect(await names(page)).toEqual(['mario', 'luigi', 'foo', 'banana', 'apple']);
  await snap(page, testInfo, 'shop-name-desc');
  await sortButton(page, 'Name').click();
  await expect(sortButton(page, 'Name')).toHaveText('Name ↑');
  expect(await names(page)).toEqual(['apple', 'banana', 'foo', 'luigi', 'mario']);
});

test('sort by price compares prices as text', async ({ page }, testInfo) => {
  await sortButton(page, 'Price').click();
  await expect(sortButton(page, 'Price')).toHaveText('Price ↑');
  await expect(sortButton(page, 'Price')).toHaveClass(/active/);
  await expect(sortButton(page, 'Name')).not.toHaveClass(/active/);
  expect(await prices(page)).toEqual(['123 €', '456 €', '59 €', '789 €', '99 €']);
  await snap(page, testInfo, 'shop-price-asc');
  await sortButton(page, 'Price').click();
  expect(await prices(page)).toEqual(['99 €', '789 €', '59 €', '456 €', '123 €']);
});

test('sort by description', async ({ page }) => {
  await sortButton(page, 'Description').click();
  await expect(sortButton(page, 'Description')).toHaveText('Description ↑');
  const descriptions = await page.locator('app-item mat-card-content p:nth-child(2)').allTextContents();
  expect(descriptions).toEqual(['bar', 'bross', 'bross', 'fruit', 'fruit']);
});

test('like button logs the item name', async ({ page }) => {
  const logged = page.waitForEvent('console', (msg) => msg.text().startsWith('like '));
  await page.locator('app-item').nth(1).getByRole('button', { name: 'like' }).click();
  expect((await logged).text()).toBe('like mario');
});
