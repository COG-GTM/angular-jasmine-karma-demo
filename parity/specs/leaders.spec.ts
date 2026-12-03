import { test, expect } from '@playwright/test';
import { routes } from './routes';

// Data comes from the public https://jsonplaceholder.typicode.com/users API (10 fixed users).
test.describe('Leaders directory (users)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(routes.leaders);
  });

  test('shows heading and an empty list before loading', async ({ page }) => {
    await expect(page.getByText('Who We Are', { exact: true }).last()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Leaders' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Get Leaders' })).toBeEnabled();
    await expect(page.locator('main li')).toHaveCount(0);
  });

  test('Get Leaders loads the directory from the API', async ({ page }) => {
    const logs: string[] = [];
    page.on('console', (msg) => logs.push(msg.text()));
    const response = page.waitForResponse('https://jsonplaceholder.typicode.com/users');
    await page.getByRole('button', { name: 'Get Leaders' }).click();
    expect((await response).status()).toBe(200);
    const leaders = page.locator('main li');
    await expect(leaders).toHaveCount(10);
    await expect(leaders.first()).toContainText('Leanne Graham');
    await expect(leaders.first()).toContainText('Head of Credit Research');
    await expect(leaders.first()).toContainText('S&P Global Ratings — Gwenborough');
    await expect(leaders.last()).toContainText('Clementina DuBuque');
    await expect(leaders.last()).toContainText('Chief Index Strategist');
    await expect.poll(() => logs).toContain('getUsers');
  });

  test('loading twice keeps a single list of 10', async ({ page }) => {
    const button = page.getByRole('button', { name: 'Get Leaders' });
    await button.click();
    await expect(page.locator('main li')).toHaveCount(10);
    const second = page.waitForResponse('https://jsonplaceholder.typicode.com/users');
    await button.click();
    expect((await second).status()).toBe(200);
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    await expect(page.locator('main li')).toHaveCount(10);
  });
});
