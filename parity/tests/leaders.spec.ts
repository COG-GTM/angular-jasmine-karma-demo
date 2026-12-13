import { test, expect } from '@playwright/test';
import { routes } from './routes';
import leadersFixture from '../fixtures/leaders.json';

const USERS_API = 'https://jsonplaceholder.typicode.com/users';

test.describe('Leaders directory', () => {
  test('starts empty with an enabled Get Leaders button', async ({ page }) => {
    await page.goto(routes.leaders);
    await expect(page.getByText('Who We Are', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('Meet the people who deliver Essential Intelligence')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Get Leaders' })).toBeEnabled();
    await expect(page.getByRole('listitem')).toHaveCount(0);
  });

  test('loads all leaders from the public users API', async ({ page }) => {
    await page.goto(routes.leaders);
    const response = page.waitForResponse(r => r.url() === USERS_API && r.request().method() === 'GET');
    await page.getByRole('button', { name: 'Get Leaders' }).click();
    expect((await response).status()).toBe(200);

    const leaders = page.locator('.leaders-list li');
    await expect(leaders).toHaveCount(10);
    await expect(leaders.first()).toContainText('Leanne Graham');
    await expect(leaders.first()).toContainText('Head of Credit Research');
    await expect(leaders.first()).toContainText('S&P Global Ratings — Gwenborough');
    await expect(leaders.nth(9)).toContainText('Chief Index Strategist');
  });

  test('maps leaders to S&P titles in order (fixture)', async ({ page }) => {
    await page.route(USERS_API, route => route.fulfill({ json: leadersFixture }));
    await page.goto(routes.leaders);
    await page.getByRole('button', { name: 'Get Leaders' }).click();

    const leaders = page.locator('.leaders-list li');
    await expect(leaders).toHaveCount(3);
    await expect(page.locator('.leader-name')).toHaveText(['Leanne Graham', 'Ervin Howell', 'Clementine Bauch']);
    await expect(page.locator('.leader-title')).toHaveText([
      'Head of Credit Research', 'Chief Economist', 'Head of Index Governance',
    ]);
    await expect(leaders.nth(1)).toContainText('S&P Global Market Intelligence — Wisokyburgh');
  });

  test('clicking Get Leaders again replaces the list', async ({ page }) => {
    let calls = 0;
    await page.route(USERS_API, route => { calls++; return route.fulfill({ json: leadersFixture.slice(0, calls) }); });
    await page.goto(routes.leaders);
    const button = page.getByRole('button', { name: 'Get Leaders' });
    await button.click();
    await expect(page.locator('.leaders-list li')).toHaveCount(1);
    await button.click();
    await expect(page.locator('.leaders-list li')).toHaveCount(2);
    expect(calls).toBe(2);
  });
});
